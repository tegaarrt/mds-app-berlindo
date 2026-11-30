# MDS — Perbaikan Bug + Phase 6 (Admin Console)

## WAJIB dihapus manual di lokal (ekstrak zip tidak menghapus file lama)
- src/lib/supabase/middleware.ts   → diganti src/proxy.ts
- src/config/dashboards.ts (dan folder src/config/)

## Wajib dijalankan sekali
- supabase/phase6_admin_console.sql  → Supabase Dashboard → SQL Editor → Run

## File diubah
- src/proxy.ts                        (BARU — pelindung rute, konvensi Next.js 16)
- src/app/[plant]/[slug]/page.tsx     (filter per Plant + page_id)
- src/components/LookerEmbed.tsx      (prop pageId, Open Tab ke URL non-embed)
- src/components/DashboardCard.tsx    (link /plant/slug + badge Plant)
- src/components/AuthProvider.tsx     (tidak refetch tiap pindah halaman)
- src/components/LandingPage.tsx      (tahun footer aman untuk prerender)
- src/app/profile/page.tsx            (field department → Assigned Plant)
- src/app/settings/page.tsx           (teks)
- src/types/mds.ts                    (tipe Admin)

## File baru
- src/lib/looker.ts, src/lib/modules.ts
- src/app/admin/page.tsx, src/app/admin/actions.ts
- src/components/admin/AdminConsole.tsx, UserManagement.tsx, DashboardManagement.tsx
