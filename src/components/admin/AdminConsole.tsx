"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, LayoutGrid, Users, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { UserManagement } from "@/components/admin/UserManagement";
import { DashboardManagement } from "@/components/admin/DashboardManagement";
import type {
  ActionResult,
  AdminDashboardRow,
  AdminPlantRow,
  AdminUserRow,
} from "@/types/mds";

interface AdminConsoleProps {
  currentUserId: string;
  users: AdminUserRow[];
  plants: AdminPlantRow[];
  dashboards: AdminDashboardRow[];
}

type Tab = "users" | "dashboards";

export function AdminConsole({ currentUserId, users, plants, dashboards }: AdminConsoleProps) {
  const router = useRouter();
  const { refreshAuth } = useAuth();
  const [tab, setTab] = useState<Tab>("users");
  const [notice, setNotice] = useState<ActionResult | null>(null);

  /** Dipanggil setelah setiap action: tampilkan pesan + muat ulang data server & sidebar. */
  const handleResult = useCallback(
    (result: ActionResult) => {
      setNotice(result);
      if (result.ok) {
        router.refresh();
        void refreshAuth();
      }
    },
    [router, refreshAuth]
  );

  const activeUsers = users.filter((u) => u.isActive).length;
  const connectedModules = dashboards.filter((d) => d.embedUrl && d.isEnabled).length;

  const tabs: Array<{ key: Tab; label: string; icon: React.ElementType }> = [
    { key: "users", label: "Manajemen User", icon: Users },
    { key: "dashboards", label: "Dashboard Looker Studio", icon: LayoutGrid },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">Admin Console</h2>
          <p className="text-sm text-[#64748B]">
            Kelola akses user dan konfigurasi dashboard Looker Studio untuk seluruh Plant.
          </p>
        </div>
        <div className="flex gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
            <p className="text-[#64748B]">User aktif</p>
            <p className="text-base font-bold text-[#0F172A]">
              {activeUsers}
              <span className="text-xs font-medium text-[#64748B]"> / {users.length}</span>
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
            <p className="text-[#64748B]">Modul terhubung</p>
            <p className="text-base font-bold text-[#0F172A]">
              {connectedModules}
              <span className="text-xs font-medium text-[#64748B]"> / {plants.length * 7}</span>
            </p>
          </div>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-lg border p-3 text-sm ${
            notice.ok
              ? "border-green-200 bg-green-50 text-[#166534]"
              : "border-red-200 bg-red-50 text-[#DC2626]"
          }`}
        >
          <span className="flex items-start gap-2">
            {notice.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            {notice.message}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="rounded p-0.5 hover:bg-black/5"
            aria-label="Tutup pesan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key);
                setNotice(null);
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                active ? "bg-white text-[#15283F] shadow-xs" : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "users" ? (
        <UserManagement
          currentUserId={currentUserId}
          users={users}
          plants={plants}
          onResult={handleResult}
        />
      ) : (
        <DashboardManagement plants={plants} dashboards={dashboards} onResult={handleResult} />
      )}
    </div>
  );
}
