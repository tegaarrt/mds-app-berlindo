"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Layers,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

interface SlideItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  highlights: string[];
  icon: React.ElementType;
  accentFrom: string;
  accentTo: string;
}

const SLIDES: SlideItem[] = [
  {
    id: "looker",
    badge: "Looker Studio Hub",
    title: "Monitoring Manufaktur Terpusat",
    subtitle:
      "Akses seluruh dashboard Production, Machine, Downtime, OEE, Quality, dan PPC dalam satu portal terintegrasi.",
    highlights: [
      "Terhubung langsung ke Google Looker Studio",
      "Navigasi cepat antar modul operasional",
      "Tanpa perlu berpindah banyak tautan laporan",
    ],
    icon: BarChart3,
    accentFrom: "from-[#15283F]",
    accentTo: "to-[#1E3A5F]",
  },
  {
    id: "rbac",
    badge: "Keamanan & RBAC",
    title: "Hak Akses Berbasis Peran",
    subtitle:
      "Setiap akun dikelola terpusat dengan pembagian izin untuk Operator, Leader, Supervisor, Manager, dan Admin.",
    highlights: [
      "Autentikasi individual terverifikasi Supabase",
      "Validasi status akun aktif & nonaktif",
      "Proteksi data di level aplikasi dan database",
    ],
    icon: ShieldCheck,
    accentFrom: "from-[#0F172A]",
    accentTo: "to-[#15283F]",
  },
  {
    id: "mobile",
    badge: "Multi-Device Ready",
    title: "Responsif untuk Desktop & Android",
    subtitle:
      "Dirancang nyaman untuk layar kontrol di kantor maupun pemantauan cepat langsung dari area produksi.",
    highlights: [
      "Antarmuka Industrial Modern yang mudah dibaca",
      "Mendukung tampilan desktop, tablet, dan Android",
      "Deteksi otomatis saat koneksi jaringan terputus",
    ],
    icon: Smartphone,
    accentFrom: "from-[#15283F]",
    accentTo: "to-[#1D4ED8]",
  },
];

export function LandingPage() {
  const { profile, signOut } = useAuth();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  // Tahun diisi di client setelah mount agar tidak memicu error prerender
  // Next.js 16 (cacheComponents) akibat `new Date()` saat render.
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const current = SLIDES[activeSlide];
  const SlideIcon = current.icon;

  const prevSlide = () =>
    setActiveSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const nextSlide = () =>
    setActiveSlide((prev) => (prev + 1) % SLIDES.length);

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F5F9] text-[#0F172A]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs">
              <Layers className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-wide text-[#15283F]">
                MDS
              </p>
              <p className="text-[11px] text-[#64748B]">
                Manufacturing Data System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveSlide(0)}
              className="hidden rounded-lg px-3 py-2 text-xs font-medium text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0F172A] sm:inline-block"
            >
              Modul
            </button>
            <button
              type="button"
              onClick={() => setActiveSlide(1)}
              className="hidden rounded-lg px-3 py-2 text-xs font-medium text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0F172A] sm:inline-block"
            >
              Keamanan
            </button>

            {profile && (
              <span className="hidden rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-[#2563EB] capitalize md:inline-flex">
                {profile.fullName} · {profile.plantName}
              </span>
            )}

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-[#15283F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
            >
              Masuk Portal
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#DC2626]"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Split Section */}
      <main className="relative flex flex-1 items-center overflow-hidden">
        {/* Subtle Industrial Grid Background */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.4]"
          style={{
            backgroundImage:
              "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          {/* Left Column: Copy & CTA */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-[#2563EB]">
              <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
              Centralized Industrial Monitoring Portal
            </div>

            <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-[#15283F] sm:text-4xl lg:text-5xl">
              Monitoring produksi terpusat.{" "}
              <span className="text-[#2563EB]">Keputusan lebih cepat.</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#64748B] sm:text-base">
              Akses seluruh dashboard operasional Google Looker Studio dalam
              satu aplikasi aman dengan kontrol akses berbasis peran untuk
              Operator, Leader, Supervisor, Manager, dan Administrator.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-[#1D4ED8] active:scale-[0.99]"
              >
                Masuk ke Portal
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="text-xs text-[#64748B]">
                {profile
                  ? `Login sebagai ${profile.fullName} (${profile.plantName})`
                  : "Akses modul sesuai penugasan Plant Anda"}
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Slider Card */}
          <div
            className="lg:col-span-6"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div
              className={`relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br ${current.accentFrom} ${current.accentTo} p-6 text-white shadow-xl sm:min-h-[420px] sm:p-8`}
            >
              {/* Decorative Industrial Ring */}
              <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full border border-white/10 bg-white/5 blur-2xl" />

              {/* Top Row: Badge & Icon */}
              <div className="relative flex items-center justify-between">
                <span className="rounded-md bg-[#2563EB] px-3 py-1 text-xs font-semibold tracking-wide text-white">
                  {current.badge}
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                  <SlideIcon className="h-6 w-6 text-blue-200" />
                </div>
              </div>

              {/* Middle Content */}
              <div className="relative my-8 space-y-4">
                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {current.title}
                </h2>
                <p className="text-sm leading-relaxed text-slate-200">
                  {current.subtitle}
                </p>

                <ul className="space-y-2.5 pt-2">
                  {current.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs text-slate-100 sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bottom Controls: Prev/Next & Dots */}
              <div className="relative flex items-center justify-between border-t border-white/10 pt-4">
                <div className="flex items-center gap-2">
                  {SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeSlide
                          ? "w-7 bg-[#2563EB]"
                          : "w-2 bg-white/30 hover:bg-white/60"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Slide sebelumnya"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Slide berikutnya"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#64748B] sm:flex-row sm:px-6 lg:px-8">
          <p>© {year ?? ""} Manufacturing Data System (MDS)</p>
          <p>Integrated Looker Studio & Role-Based Monitoring Portal</p>
        </div>
      </footer>
    </div>
  );
}