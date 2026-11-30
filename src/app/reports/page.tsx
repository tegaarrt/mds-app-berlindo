"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { DashboardCard } from "@/components/DashboardCard";
import { StateDisplay } from "@/components/StateDisplay";

export default function ReportsPage() {
  const { dashboards, isLoading } = useAuth();
  const [query, setQuery] = useState("");

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl">
        <StateDisplay
          variant="loading"
          title="Memuat Reports Directory"
          description="Mengambil daftar laporan sesuai izin Plant Anda..."
        />
      </div>
    );
  }

  const filtered = dashboards.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.plantName.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">Reports Directory</h2>
          <p className="text-sm text-[#64748B]">
            Daftar terpusat dashboard Looker Studio sesuai Plant yang dapat Anda akses.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari modul, plant, atau kategori..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((dashboard) => (
            <DashboardCard key={dashboard.id} dashboard={dashboard} />
          ))}
        </div>
      ) : (
        <StateDisplay
          variant="empty"
          title="Laporan Tidak Ditemukan"
          description={`Tidak ada modul yang cocok dengan kata kunci "${query}".`}
          actionLabel="Reset Pencarian"
          onAction={() => setQuery("")}
        />
      )}
    </div>
  );
}