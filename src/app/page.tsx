"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { LandingPage } from "@/components/LandingPage";

export default function WelcomePage() {
  const { profile, isLoading } = useAuth();

  if (isLoading && !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F1F5F9] text-[#64748B]">
        <Loader2 className="h-8 w-8 animate-spin text-[#2563EB]" />
        <p className="mt-3 text-sm font-medium">Memuat portal MDS...</p>
      </div>
    );
  }

  return <LandingPage />;
}