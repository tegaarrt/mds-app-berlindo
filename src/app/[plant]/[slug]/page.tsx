import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Factory } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StateDisplay } from "@/components/StateDisplay";
import { LookerEmbed } from "@/components/LookerEmbed";

type RouteParams = Promise<{ plant: string; slug: string }>;

interface PlantRow {
  plant_slug: string;
  plant_name: string;
}

function BackLink() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 text-sm font-medium text-[#2563EB] hover:underline"
    >
      <ArrowLeft className="h-4 w-4" />
      Kembali ke Home Dashboard
    </Link>
  );
}

async function DashboardModuleContent({ params }: { params: RouteParams }) {
  const { plant, slug } = await params;
  const supabase = await createClient();

  // Filter wajib berdasarkan Plant di URL + slug modul.
  // RLS tetap menjadi pengaman utama: user Plant 3 yang membuka /plant-1/...
  // tidak akan mendapatkan baris apa pun.
  const { data: dashboard, error } = await supabase
    .from("dashboards")
    .select(
      "id, dashboard_name, dashboard_slug, category, description, embed_url, page_id, is_enabled, plants!inner(plant_slug, plant_name)"
    )
    .eq("dashboard_slug", slug)
    .eq("plants.plant_slug", plant)
    .eq("is_enabled", true)
    .maybeSingle();

  if (error) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <BackLink />
        <StateDisplay
          variant="error"
          title="Gagal Memuat Modul"
          description="Terjadi gangguan saat mengambil konfigurasi dashboard dari database."
        />
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <BackLink />
        <StateDisplay
          variant="unauthorized"
          title="Akses Ditolak atau Modul Tidak Tersedia"
          description={`Anda tidak memiliki izin untuk membuka modul "${slug}" pada "${plant.toUpperCase()}", atau modul tersebut sedang dinonaktifkan.`}
        />
      </div>
    );
  }

  const plantInfo = (
    Array.isArray(dashboard.plants) ? dashboard.plants[0] : dashboard.plants
  ) as PlantRow | null;
  const embedUrl = (dashboard.embed_url ?? "").trim();
  const pageId = (dashboard.page_id ?? "").trim();

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] transition-colors hover:bg-slate-50"
            title="Kembali"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#0F172A] sm:text-lg">
                {dashboard.dashboard_name}
              </h2>
              <span className="inline-flex items-center gap-1 rounded bg-[#15283F] px-2 py-0.5 text-xs font-medium text-white">
                <Factory className="h-3 w-3" />
                {plantInfo?.plant_name ?? plant.toUpperCase()}
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-[#64748B]">
                {dashboard.category}
              </span>
            </div>
            <p className="text-xs text-[#64748B]">{dashboard.description}</p>
          </div>
        </div>
      </div>

      {embedUrl ? (
        <LookerEmbed
          key={`${dashboard.id}-${pageId}`}
          title={dashboard.dashboard_name}
          embedUrl={embedUrl}
          pageId={pageId}
        />
      ) : (
        <StateDisplay
          variant="empty"
          title={`Dashboard ${dashboard.dashboard_name} Belum Terhubung`}
          description="URL Embed Google Looker Studio untuk modul ini belum dikonfigurasi. Admin dapat mengisinya melalui Admin Console → Dashboard Looker Studio."
        />
      )}
    </div>
  );
}

export default function DashboardModulePage({ params }: { params: RouteParams }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl">
          <StateDisplay
            variant="loading"
            title="Memuat Modul Dashboard"
            description="Memverifikasi hak akses dan konfigurasi modul..."
          />
        </div>
      }
    >
      <DashboardModuleContent params={params} />
    </Suspense>
  );
}
