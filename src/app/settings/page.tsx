"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  UserPlus,
  Mail,
  Lock,
  User,
  Shield,
  Factory,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { createUserByAdmin } from "@/app/settings/actions";
import type { PlantSlug, UserRole } from "@/types/mds";

const PLANT_OPTIONS: Array<{ value: PlantSlug; label: string }> = [
  { value: "plant-1", label: "PLANT 1" },
  { value: "plant-2", label: "PLANT 2" },
  { value: "plant-3", label: "PLANT 3" },
  { value: "plant-5", label: "PLANT 5" },
];

export default function SettingsPage() {
  const { profile, isLoading } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [plantSlug, setPlantSlug] = useState<PlantSlug>("plant-3");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      const result = await createUserByAdmin({
        fullName,
        email,
        password,
        role,
        plantSlug: role === "admin" ? null : plantSlug,
      });

      if (!result.ok) {
        setFeedback({ type: "error", text: result.message });
        return;
      }

      setFeedback({ type: "success", text: result.message });
      setFullName("");
      setEmail("");
      setPassword("");
      setRole("user");
      setPlantSlug("plant-3");
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan saat menghubungi server.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl py-12 text-center text-sm text-[#64748B]">
        Memuat pengaturan...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A]">Settings</h2>
        <p className="text-sm text-[#64748B]">
          Pengaturan akun dan pendaftaran pengguna portal MDS.
        </p>
      </div>

      {isAdmin ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#15283F] text-white">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  Add User (Registrasi Pengguna Baru)
                </h3>
                <p className="text-xs text-[#64748B]">
                  Daftarkan akun baru beserta Role dan Plant-nya. User langsung
                  bisa Sign In tanpa verifikasi email tambahan.
                </p>
              </div>
            </div>

            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50"
            >
              Kelola Daftar User
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {feedback && (
            <div
              className={`mb-5 flex items-start gap-2.5 rounded-lg border p-3 text-xs ${
                feedback.type === "success"
                  ? "border-green-200 bg-green-50 text-[#16A34A]"
                  : "border-red-200 bg-red-50 text-[#DC2626]"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="addFullName"
                  className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                >
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="addFullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="addEmail"
                  className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="addEmail"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="budi.plant3@mds.com"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="addPassword"
                className="mb-1.5 block text-xs font-medium text-[#0F172A]"
              >
                Password Awal
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="addPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-11 pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="addRole"
                  className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                >
                  Role Akses
                </label>
                <div className="relative">
                  <Shield className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <select
                    id="addRole"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-10 text-sm text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                  >
                    <option value="user">User (1 Plant)</option>
                    <option value="admin">Admin (All Plants)</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="addPlant"
                  className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                >
                  Assign Plant
                </label>
                <div className="relative">
                  <Factory className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <select
                    id="addPlant"
                    value={plantSlug}
                    disabled={role === "admin"}
                    onChange={(e) => setPlantSlug(e.target.value as PlantSlug)}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-10 text-sm text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-[#64748B]"
                  >
                    {role === "admin" ? (
                      <option value="plant-1">All Plants (1, 2, 3, 5)</option>
                    ) : (
                      PLANT_OPTIONS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Mendaftarkan...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    Tambahkan User
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="text-base font-bold text-[#0F172A]">
            Pengaturan Akun
          </h3>
          <p className="mt-1 text-sm text-[#64748B]">
            Akun Anda terdaftar sebagai{" "}
            <strong className="text-[#0F172A] capitalize">
              {profile?.role}
            </strong>{" "}
            pada{" "}
            <strong className="text-[#0F172A]">{profile?.plantName}</strong>.
            Untuk pendaftaran user baru atau perubahan hak akses Plant, silakan
            hubungi Administrator MDS.
          </p>
        </section>
      )}
    </div>
  );
}