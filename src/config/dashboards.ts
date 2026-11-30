import { DashboardConfig } from "@/types/mds";

export const DASHBOARD_MODULES: DashboardConfig[] = [
  {
    id: "summary",
    slug: "summary",
    name: "Management Summary",
    category: "Management",
    description:
      "Ringkasan performa manufaktur tingkat manajemen via Looker Studio.",
    embedUrl: "",
    icon: "bar-chart-3",
    roles: ["manager", "admin"],
    enabled: true,
    displayOrder: 1,
  },
  {
    id: "production",
    slug: "production",
    name: "Production",
    category: "Production",
    description:
      "Monitoring operasional dan laporan produksi dari Looker Studio.",
    embedUrl: "",
    icon: "factory",
    roles: ["operator", "leader", "supervisor", "manager", "admin"],
    enabled: true,
    displayOrder: 2,
  },
  {
    id: "machine",
    slug: "machine",
    name: "Machine",
    category: "Maintenance",
    description: "Monitoring status operasional dan performa mesin produksi.",
    embedUrl: "",
    icon: "cpu",
    roles: ["operator", "leader", "supervisor", "manager", "admin"],
    enabled: true,
    displayOrder: 3,
  },
  {
    id: "downtime",
    slug: "downtime",
    name: "Downtime / Breakdown",
    category: "Maintenance",
    description:
      "Laporan durasi downtime, frekuensi breakdown, dan analisis gangguan.",
    embedUrl: "",
    icon: "alert-triangle",
    roles: ["leader", "supervisor", "manager", "admin"],
    enabled: true,
    displayOrder: 4,
  },
  {
    id: "oee",
    slug: "oee",
    name: "OEE",
    category: "Production",
    description:
      "Laporan Overall Equipment Effectiveness terintegrasi Looker Studio.",
    embedUrl: "",
    icon: "gauge",
    roles: ["leader", "supervisor", "manager", "admin"],
    enabled: true,
    displayOrder: 5,
  },
  {
    id: "quality",
    slug: "quality",
    name: "Quality",
    category: "Quality",
    description: "Monitoring kualitas produk, tren defect, dan catatan rework.",
    embedUrl: "",
    icon: "shield-check",
    roles: ["leader", "supervisor", "manager", "admin"],
    enabled: true,
    displayOrder: 6,
  },
  {
    id: "ppc",
    slug: "ppc",
    name: "PPC",
    category: "Planning",
    description:
      "Dashboard Production Planning and Control sesuai izin akses.",
    embedUrl: "",
    icon: "calendar-clock",
    roles: ["supervisor", "manager", "admin"],
    enabled: true,
    displayOrder: 7,
  },
];

export function getDashboardBySlug(slug: string): DashboardConfig | undefined {
  return DASHBOARD_MODULES.find((item) => item.slug === slug);
}