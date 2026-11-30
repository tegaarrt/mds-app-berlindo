"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { StateDisplay } from "@/components/StateDisplay";
import { KpiWorkspace } from "@/components/kpi/KpiWorkspace";

export default function PlantKpiPage() {
  const params = useParams<{ plant: string }>();
  const plantSlug = params?.plant ?? "";
  const { plants = [], isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl">
        <StateDisplay
          variant="loading"
          title="Memuat Modul KPI"
          description="Memverifikasi hak akses Plant..."
        />
      </div>
    );
  }

  const allowedPlant = plants.find((p) => p.slug === plantSlug);

  if (!allowedPlant) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#2563EB] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Home Dashboard
        </Link>
        <StateDisplay
          variant="unauthorized"
          title="Akses Plant Ditolak"
          description={`Anda tidak memiliki izin untuk membuka KPI pada ${plantSlug.toUpperCase()}.`}
        />
      </div>
    );
  }

  return (
    <KpiWorkspace
      plantSlug={allowedPlant.slug}
      plantName={allowedPlant.name}
    />
  );
}