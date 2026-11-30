"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  DashboardCategory,
  DashboardConfig,
  DashboardIconKey,
  PlantConfig,
  PlantSlug,
  UserProfile,
  UserRole,
} from "@/types/mds";

interface AuthContextValue {
  profile: UserProfile | null;
  plants: PlantConfig[];
  dashboards: DashboardConfig[];
  isLoading: boolean;
  error: string | null;
  signOut: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface RawProfileRow {
  id: string;
  full_name: string;
  email: string;
  is_active: boolean;
  plant_id: string | null;
  roles: { role_name: string } | Array<{ role_name: string }> | null;
  plants:
    | { id: string; plant_slug: string; plant_name: string }
    | Array<{ id: string; plant_slug: string; plant_name: string }>
    | null;
}

interface RawPlantRow {
  id: string;
  plant_slug: string;
  plant_name: string;
  display_order: number;
}

interface RawDashboardRow {
  id: string;
  plant_id: string;
  dashboard_name: string;
  dashboard_slug: string;
  category: string;
  description: string | null;
  embed_url: string | null;
  page_id: string | null;
  icon: string | null;
  display_order: number;
  is_enabled: boolean;
  plants:
    | { plant_slug: string; plant_name: string }
    | Array<{ plant_slug: string; plant_name: string }>
    | null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const pathname = usePathname();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [plants, setPlants] = useState<PlantConfig[]>([]);
  const [dashboards, setDashboards] = useState<DashboardConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Setelah load pertama, refresh berikutnya berjalan "senyap" (tanpa
  // skeleton) supaya sidebar tidak berkedip saat token/sesi diperbarui.
  const hasLoadedRef = useRef(false);

  const loadSessionData = useCallback(async () => {
    if (!hasLoadedRef.current) setIsLoading(true);
    setError(null);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setProfile(null);
        setPlants([]);
        setDashboards([]);
        return;
      }

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select(
          "id, full_name, email, is_active, plant_id, roles(role_name), plants(id, plant_slug, plant_name)"
        )
        .eq("id", user.id)
        .single();

      if (profileError || !profileData) {
        setError("Profil pengguna tidak ditemukan di database.");
        setProfile(null);
        setPlants([]);
        setDashboards([]);
        return;
      }

      const raw = profileData as unknown as RawProfileRow;

      if (!raw.is_active) {
        await supabase.auth.signOut();
        setProfile(null);
        setPlants([]);
        setDashboards([]);
        router.replace("/login?reason=inactive");
        return;
      }

      const roleObj = Array.isArray(raw.roles) ? raw.roles[0] : raw.roles;
      const plantObj = Array.isArray(raw.plants) ? raw.plants[0] : raw.plants;
      const userRole = (
        roleObj?.role_name === "admin" ? "admin" : "user"
      ) as UserRole;

      setProfile({
        id: raw.id,
        fullName: raw.full_name,
        email: raw.email,
        role: userRole,
        plantId: raw.plant_id,
        plantSlug: (plantObj?.plant_slug as PlantSlug) ?? null,
        plantName:
          userRole === "admin"
            ? "All Plants (1, 2, 3, 5)"
            : plantObj?.plant_name ?? "Belum ditetapkan",
        isActive: raw.is_active,
      });

      const { data: plantRows, error: plantError } = await supabase
        .from("plants")
        .select("id, plant_slug, plant_name, display_order")
        .eq("is_active", true)
        .order("display_order", { ascending: true });

      if (plantError) {
        setError("Gagal memuat daftar Plant.");
        setPlants([]);
        return;
      }

      const mappedPlants: PlantConfig[] = (
        (plantRows ?? []) as RawPlantRow[]
      ).map((p) => ({
        id: p.id,
        slug: p.plant_slug as PlantSlug,
        name: p.plant_name,
        displayOrder: p.display_order,
      }));
      setPlants(mappedPlants);

      const { data: dashRows, error: dashError } = await supabase
        .from("dashboards")
        .select(
          "id, plant_id, dashboard_name, dashboard_slug, category, description, embed_url, page_id, icon, display_order, is_enabled, plants(plant_slug, plant_name)"
        )
        .eq("is_enabled", true)
        .order("display_order", { ascending: true });

      if (dashError) {
        setError("Gagal memuat daftar modul dashboard.");
        setDashboards([]);
        return;
      }

      const mappedDashboards: DashboardConfig[] = (
        (dashRows ?? []) as unknown as RawDashboardRow[]
      ).map((item) => {
        const pInfo = Array.isArray(item.plants)
          ? item.plants[0]
          : item.plants;
        return {
          id: item.id,
          plantId: item.plant_id,
          plantSlug: (pInfo?.plant_slug ?? "plant-1") as PlantSlug,
          plantName: pInfo?.plant_name ?? "PLANT",
          slug: item.dashboard_slug,
          name: item.dashboard_name,
          category: item.category as DashboardCategory,
          description: item.description ?? "",
          embedUrl: item.embed_url ?? "",
          pageId: item.page_id ?? "",
          icon: (item.icon ?? "layout-dashboard") as DashboardIconKey,
          enabled: item.is_enabled,
          displayOrder: item.display_order,
        };
      });

      setDashboards(mappedDashboards);
    } catch {
      setError("Terjadi kesalahan saat menghubungkan ke server autentikasi.");
    } finally {
      hasLoadedRef.current = true;
      setIsLoading(false);
    }
  }, [router, supabase]);

  // Simpan pathname terbaru di ref agar listener auth tidak perlu
  // di-subscribe ulang (dan data tidak di-fetch ulang) setiap pindah halaman.
  const pathnameRef = useRef(pathname);
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    loadSessionData();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      // Supabase: jangan menjalankan query Supabase secara langsung di dalam
      // callback ini (bisa deadlock). Tunda dengan setTimeout.
      if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        setTimeout(() => {
          loadSessionData();
        }, 0);
      } else if (event === "SIGNED_OUT") {
        hasLoadedRef.current = false;
        setProfile(null);
        setPlants([]);
        setDashboards([]);
        setIsLoading(false);
        const current = pathnameRef.current;
        if (current !== "/login" && current !== "/") {
          router.replace("/login");
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [loadSessionData, router, supabase]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    hasLoadedRef.current = false;
    setProfile(null);
    setPlants([]);
    setDashboards([]);
    router.replace("/login");
    router.refresh();
  }, [router, supabase]);

  return (
    <AuthContext.Provider
      value={{
        profile,
        plants,
        dashboards,
        isLoading,
        error,
        signOut,
        refreshAuth: loadSessionData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }
  return ctx;
}