"use server";

import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, PlantSlug, UserRole } from "@/types/mds";

export interface CreateUserByAdminInput {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  plantSlug: PlantSlug | null;
}

export async function createUserByAdmin(
  input: CreateUserByAdminInput
): Promise<ActionResult> {
  // 1. Verifikasi sesi & pastikan pemanggil adalah Admin
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Sesi berakhir. Silakan login kembali." };
  }

  const { data: isAdmin, error: adminErr } = await supabase.rpc("is_admin");
  if (adminErr || isAdmin !== true) {
    return {
      ok: false,
      message: "Akses ditolak. Hanya Administrator yang dapat mendaftarkan user.",
    };
  }

  // 2. Validasi input
  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!fullName || !email || !password) {
    return { ok: false, message: "Nama lengkap, email, dan password wajib diisi." };
  }
  if (password.length < 6) {
    return { ok: false, message: "Password minimal 6 karakter." };
  }
  if (input.role !== "admin" && input.role !== "user") {
    return { ok: false, message: "Role tidak valid." };
  }
  if (input.role === "user" && !input.plantSlug) {
    return { ok: false, message: "User wajib ditugaskan ke salah satu Plant." };
  }

  // 3. Siapkan Admin Client (Service Role)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return {
      ok: false,
      message:
        "Konfigurasi server belum lengkap: SUPABASE_SERVICE_ROLE_KEY belum diatur di .env.local / Vercel.",
    };
  }

  const adminClient = createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 4. Ambil role_id & plant_id dari database
  const { data: roleRow, error: roleError } = await adminClient
    .from("roles")
    .select("id")
    .eq("role_name", input.role)
    .maybeSingle();

  if (roleError || !roleRow) {
    return { ok: false, message: "Role tidak ditemukan di database." };
  }

  let plantId: string | null = null;
  if (input.role === "user" && input.plantSlug) {
    const { data: plantRow, error: plantError } = await adminClient
      .from("plants")
      .select("id")
      .eq("plant_slug", input.plantSlug)
      .maybeSingle();

    if (plantError || !plantRow) {
      return { ok: false, message: "Plant yang dipilih tidak ditemukan." };
    }
    plantId = plantRow.id;
  }

  // 5. Buat akun baru di Supabase Auth (langsung terkonfirmasi, tanpa mengubah sesi Admin)
  const { data: created, error: createError } =
    await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        role: input.role,
        plant_slug: input.role === "user" ? input.plantSlug : null,
      },
    });

  if (createError || !created.user) {
    return {
      ok: false,
      message: `Gagal mendaftarkan user: ${createError?.message ?? "Unknown error"}`,
    };
  }

  // 6. Pastikan tabel profiles sesuai role & plant pilihan Admin
  const { error: profileError } = await adminClient.from("profiles").upsert(
    {
      id: created.user.id,
      full_name: fullName,
      email,
      role_id: roleRow.id,
      plant_id: plantId,
      is_active: true,
    },
    { onConflict: "id" }
  );

  if (profileError) {
    return {
      ok: false,
      message: `Akun Auth dibuat, namun gagal menyimpan profil: ${profileError.message}`,
    };
  }

  return {
    ok: true,
    message: `User "${fullName}" (${input.role.toUpperCase()}) berhasil didaftarkan dan siap Sign In.`,
  };
}