"use server";

import { createClient } from "@/lib/supabase/server";
import { getModuleTemplate } from "@/lib/modules";
import { cleanPageId, isValidLookerUrl } from "@/lib/looker";
import type { ActionResult, UserRole } from "@/types/mds";

/* ------------------------------------------------------------------ */
/* Guard: setiap action wajib memverifikasi admin di sisi server.      */
/* RLS Supabase tetap menjadi lapisan pengaman terakhir.               */
/* ------------------------------------------------------------------ */
async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, userId: null, error: "Sesi berakhir. Silakan login kembali." } as const;
  }

  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || isAdmin !== true) {
    return { supabase, userId: null, error: "Aksi ini khusus Administrator." } as const;
  }

  return { supabase, userId: user.id, error: null } as const;
}

const fail = (message: string): ActionResult => ({ ok: false, message });

/* ------------------------------------------------------------------ */
/* Manajemen User                                                      */
/* ------------------------------------------------------------------ */
export interface UpdateUserInput {
  userId: string;
  role: UserRole;
  plantId: string | null;
  isActive: boolean;
}

export async function updateUserAccess(input: UpdateUserInput): Promise<ActionResult> {
  const { supabase, userId: currentUserId, error } = await requireAdmin();
  if (error) return fail(error);

  if (input.role !== "admin" && input.role !== "user") {
    return fail("Role tidak valid.");
  }

  // Admin tidak boleh mengunci dirinya sendiri keluar.
  if (input.userId === currentUserId && (input.role !== "admin" || !input.isActive)) {
    return fail("Anda tidak dapat menurunkan role atau menonaktifkan akun Anda sendiri.");
  }

  // Role user wajib punya Plant.
  if (input.role === "user" && !input.plantId) {
    return fail("User wajib ditugaskan ke salah satu Plant.");
  }

  if (input.plantId) {
    const { data: plant } = await supabase
      .from("plants")
      .select("id")
      .eq("id", input.plantId)
      .maybeSingle();
    if (!plant) return fail("Plant tidak ditemukan.");
  }

  const { data: role, error: roleError } = await supabase
    .from("roles")
    .select("id")
    .eq("role_name", input.role)
    .maybeSingle();
  if (roleError || !role) return fail("Role tidak ditemukan di database.");

  const { data: updated, error: updateError } = await supabase
    .from("profiles")
    .update({
      role_id: role.id,
      plant_id: input.plantId,
      is_active: input.isActive,
    })
    .eq("id", input.userId)
    .select("id");

  if (updateError) return fail(`Gagal menyimpan: ${updateError.message}`);
  // RLS yang menolak UPDATE tidak memunculkan error, hanya 0 baris.
  if (!updated || updated.length === 0) {
    return fail("Perubahan ditolak oleh kebijakan database (RLS). Jalankan SQL Phase 6.");
  }

  return { ok: true, message: "Akses user berhasil diperbarui." };
}

/* ------------------------------------------------------------------ */
/* Manajemen Dashboard Looker Studio                                   */
/* ------------------------------------------------------------------ */
export interface SaveDashboardInput {
  plantId: string;
  slug: string;
  embedUrl: string;
  pageId: string;
  description: string;
  isEnabled: boolean;
}

export async function saveDashboard(input: SaveDashboardInput): Promise<ActionResult> {
  const { supabase, error } = await requireAdmin();
  if (error) return fail(error);

  const template = getModuleTemplate(input.slug);
  if (!template) return fail("Modul tidak dikenal.");

  const embedUrl = input.embedUrl.trim();
  if (embedUrl && !isValidLookerUrl(embedUrl)) {
    return fail(
      "URL tidak valid. Gunakan link report Looker Studio, misalnya https://lookerstudio.google.com/reporting/<REPORT_ID>"
    );
  }

  const pageId = cleanPageId(input.pageId);
  const description = input.description.trim().slice(0, 500);

  const { data: existing, error: findError } = await supabase
    .from("dashboards")
    .select("id")
    .eq("plant_id", input.plantId)
    .eq("dashboard_slug", input.slug)
    .maybeSingle();
  if (findError) return fail(`Gagal membaca data: ${findError.message}`);

  const editable = {
    embed_url: embedUrl || null,
    page_id: pageId || null,
    description: description || template.description,
    is_enabled: input.isEnabled,
  };

  if (existing) {
    const { data: updated, error: updateError } = await supabase
      .from("dashboards")
      .update(editable)
      .eq("id", existing.id)
      .select("id");
    if (updateError) return fail(`Gagal menyimpan: ${updateError.message}`);
    if (!updated || updated.length === 0) {
      return fail("Perubahan ditolak oleh kebijakan database (RLS). Jalankan SQL Phase 6.");
    }
  } else {
    const { error: insertError } = await supabase.from("dashboards").insert({
      plant_id: input.plantId,
      dashboard_slug: template.slug,
      dashboard_name: template.name,
      category: template.category,
      icon: template.icon,
      display_order: template.displayOrder,
      ...editable,
    });
    if (insertError) return fail(`Gagal membuat modul: ${insertError.message}`);
  }

  return { ok: true, message: `Modul ${template.name} berhasil disimpan.` };
}

export async function setDashboardEnabled(
  dashboardId: string,
  isEnabled: boolean
): Promise<ActionResult> {
  const { supabase, error } = await requireAdmin();
  if (error) return fail(error);

  const { data: updated, error: updateError } = await supabase
    .from("dashboards")
    .update({ is_enabled: isEnabled })
    .eq("id", dashboardId)
    .select("id");

  if (updateError) return fail(`Gagal mengubah status: ${updateError.message}`);
  if (!updated || updated.length === 0) {
    return fail("Perubahan ditolak oleh kebijakan database (RLS). Jalankan SQL Phase 6.");
  }
  return { ok: true, message: isEnabled ? "Modul diaktifkan." : "Modul dinonaktifkan." };
}
