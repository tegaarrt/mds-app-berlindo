"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { Loader2, Save, Search, RotateCcw } from "lucide-react";
import { updateUserAccess } from "@/app/admin/actions";
import type { ActionResult, AdminPlantRow, AdminUserRow, UserRole } from "@/types/mds";

interface UserManagementProps {
  currentUserId: string;
  users: AdminUserRow[];
  plants: AdminPlantRow[];
  onResult: (result: ActionResult) => void;
}

interface Draft {
  role: UserRole;
  plantId: string | null;
  isActive: boolean;
}

const toDraft = (u: AdminUserRow): Draft => ({
  role: u.role,
  plantId: u.plantId,
  isActive: u.isActive,
});

export function UserManagement({ currentUserId, users, plants, onResult }: UserManagementProps) {
  const [query, setQuery] = useState("");
  const [plantFilter, setPlantFilter] = useState<string>("all");
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Setelah data server di-refresh, buang draft yang sudah sama dengan data terbaru.
  useEffect(() => {
    setDrafts((prev) => {
      const next: Record<string, Draft> = {};
      for (const [id, d] of Object.entries(prev)) {
        const u = users.find((x) => x.id === id);
        if (!u) continue;
        const base = toDraft(u);
        if (base.role !== d.role || base.plantId !== d.plantId || base.isActive !== d.isActive) {
          next[id] = d;
        }
      }
      return next;
    });
  }, [users]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const matchQuery =
        !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchPlant =
        plantFilter === "all" ||
        (plantFilter === "admin" ? u.role === "admin" : u.plantId === plantFilter);
      return matchQuery && matchPlant;
    });
  }, [users, query, plantFilter]);

  const getDraft = (u: AdminUserRow) => drafts[u.id] ?? toDraft(u);

  const updateDraft = (u: AdminUserRow, patch: Partial<Draft>) => {
    setDrafts((prev) => ({ ...prev, [u.id]: { ...getDraft(u), ...patch } }));
  };

  const isDirty = (u: AdminUserRow) => {
    const d = drafts[u.id];
    return Boolean(d) && (d.role !== u.role || d.plantId !== u.plantId || d.isActive !== u.isActive);
  };

  const resetDraft = (id: string) =>
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

  const save = (u: AdminUserRow) => {
    const d = getDraft(u);
    if (d.role === "user" && !d.plantId) {
      onResult({ ok: false, message: `Pilih Plant untuk ${u.fullName} sebelum menyimpan.` });
      return;
    }
    setSavingId(u.id);
    startTransition(async () => {
      const result = await updateUserAccess({
        userId: u.id,
        role: d.role,
        plantId: d.plantId,
        isActive: d.isActive,
      });
      onResult(result);
      setSavingId(null);
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau email..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
          />
        </div>
        <select
          value={plantFilter}
          onChange={(e) => setPlantFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
        >
          <option value="all">Semua user</option>
          <option value="admin">Admin saja</option>
          {plants.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <p className="text-xs text-[#64748B] sm:ml-auto">{filtered.length} user</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-[#64748B] uppercase">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Plant</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((u) => {
              const d = getDraft(u);
              const isSelf = u.id === currentUserId;
              const dirty = isDirty(u);
              const saving = isPending && savingId === u.id;

              return (
                <tr key={u.id} className={dirty ? "bg-blue-50/40" : undefined}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0F172A]">
                      {u.fullName}
                      {isSelf && (
                        <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-[#64748B]">
                          ANDA
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[#64748B]">{u.email}</p>
                  </td>

                  <td className="px-4 py-3">
                    <select
                      value={d.role}
                      disabled={isSelf}
                      title={isSelf ? "Tidak dapat mengubah role sendiri" : undefined}
                      onChange={(e) => updateDraft(u, { role: e.target.value as UserRole })}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-[#64748B]"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>

                  <td className="px-4 py-3">
                    <select
                      value={d.plantId ?? ""}
                      onChange={(e) => updateDraft(u, { plantId: e.target.value || null })}
                      className={`rounded-lg border bg-white px-2.5 py-1.5 text-sm ${
                        d.role === "user" && !d.plantId ? "border-red-300" : "border-slate-300"
                      }`}
                    >
                      <option value="">
                        {d.role === "admin" ? "Semua Plant (admin)" : "— Pilih Plant —"}
                      </option>
                      {plants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-4 py-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={d.isActive}
                      disabled={isSelf}
                      onClick={() => updateDraft(u, { isActive: !d.isActive })}
                      className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                        d.isActive ? "bg-green-50 text-[#16A34A]" : "bg-slate-100 text-[#64748B]"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${d.isActive ? "bg-[#16A34A]" : "bg-slate-400"}`}
                      />
                      {d.isActive ? "Aktif" : "Nonaktif"}
                    </button>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {dirty && !saving && (
                        <button
                          type="button"
                          onClick={() => resetDraft(u.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Batal
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={!dirty || isPending}
                        onClick={() => save(u)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        {saving ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Save className="h-3.5 w-3.5" />
                        )}
                        Simpan
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-[#64748B]">
                  Tidak ada user yang cocok dengan filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-[#64748B]">
        User nonaktif akan otomatis keluar saat memuat ulang portal dan tidak dapat login kembali.
        Perubahan Plant berlaku pada sesi berikutnya (atau setelah user me-refresh halaman).
      </p>
    </section>
  );
}
