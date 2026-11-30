"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { ExternalLink, Factory, Loader2, Save } from "lucide-react";
import { saveDashboard, setDashboardEnabled } from "@/app/admin/actions";
import { MODULE_CATALOG } from "@/lib/modules";
import { buildLookerEmbedUrl, cleanPageId, isValidLookerUrl } from "@/lib/looker";
import type { ActionResult, AdminDashboardRow, AdminPlantRow } from "@/types/mds";

interface DashboardManagementProps {
  plants: AdminPlantRow[];
  dashboards: AdminDashboardRow[];
  onResult: (result: ActionResult) => void;
}

interface FormState {
  embedUrl: string;
  pageId: string;
  description: string;
  isEnabled: boolean;
}

export function DashboardManagement({ plants, dashboards, onResult }: DashboardManagementProps) {
  const [plantId, setPlantId] = useState<string>(plants[0]?.id ?? "");
  const plant = plants.find((p) => p.id === plantId);

  const rows = useMemo(
    () =>
      MODULE_CATALOG.map((tpl) => ({
        template: tpl,
        record: dashboards.find((d) => d.plantId === plantId && d.slug === tpl.slug) ?? null,
      })),
    [dashboards, plantId]
  );

  if (!plant) {
    return (
      <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-[#64748B]">
        Belum ada data Plant di database.
      </p>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
          <Factory className="h-3.5 w-3.5" />
          Plant:
        </span>
        {plants.map((p) => {
          const connected = dashboards.filter((d) => d.plantId === p.id && d.embedUrl).length;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlantId(p.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                plantId === p.id
                  ? "bg-[#2563EB] text-white"
                  : "border border-slate-200 bg-white text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {p.name}
              <span className="ml-1.5 opacity-70">{connected}/7</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {rows.map(({ template, record }) => (
          <ModuleEditor
            key={`${plantId}-${template.slug}`}
            plantId={plantId}
            plantSlug={plant.slug}
            slug={template.slug}
            name={record?.name ?? template.name}
            category={record?.category ?? template.category}
            defaultDescription={template.description}
            record={record}
            onResult={onResult}
          />
        ))}
      </div>

      <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs text-[#15283F]">
        <p className="font-semibold">Tips page_id</p>
        <p className="mt-0.5 text-[#64748B]">
          Buka report di Looker Studio, pindah ke halaman yang diinginkan, lalu salin bagian setelah{" "}
          <code className="rounded bg-white px-1">/page/</code> di URL (contoh{" "}
          <code className="rounded bg-white px-1">p_abc123xyz</code>). Anda juga boleh menempelkan
          URL lengkapnya; sistem akan mengambil ID-nya otomatis. Jangan lupa aktifkan{" "}
          <strong>File → Embed report → Enable embedding</strong> di Looker Studio.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

interface ModuleEditorProps {
  plantId: string;
  plantSlug: string;
  slug: string;
  name: string;
  category: string;
  defaultDescription: string;
  record: AdminDashboardRow | null;
  onResult: (result: ActionResult) => void;
}

function fromRecord(record: AdminDashboardRow | null, defaultDescription: string): FormState {
  return {
    embedUrl: record?.embedUrl ?? "",
    pageId: record?.pageId ?? "",
    description: record?.description || defaultDescription,
    isEnabled: record?.isEnabled ?? true,
  };
}

function ModuleEditor({
  plantId,
  plantSlug,
  slug,
  name,
  category,
  defaultDescription,
  record,
  onResult,
}: ModuleEditorProps) {
  const initial = useMemo(() => fromRecord(record, defaultDescription), [record, defaultDescription]);
  const [form, setForm] = useState<FormState>(initial);
  const [isSaving, startSave] = useTransition();
  const [isToggling, startToggle] = useTransition();

  // Sinkronkan form dengan data server terbaru setelah refresh.
  useEffect(() => {
    setForm(initial);
  }, [initial]);

  const dirty =
    !record ||
    form.embedUrl !== initial.embedUrl ||
    form.pageId !== initial.pageId ||
    form.description !== initial.description ||
    form.isEnabled !== initial.isEnabled;

  const urlInvalid = form.embedUrl.trim() !== "" && !isValidLookerUrl(form.embedUrl);
  const previewUrl =
    form.embedUrl.trim() && !urlInvalid ? buildLookerEmbedUrl(form.embedUrl, form.pageId) : "";

  const status = !record
    ? { label: "Belum dibuat", cls: "bg-amber-50 text-[#B45309]" }
    : !record.isEnabled
      ? { label: "Nonaktif", cls: "bg-slate-100 text-[#64748B]" }
      : record.embedUrl
        ? { label: "Terhubung", cls: "bg-green-50 text-[#16A34A]" }
        : { label: "URL kosong", cls: "bg-amber-50 text-[#B45309]" };

  const handleSave = () => {
    if (urlInvalid) {
      onResult({ ok: false, message: `URL Looker Studio untuk ${name} tidak valid.` });
      return;
    }
    startSave(async () => {
      const result = await saveDashboard({
        plantId,
        slug,
        embedUrl: form.embedUrl,
        pageId: form.pageId,
        description: form.description,
        isEnabled: form.isEnabled,
      });
      onResult(result);
    });
  };

  const handleQuickToggle = () => {
    if (!record) return;
    startToggle(async () => {
      const result = await setDashboardEnabled(record.id, !record.isEnabled);
      onResult(result);
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-[#0F172A]">{name}</h3>
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#64748B]">
            {category}
          </span>
          <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ${status.cls}`}>
            {status.label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {record?.isEnabled && (
            <Link
              href={`/${plantSlug}/${slug}`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-slate-50"
            >
              Lihat
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
          {record && (
            <button
              type="button"
              role="switch"
              aria-checked={record.isEnabled}
              disabled={isToggling || isSaving}
              onClick={handleQuickToggle}
              className={`relative h-6 w-11 rounded-full transition-colors disabled:opacity-60 ${
                record.isEnabled ? "bg-[#2563EB]" : "bg-slate-300"
              }`}
              title={record.isEnabled ? "Nonaktifkan modul" : "Aktifkan modul"}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  record.isEnabled ? "translate-x-5" : ""
                }`}
              />
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-[1fr_220px]">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#0F172A]">
            URL Report Looker Studio
          </label>
          <input
            type="url"
            value={form.embedUrl}
            onChange={(e) => setForm((f) => ({ ...f, embedUrl: e.target.value }))}
            placeholder="https://lookerstudio.google.com/reporting/<REPORT_ID>"
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:ring-2 focus:outline-none ${
              urlInvalid
                ? "border-red-300 focus:ring-red-200"
                : "border-slate-300 focus:border-[#2563EB] focus:ring-[#2563EB]/20"
            }`}
          />
          {urlInvalid && (
            <p className="mt-1 text-[11px] text-[#DC2626]">
              Harus berupa link report lookerstudio.google.com / datastudio.google.com.
            </p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#0F172A]">
            Page ID <span className="font-normal text-[#64748B]">(opsional)</span>
          </label>
          <input
            type="text"
            value={form.pageId}
            onChange={(e) => setForm((f) => ({ ...f, pageId: e.target.value }))}
            onBlur={() => setForm((f) => ({ ...f, pageId: cleanPageId(f.pageId) }))}
            placeholder="p_abc123xyz"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-3">
        <label className="mb-1 block text-xs font-medium text-[#0F172A]">Deskripsi</label>
        <textarea
          rows={2}
          maxLength={500}
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
        />
      </div>

      {previewUrl && (
        <p className="mt-2 truncate text-[11px] text-[#64748B]" title={previewUrl}>
          URL iframe: <code>{previewUrl}</code>
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        {!record ? (
          <label className="inline-flex items-center gap-2 text-xs text-[#0F172A]">
            <input
              type="checkbox"
              checked={form.isEnabled}
              onChange={(e) => setForm((f) => ({ ...f, isEnabled: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300"
            />
            Aktifkan modul setelah dibuat
          </label>
        ) : (
          <span className="text-[11px] text-[#64748B]">
            Toggle di kanan atas langsung menyimpan status aktif/nonaktif.
          </span>
        )}

        <button
          type="button"
          disabled={!dirty || isSaving || urlInvalid}
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {record ? "Simpan Perubahan" : "Buat Modul"}
        </button>
      </div>
    </div>
  );
}
