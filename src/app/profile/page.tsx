"use client";

import {
  User,
  Mail,
  Shield,
  Building,
  CheckCircle2,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { StateDisplay } from "@/components/StateDisplay";

export default function ProfilePage() {
  const { profile, isLoading, signOut } = useAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl">
        <StateDisplay
          variant="loading"
          title="Memuat Profil"
          description="Mengambil informasi akun Anda dari Supabase..."
        />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl">
        <StateDisplay
          variant="session-expired"
          title="Sesi Tidak Ditemukan"
          description="Silakan login kembali untuk melihat informasi profil Anda."
          actionLabel="Ke Halaman Login"
          onAction={signOut}
        />
      </div>
    );
  }

  const fields = [
    { label: "Full Name", value: profile.fullName, icon: User },
    { label: "Email", value: profile.email, icon: Mail },
    { label: "Assigned Role", value: profile.role, icon: Shield, capitalize: true },
    { label: "Assigned Plant", value: profile.plantName, icon: Building },
    {
      label: "Account Status",
      value: profile.isActive ? "Active" : "Inactive",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">User Profile</h2>
          <p className="text-sm text-[#64748B]">
            Informasi akun, peran, dan status sesi pengguna MDS.
          </p>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-[#DC2626] transition-colors hover:bg-red-100"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="divide-y divide-slate-100">
          {fields.map((field) => {
            const Icon = field.icon;
            return (
              <div
                key={field.label}
                className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="inline-flex items-center gap-2 text-sm font-medium text-[#64748B]">
                  <Icon className="h-4 w-4 text-[#15283F]" />
                  {field.label}
                </span>
                <span
                  className={`text-sm font-semibold text-[#0F172A] ${
                    field.capitalize ? "capitalize" : ""
                  }`}
                >
                  {field.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}