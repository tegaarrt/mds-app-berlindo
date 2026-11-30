"use client";

import React, { useState } from "react";
import { Building2, Factory, Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { LandingPage } from "@/components/LandingPage";
import { DashboardCard } from "@/components/DashboardCard";
import { StateDisplay } from "@/components/StateDisplay";

export default function HomeDashboardPage() {
  const { profile, plants, dashboards, isLoading, error, refreshAuth } =
    useAuth();
  const [selectedPlantSlug, setSelectedPlantSlug] = useState<string>("all");

  if (isLoading && !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F1F5F9] text-[#64748B]">
        <Loader2 className="h-8 w-8 animate-spin text-[#2563EB]" />
        <p className="mt-3 text-sm font-medium">Memuat portal MDS...</p>
      </div>
    );
  }

  if (!profile) {
    return <LandingPage />;
  }

  const filteredDashboards = dashboards.filter(
    (item) =>
      selectedPlantSlug === "all" || item.plantSlug === selectedPlantSlug
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="rounded-xl bg-[#15283F] p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10">
              <Building2 className="h-6 w-6 text-blue-300" />
            </div>
            <div>
              <p className="text-xs font-medium tracking-wider text-blue-300 uppercase">
                MDS Portal · {profile.plantName}
              </p>
              <h2 className="mt-0.5 text-xl font-bold text-white">
                Selamat Datang, {profile.fullName}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Pilih Plant dan modul monitoring di bawah atau melalui dropdown
                sidebar.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-xs">
            <p className="text-slate-400">Role & Scope</p>
            <p className="mt-0.5 font-semibold text-white capitalize">
              {profile.role} · {profile.plantName}
            </p>
          </div>
        </div>
      </section>

      {plants.length > 1 && (
        <section className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <Factory className="h-3.5 w-3.5" />
            Filter Plant:
          </span>
          <button
            type="button"
            onClick={() => setSelectedPlantSlug("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedPlantSlug === "all"
                ? "bg-[#2563EB] text-white"
                : "border border-slate-200 bg-white text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            Semua Plant
          </button>
          {plants.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPlantSlug(p.slug)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedPlantSlug === p.slug
                  ? "bg-[#2563EB] text-white"
                  : "border border-slate-200 bg-white text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {p.name}
            </button>
          ))}
        </section>
      )}

      <section>
        {error ? (
          <StateDisplay
            variant="error"
            title="Gagal Memuat Dashboard"
            description={error}
            actionLabel="Coba Lagi"
            onAction={refreshAuth}
          />
        ) : filteredDashboards.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredDashboards.map((dashboard) => (
              <DashboardCard key={dashboard.id} dashboard={dashboard} />
            ))}
          </div>
        ) : (
          <StateDisplay
            variant="empty"
            title="Tidak Ada Modul Tersedia"
            description="Belum ada modul aktif untuk Plant yang dipilih."
          />
        )}
      </section>
    </div>
  );
}