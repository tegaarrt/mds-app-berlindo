// "use client";

// import React, { useEffect, useState } from "react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import {
//   LayoutDashboard,
//   Factory,
//   FileSpreadsheet,
//   User,
//   Settings,
//   Shield,
//   Menu,
//   X,
//   LogOut,
//   WifiOff,
//   Layers,
//   ChevronDown,
//   ChevronUp,
// } from "lucide-react";
// import { useAuth } from "@/components/AuthProvider";

// export function AppShell({ children }: { children: React.ReactNode }) {
//   const pathname = usePathname();
//   const {
//     profile,
//     plants = [],
//     dashboards = [],
//     isLoading,
//     signOut,
//   } = useAuth();
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [isOffline, setIsOffline] = useState(false);
//   const [openPlants, setOpenPlants] = useState<Record<string, boolean>>({});

//   useEffect(() => {
//     const updateStatus = () => setIsOffline(!navigator.onLine);
//     updateStatus();
//     window.addEventListener("online", updateStatus);
//     window.addEventListener("offline", updateStatus);
//     return () => {
//       window.removeEventListener("online", updateStatus);
//       window.removeEventListener("offline", updateStatus);
//     };
//   }, []);

//   useEffect(() => {
//     if (!plants || plants.length === 0) return;
//     const activeFromPath = plants.find((p) =>
//       pathname.startsWith(`/${p.slug}/`)
//     );
//     const targetSlug = activeFromPath?.slug ?? plants[0].slug;
//     setOpenPlants((prev) => {
//       if (Object.keys(prev).length > 0 && !activeFromPath) return prev;
//       return { ...prev, [targetSlug]: true };
//     });
//   }, [plants, pathname]);

//   if (pathname === "/login" || (pathname === "/" && !profile)) {
//     return <>{children}</>;
//   }

//   const togglePlant = (slug: string) => {
//     setOpenPlants((prev) => ({ ...prev, [slug]: !prev[slug] }));
//   };

//   const isActive = (href: string) => {
//     if (href === "/") return pathname === "/";
//     return pathname === href || pathname.startsWith(`${href}/`);
//   };

//   const isAdmin = profile?.role === "admin";

//   const systemNavItems = [
//     { label: "Reports", href: "/reports", icon: FileSpreadsheet },
//     { label: "Profile", href: "/profile", icon: User },
//     { label: "Settings", href: "/settings", icon: Settings },
//     ...(isAdmin ? [{ label: "Admin", href: "/admin", icon: Shield }] : []),
//   ];

//   const sidebarContent = (
//     <div className="flex h-full flex-col bg-[#15283F] text-white">
//       <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
//         <Link href="/" className="flex items-center gap-3">
//           <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white">
//             <Layers className="h-5 w-5" />
//           </div>
//           <div className="leading-tight">
//             <p className="text-sm font-bold tracking-wide text-white">MDS</p>
//             <p className="text-[11px] text-slate-400">Manufacturing Data</p>
//           </div>
//         </Link>
//         <button
//           type="button"
//           onClick={() => setMobileMenuOpen(false)}
//           className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
//           aria-label="Close navigation menu"
//         >
//           <X className="h-5 w-5" />
//         </button>
//       </div>

//       <nav className="flex-1 overflow-y-auto px-3 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
//         <div className="mb-5">
//           <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
//             Overview
//           </p>
//           <Link
//             href="/"
//             onClick={() => setMobileMenuOpen(false)}
//             className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
//               isActive("/")
//                 ? "bg-[#2563EB] text-white shadow-xs"
//                 : "text-slate-300 hover:bg-[#1E3A5F] hover:text-white"
//             }`}
//           >
//             <LayoutDashboard className="h-4 w-4 shrink-0" />
//             <span>Dashboard</span>
//           </Link>
//         </div>

//         <div className="mb-5">
//           <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
//             Monitoring Plants
//           </p>

//           {isLoading ? (
//             <div className="space-y-2 px-3">
//               <div className="h-9 animate-pulse rounded-lg bg-white/5" />
//               <div className="h-9 animate-pulse rounded-lg bg-white/5" />
//             </div>
//           ) : (
//             <div className="space-y-1">
//               {plants.map((plant) => {
//                 const isOpen = Boolean(openPlants[plant.slug]);
//                 const plantModules = dashboards.filter(
//                   (d) => d.plantId === plant.id
//                 );
//                 const hasActiveChild = pathname.startsWith(`/${plant.slug}/`);

//                 return (
//                   <div key={plant.id}>
//                     <button
//                       type="button"
//                       onClick={() => togglePlant(plant.slug)}
//                       className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
//                         hasActiveChild
//                           ? "bg-[#1E3A5F] text-white"
//                           : "text-slate-200 hover:bg-[#1E3A5F]/70 hover:text-white"
//                       }`}
//                     >
//                       <span className="flex items-center gap-3">
//                         <Factory className="h-4 w-4 shrink-0 text-blue-400" />
//                         <span>{plant.name}</span>
//                       </span>
//                       {isOpen ? (
//                         <ChevronUp className="h-4 w-4 text-slate-400" />
//                       ) : (
//                         <ChevronDown className="h-4 w-4 text-slate-400" />
//                       )}
//                     </button>

