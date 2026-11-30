-- =====================================================================
-- MDS Phase 6 — Admin Console CRUD
-- Jalankan di Supabase Dashboard → SQL Editor. Aman dijalankan berulang.
-- Policy baru diberi prefiks "phase6_" agar tidak bentrok dengan policy
-- lama (policy PERMISSIVE digabung dengan OR, jadi tidak saling mengunci).
-- =====================================================================

-- 0) Pastikan fungsi is_admin() bisa dipanggil via RPC oleh user login.
grant execute on function public.is_admin() to authenticated;

-- 1) PROFILES: admin boleh membaca & mengubah semua profil -------------
drop policy if exists "phase6_admin_select_profiles" on public.profiles;
create policy "phase6_admin_select_profiles"
  on public.profiles for select to authenticated
  using (public.is_admin());

drop policy if exists "phase6_admin_update_profiles" on public.profiles;
create policy "phase6_admin_update_profiles"
  on public.profiles for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 2) DASHBOARDS: admin boleh baca, tambah, ubah --------------------------
drop policy if exists "phase6_admin_select_dashboards" on public.dashboards;
create policy "phase6_admin_select_dashboards"
  on public.dashboards for select to authenticated
  using (public.is_admin());

drop policy if exists "phase6_admin_insert_dashboards" on public.dashboards;
create policy "phase6_admin_insert_dashboards"
  on public.dashboards for insert to authenticated
  with check (public.is_admin());

drop policy if exists "phase6_admin_update_dashboards" on public.dashboards;
create policy "phase6_admin_update_dashboards"
  on public.dashboards for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3) PLANTS & ROLES: admin perlu membaca semua (dropdown Admin Console) -
drop policy if exists "phase6_admin_select_plants" on public.plants;
create policy "phase6_admin_select_plants"
  on public.plants for select to authenticated
  using (public.is_admin());

alter table public.roles enable row level security;
drop policy if exists "phase6_read_roles" on public.roles;
create policy "phase6_read_roles"
  on public.roles for select to authenticated
  using (true);

-- 4) Pengaman: role "user" wajib memiliki plant_id ----------------------
--    (Trigger hanya memeriksa UPDATE berikutnya; data lama tidak diubah.)
create or replace function public.check_profile_plant()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
begin
  select role_name into v_role from public.roles where id = new.role_id;
  if v_role = 'user' and new.plant_id is null then
    raise exception 'User dengan role "user" wajib memiliki plant_id.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_check_profile_plant on public.profiles;
create trigger trg_check_profile_plant
  before update of role_id, plant_id on public.profiles
  for each row execute function public.check_profile_plant();

-- 5) Pengaman: jangan sampai tidak ada admin aktif yang tersisa ---------
create or replace function public.prevent_last_admin_removal()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin_role public.roles.id%type;
  v_remaining int;
begin
  select id into v_admin_role from public.roles where role_name = 'admin';

  -- Hanya relevan jika baris lama adalah admin aktif dan akan berubah.
  if old.role_id = v_admin_role and old.is_active
     and (new.role_id is distinct from v_admin_role or not new.is_active) then
    select count(*) into v_remaining
    from public.profiles
    where role_id = v_admin_role and is_active and id <> old.id;

    if v_remaining = 0 then
      raise exception 'Tidak dapat menghapus admin aktif terakhir.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_last_admin_removal on public.profiles;
create trigger trg_prevent_last_admin_removal
  before update of role_id, is_active on public.profiles
  for each row execute function public.prevent_last_admin_removal();

-- 6) Cek hasil -----------------------------------------------------------
-- select tablename, policyname, cmd from pg_policies
-- where schemaname = 'public' order by tablename, policyname;
