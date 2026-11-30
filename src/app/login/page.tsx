"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Layers,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  Shield,
  Factory,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { PlantSlug } from "@/types/mds";

const PLANT_OPTIONS: Array<{ value: PlantSlug; label: string }> = [
  { value: "plant-1", label: "PLANT 1" },
  { value: "plant-2", label: "PLANT 2" },
  { value: "plant-3", label: "PLANT 3" },
  { value: "plant-5", label: "PLANT 5" },
];

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createClient(), []);

  const reason = searchParams.get("reason");
  const initialError =
    reason === "inactive"
      ? "Akun Anda berstatus nonaktif. Silakan hubungi Administrator MDS."
      : null;

  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [plantSlug, setPlantSlug] = useState<PlantSlug>("plant-3");
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const switchMode = (nextMode: "login" | "register") => {
    setMode(nextMode);
    setErrorMessage(null);
    setInfoMessage(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage("Email dan password wajib diisi.");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data.user) {
        setErrorMessage(
          error?.message === "Email not confirmed"
            ? "Email belum dikonfirmasi. Hubungi Administrator."
            : "Email atau password tidak valid."
        );
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("is_active")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setErrorMessage(
          `Gagal membaca profil: ${profileError?.message ?? "Data tidak ditemukan"}`
        );
        return;
      }

      if (!profile.is_active) {
        await supabase.auth.signOut();
        setErrorMessage(
          "Akun Anda dinonaktifkan. Hubungi Administrator untuk mengaktifkan kembali."
        );
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setErrorMessage("Gagal terhubung ke server. Periksa koneksi internet Anda.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const cleanEmail = email.trim();
    const cleanName = fullName.trim();

    if (!cleanName || !cleanEmail || !password) {
      setErrorMessage("Nama lengkap, email, dan password wajib diisi.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password minimal 6 karakter.");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
            role: "user",
            plant_slug: plantSlug,
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.session) {
        router.replace("/");
        router.refresh();
        return;
      }

      setInfoMessage("Akun User berhasil dibuat! Silakan Sign In.");
      setMode("login");
    } catch {
      setErrorMessage("Terjadi kesalahan saat mendaftarkan akun.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setErrorMessage(null);
    setInfoMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMessage("Masukkan alamat email terlebih dahulu.");
      return;
    }

    setIsResetting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) {
        setErrorMessage("Gagal mengirim email reset password.");
        return;
      }
      setInfoMessage("Tautan reset password telah dikirim ke email Anda.");
    } finally {
      setIsResetting(false);
    }
  };

  const selectedPlantLabel =
    PLANT_OPTIONS.find((p) => p.value === plantSlug)?.label ?? "PLANT 3";

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#15283F] px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2563EB] text-white shadow-lg shadow-blue-900/40">
            <Layers className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Manufacturing Data System
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Centralized Industrial Monitoring Portal
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/10 bg-white p-6 shadow-xl sm:p-8">
          <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === "login"
                  ? "bg-white text-[#15283F] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === "register"
                  ? "bg-white text-[#15283F] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Register User
            </button>
          </div>

          {errorMessage && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-[#DC2626]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {infoMessage && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-[#16A34A]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{infoMessage}</span>
            </div>
          )}

          <form
            onSubmit={mode === "login" ? handleLogin : handleRegister}
            className="space-y-4"
          >
            {mode === "register" && (
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                >
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: User Plant 3"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-medium text-[#0F172A]"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user.plant3@mds.com"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-[#0F172A]"
                >
                  Password
                </label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={handleResetPassword}
                    disabled={isResetting}
                    className="text-xs font-medium text-[#2563EB] hover:underline disabled:opacity-50"
                  >
                    {isResetting ? "Mengirim..." : "Lupa password?"}
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === "login" ? "Masukkan password" : "Minimal 6 karakter"
                  }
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

            {mode === "register" && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Role dikunci ke User */}
                  <div>
                    <label
                      htmlFor="roleLocked"
                      className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                    >
                      Role Akses
                    </label>
                    <div className="relative">
                      <Shield className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                      <input
                        id="roleLocked"
                        type="text"
                        value="User"
                        readOnly
                        disabled
                        className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 py-2.5 pr-3 pl-9 text-sm font-medium text-[#64748B]"
                      />
                    </div>
                  </div>

                  {/* Pilihan Plant */}
                  <div>
                    <label
                      htmlFor="plant"
                      className="mb-1.5 block text-xs font-medium text-[#0F172A]"
                    >
                      Plant
                    </label>
                    <div className="relative">
                      <Factory className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                      <select
                        id="plant"
                        value={plantSlug}
                        onChange={(e) =>
                          setPlantSlug(e.target.value as PlantSlug)
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                      >
                        {PLANT_OPTIONS.map((p) => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs text-[#15283F]">
                  <p className="font-semibold">
                    Hak akses User ({selectedPlantLabel}):
                  </p>
                  <p className="mt-0.5 text-[#64748B]">
                    Hanya dapat mengakses seluruh modul dashboard pada{" "}
                    <strong>{selectedPlantLabel}</strong> dan tidak dapat membuka
                    Plant lainnya.
                  </p>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  {mode === "login" ? "Sign In" : "Buat Akun User & Masuk"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <AuthForm />
    </Suspense>
  );
}