//                     {isOpen && (
//                       <ul className="mt-1 ml-5 space-y-1 border-l border-white/15 pl-3">
//                         {plantModules.map((mod) => {
//                           const href = `/${plant.slug}/${mod.slug}`;
//                           const active = isActive(href);
//                           return (
//                             <li key={mod.id}>
//                               <Link
//                                 href={href}
//                                 onClick={() => setMobileMenuOpen(false)}
//                                 className={`block rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
//                                   active
//                                     ? "bg-[#2563EB] text-white shadow-xs"
//                                     : "text-slate-300 hover:bg-[#1E3A5F] hover:text-white"
//                                 }`}
//                               >
//                                 {mod.name}
//                               </Link>
//                             </li>
//                           );
//                         })}

//                         <li>
//                           <Link
//                             href={`/${plant.slug}/kpi`}
//                             onClick={() => setMobileMenuOpen(false)}
//                             className={`block rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
//                               isActive(`/${plant.slug}/kpi`)
//                                 ? "bg-[#2563EB] text-white shadow-xs"
//                                 : "text-slate-300 hover:bg-[#1E3A5F] hover:text-white"
//                             }`}
//                           >
//                             KPI
//                           </Link>
//                         </li>
//                       </ul>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>

//         <div>
//           <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
//             Portal & System
//           </p>
//           <ul className="space-y-1">
//             {systemNavItems.map((item) => {
//               const Icon = item.icon;
//               const active = isActive(item.href);
//               return (
//                 <li key={item.href}>
//                   <Link
//                     href={item.href}
//                     onClick={() => setMobileMenuOpen(false)}
//                     className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
//                       active
//                         ? "bg-[#2563EB] text-white shadow-xs"
//                         : "text-slate-300 hover:bg-[#1E3A5F] hover:text-white"
//                     }`}
//                   >
//                     <Icon className="h-4 w-4 shrink-0" />
//                     <span className="truncate">{item.label}</span>
//                   </Link>
//                 </li>
//               );
//             })}
//           </ul>
//         </div>
//       </nav>

//       <div className="border-t border-white/10 p-3">
//         <div className="mb-2 rounded-lg bg-white/5 px-3 py-2">
//           <p className="truncate text-xs font-semibold text-white">
//             {profile?.fullName ?? "Memuat..."}
//           </p>
//           <p className="truncate text-[11px] text-slate-400 capitalize">
//             {profile?.role ?? "-"} · {profile?.plantName ?? "-"}
//           </p>
//         </div>
//         <button
//           type="button"
//           onClick={signOut}
//           className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
//         >
//           <LogOut className="h-4 w-4" />
//           Sign Out
//         </button>
//       </div>
//     </div>
//   );

//   return (
//     <div className="flex min-h-screen bg-[#F1F5F9] text-[#0F172A]">
//       <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
//         {sidebarContent}
//       </aside>

//       {mobileMenuOpen && (
//         <div className="fixed inset-0 z-50 flex lg:hidden">
//           <div
//             className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px]"
//             onClick={() => setMobileMenuOpen(false)}
//           />
//           <aside className="relative z-10 w-72 max-w-[82vw] shadow-xl">
//             {sidebarContent}
//           </aside>
//         </div>
//       )}

//       <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
//         <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
//           <div className="flex items-center gap-3">
//             <button
//               type="button"
//               onClick={() => setMobileMenuOpen(true)}
//               className="rounded-lg border border-slate-200 p-2 text-[#0F172A] hover:bg-slate-50 lg:hidden"
//               aria-label="Open navigation menu"
//             >
//               <Menu className="h-5 w-5" />
//             </button>
//             <div>
//               <h1 className="text-sm font-semibold text-[#0F172A] sm:text-base">
//                 Manufacturing Data System
//               </h1>
//               <p className="hidden text-xs text-[#64748B] sm:block">
//                 Centralized Monitoring Portal
//               </p>
//             </div>
//           </div>

//           <div className="flex items-center gap-3">
//             {profile && (
//               <span className="hidden rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-[#2563EB] capitalize sm:inline-flex">
//                 {profile.role} · {profile.plantName}
//               </span>
//             )}
//             <Link
//               href="/profile"
//               className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-[#15283F] transition-colors hover:border-[#2563EB]"
//               title="Profile"
//             >
//               <User className="h-4 w-4" />
//             </Link>
//           </div>
//         </header>

//         {isOffline && (
//           <div className="flex items-center justify-center gap-2 bg-[#DC2626] px-4 py-2 text-xs font-medium text-white">
//             <WifiOff className="h-4 w-4" />
//             Koneksi internet terputus. Dashboard Looker Studio membutuhkan koneksi online.
//           </div>
//         )}

