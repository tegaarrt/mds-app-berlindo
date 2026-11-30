export type UserRole = "admin" | "user";

export type PlantSlug = "plant-1" | "plant-2" | "plant-3" | "plant-5";

export type DashboardCategory =
  | "Management"
  | "Production"
  | "Maintenance"
  | "Quality"
  | "Planning";

export type DashboardIconKey =
  | "layout-dashboard"
  | "bar-chart-3"
  | "factory"
  | "cpu"
  | "alert-triangle"
  | "gauge"
  | "shield-check"
  | "calendar-clock";

export interface PlantConfig {
  id: string;
  slug: PlantSlug;
  name: string;
  displayOrder: number;
}

export interface DashboardConfig {
  id: string;
  plantId: string;
  plantSlug: PlantSlug;
  plantName: string;
  slug: string;
  name: string;
  category: DashboardCategory;
  description: string;
  embedUrl: string;
  pageId: string;
  icon: DashboardIconKey;
  enabled: boolean;
  displayOrder: number;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  plantId: string | null;
  plantSlug: PlantSlug | null;
  plantName: string;
  isActive: boolean;
}

/* ===================== Admin Console (Phase 6) ===================== */

export interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  plantId: string | null;
  plantName: string | null;
  isActive: boolean;
}

export interface AdminPlantRow {
  id: string;
  slug: PlantSlug;
  name: string;
  displayOrder: number;
  isActive: boolean;
}

export interface AdminDashboardRow {
  id: string;
  plantId: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  embedUrl: string;
  pageId: string;
  isEnabled: boolean;
  displayOrder: number;
}

export type ActionResult = { ok: true; message: string } | { ok: false; message: string };
