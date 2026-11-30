import type { DashboardCategory, DashboardIconKey } from "@/types/mds";

/**
 * Katalog 7 modul standar per Plant. Dipakai Admin Console untuk membuat
 * baris `dashboards` yang belum ada (upsert per plant_id + dashboard_slug).
 */
export interface ModuleTemplate {
  slug: string;
  name: string;
  category: DashboardCategory;
  icon: DashboardIconKey;
  description: string;
  displayOrder: number;
}

export const MODULE_CATALOG: ModuleTemplate[] = [
  { slug: "summary", name: "Management Summary", category: "Management", icon: "bar-chart-3", description: "Ringkasan performa manufaktur tingkat manajemen.", displayOrder: 1 },
  { slug: "production", name: "Production", category: "Production", icon: "factory", description: "Monitoring operasional dan laporan produksi.", displayOrder: 2 },
  { slug: "machine", name: "Machine", category: "Maintenance", icon: "cpu", description: "Monitoring status operasional dan performa mesin.", displayOrder: 3 },
  { slug: "downtime", name: "Downtime / Breakdown", category: "Maintenance", icon: "alert-triangle", description: "Durasi downtime, frekuensi breakdown, dan analisis gangguan.", displayOrder: 4 },
  { slug: "oee", name: "OEE", category: "Production", icon: "gauge", description: "Overall Equipment Effectiveness.", displayOrder: 5 },
  { slug: "quality", name: "Quality", category: "Quality", icon: "shield-check", description: "Kualitas produk, tren defect, dan rework.", displayOrder: 6 },
  { slug: "ppc", name: "PPC", category: "Planning", icon: "calendar-clock", description: "Production Planning and Control.", displayOrder: 7 },
];

export function getModuleTemplate(slug: string): ModuleTemplate | undefined {
  return MODULE_CATALOG.find((m) => m.slug === slug);
}