//         <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
//       </div>
//     </div>
//   );
// }

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Factory,
  FileSpreadsheet,
  User,
  Settings,
  Shield,
  Menu,
  X,
  LogOut,
  WifiOff,
  Layers,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    profile,
    plants = [],
    dashboards = [],
    isLoading,
    signOut,
  } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [openPlants, setOpenPlants] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const updateStatus = () => setIsOffline(!navigator.onLine);
    updateStatus();
    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);
    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  useEffect(() => {
    if (!plants || plants.length === 0) return;
    const activeFromPath = plants.find((p) =>
      pathname.startsWith(`/${p.slug}/`)
    );
    const targetSlug = activeFromPath?.slug ?? plants[0].slug;
    setOpenPlants((prev) => {
      if (Object.keys(prev).length > 0 && !activeFromPath) return prev;
      return { ...prev, [targetSlug]: true };
    });
  }, [plants, pathname]);

  // Halaman /login dan / (Landing Page) selalu tampil fullscreen tanpa sidebar & topbar
  if (pathname === "/login" || pathname === "/") {
    return <>{children}</>;
  }

  const togglePlant = (slug: string) => {
    setOpenPlants((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isAdmin = profile?.role === "admin";

  const systemNavItems = [
    { label: "Reports", href: "/reports", icon: FileSpreadsheet },
    { label: "Profile", href: "/profile", icon: User },
    { label: "Settings", href: "/settings", icon: Settings },
    ...(isAdmin ? [{ label: "Admin", href: "/admin", icon: Shield }] : []),
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#15283F] text-white">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white">
            <Layers className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-wide text-white">MDS</p>
            <p className="text-[11px] text-slate-400">Manufacturing Data</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <div className="mb-5">
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Overview
          </p>
          <Link
            href="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive("/dashboard")
                ? "bg-[#2563EB] text-white shadow-xs"
                : "text-slate-300 hover:bg-[#1E3A5F] hover:text-white"
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            <span>Dashboard</span>
          </Link>
        </div>

        <div className="mb-5">
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Monitoring Plants
          </p>

          {isLoading ? (
            <div className="space-y-2 px-3">
              <div className="h-9 animate-pulse rounded-lg bg-white/5" />
              <div className="h-9 animate-pulse rounded-lg bg-white/5" />
            </div>
          ) : (
            <div className="space-y-1">
              {plants.map((plant) => {
                const isOpen = Boolean(openPlants[plant.slug]);
                const plantModules = dashboards.filter(
                  (d) => d.plantId === plant.id
                );
                const hasActiveChild = pathname.startsWith(`/${plant.slug}/`);

                return (
                  <div key={plant.id}>
                    <button
                      type="button"
                      onClick={() => togglePlant(plant.slug)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                        hasActiveChild
                          ? "bg-[#1E3A5F] text-white"
                          : "text-slate-200 hover:bg-[#1E3A5F]/70 hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Factory className="h-4 w-4 shrink-0 text-blue-400" />
                        <span>{plant.name}</span>
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </button>

                    {isOpen && (
                      <ul className="mt-1 ml-5 space-y-1 border-l border-white/15 pl-3">
                        {plantModules.map((mod) => {
                          const href = `/${plant.slug}/${mod.slug}`;
                          const active = isActive(href);
                          return (
                            <li key={mod.id}>
                              <Link
                                href={href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`block rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                                  active
                                    ? "bg-[#2563EB] text-white shadow-xs"
                                    : "text-slate-300 hover:bg-[#1E3A5F] hover:text-white"
                                }`}
                              >
                                {mod.name}
                              </Link>
                            </li>
                          );
                        })}

                        <li>
                          <Link
                            href={`/${plant.slug}/kpi`}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`block rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                              isActive(`/${plant.slug}/kpi`)
                                ? "bg-[#2563EB] text-white shadow-xs"
                                : "text-slate-300 hover:bg-[#1E3A5F] hover:text-white"
                            }`}
                          >
                            KPI
                          </Link>
                        </li>
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Portal & System
          </p>
          <ul className="space-y-1">
            {systemNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#2563EB] text-white shadow-xs"
                        : "text-slate-300 hover:bg-[#1E3A5F] hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="mb-2 rounded-lg bg-white/5 px-3 py-2">
          <p className="truncate text-xs font-semibold text-white">
            {profile?.fullName ?? "Memuat..."}
          </p>
          <p className="truncate text-[11px] text-slate-400 capitalize">
            {profile?.role ?? "-"} · {profile?.plantName ?? "-"}
          </p>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] text-[#0F172A]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-[#0F172A] hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-sm font-semibold text-[#0F172A] sm:text-base">
                Manufacturing Data System
              </h1>
              <p className="hidden text-xs text-[#64748B] sm:block">
                Centralized Monitoring Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {profile && (
              <span className="hidden rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-[#2563EB] capitalize sm:inline-flex">
                {profile.role} · {profile.plantName}
              </span>
            )}
            <Link
              href="/profile"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-[#15283F] transition-colors hover:border-[#2563EB]"
              title="Profile"
            >
              <User className="h-4 w-4" />
            </Link>
          </div>
        </header>

        {isOffline && (
          <div className="flex items-center justify-center gap-2 bg-[#DC2626] px-4 py-2 text-xs font-medium text-white">
            <WifiOff className="h-4 w-4" />
            Koneksi internet terputus. Dashboard Looker Studio membutuhkan koneksi online.
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}