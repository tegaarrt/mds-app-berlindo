import { StateDisplay } from "@/components/StateDisplay";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A]">Settings</h2>
        <p className="text-sm text-[#64748B]">
          Pengaturan tampilan, sesi, dan preferensi aplikasi MDS.
        </p>
      </div>
      <StateDisplay
        variant="empty"
        title="Pengaturan Belum Diaktifkan"
        description="Kontrol sesi, preferensi tampilan, dan manajemen password akan diaktifkan pada Phase 7."
      />
    </div>
  );
}