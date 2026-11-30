import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { StateDisplay } from "@/components/StateDisplay";
import { AdminConsole } from "@/components/admin/AdminConsole";
import type {
  AdminDashboardRow,
  AdminPlantRow,
  AdminUserRow,
  PlantSlug,
} from "@/types/mds";

type One<T> = T | T[] | null;
const first = <T,>(v: One<T>): T | null => (Array.isArray(v) ? v[0] ?? null : v);

interface RawProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  is_active: boolean;
  plant_id: string | null;
  roles: One<{ role_name: string }>;
  plants: One<{ plant_name: string }>;
}

interface RawPlant {
  id: string;
  plant_slug: string;
  plant_name: string;
  display_order: number;
  is_active: boolean;
}

interface RawDashboard {
  id: string;
  plant_id: string;
  dashboard_slug: string;
  dashboard_name: string;
  category: string;
  description: string | null;
  embed_url: string | null;
  page_id: string | null;
  is_enabled: boolean;
  display_order: number;
}

async function AdminContent() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: isAdmin } = await supabase.rpc("is_admin");

  if (!user || isAdmin !== true) {
    return (
      <div className="mx-auto max-w-4xl">
        <StateDisplay
          variant="unauthorized"
          title="Akses Khusus Administrator"
          description="Anda tidak memiliki izin untuk membuka Admin Console."
        />
      </div>
    );
  }

  const [profilesRes, plantsRes, dashboardsRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, is_active, plant_id, roles(role_name), plants(plant_name)")
      .order("full_name", { ascending: true }),
    supabase
      .from("plants")
      .select("id, plant_slug, plant_name, display_order, is_active")
      .order("display_order", { ascending: true }),
    supabase
      .from("dashboards")
      .select(
        "id, plant_id, dashboard_slug, dashboard_name, category, description, embed_url, page_id, is_enabled, display_order"
      )
      .order("display_order", { ascending: true }),
  ]);

  const loadError = profilesRes.error ?? plantsRes.error ?? dashboardsRes.error;
  if (loadError) {
    return (
      <div className="mx-auto max-w-4xl">
        <StateDisplay
          variant="error"
          title="Gagal Memuat Data Admin"
          description={loadError.message}
        />
      </div>
    );
  }

  const users: AdminUserRow[] = ((profilesRes.data ?? []) as unknown as RawProfile[]).map((p) => ({
    id: p.id,
    fullName: p.full_name ?? "(tanpa nama)",
    email: p.email ?? "-",
    role: first(p.roles)?.role_name === "admin" ? "admin" : "user",
    plantId: p.plant_id,
    plantName: first(p.plants)?.plant_name ?? null,
    isActive: p.is_active,
  }));

  const plants: AdminPlantRow[] = ((plantsRes.data ?? []) as RawPlant[]).map((p) => ({
    id: p.id,
    slug: p.plant_slug as PlantSlug,
    name: p.plant_name,
    displayOrder: p.display_order,
    isActive: p.is_active,
  }));

  const dashboards: AdminDashboardRow[] = ((dashboardsRes.data ?? []) as RawDashboard[]).map(
    (d) => ({
      id: d.id,
      plantId: d.plant_id,
      slug: d.dashboard_slug,
      name: d.dashboard_name,
      category: d.category,
      description: d.description ?? "",
      embedUrl: d.embed_url ?? "",
      pageId: d.page_id ?? "",
      isEnabled: d.is_enabled,
      displayOrder: d.display_order,
    })
  );

  return (
    <AdminConsole
      currentUserId={user.id}
      users={users}
      plants={plants}
      dashboards={dashboards}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl">
          <StateDisplay
            variant="loading"
            title="Memverifikasi Hak Akses Admin"
            description="Memeriksa peran akun dan memuat data..."
          />
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
