/**
 * Helper URL Google Looker Studio.
 * - Mengubah link /reporting/ menjadi /embed/reporting/ (domain lookerstudio).
 * - Menambahkan /page/<PAGE_ID> bila page_id diisi.
 * - Membuang segmen /page/... lama agar page_id dari database yang dipakai.
 */

const REPORT_RE =
  /^https:\/\/(?:datastudio|lookerstudio)\.google\.com\/(?:embed\/)?(?:u\/\d+\/)?reporting\/([A-Za-z0-9-]+)(?:\/page\/([A-Za-z0-9_-]+))?/;

export interface ParsedLookerUrl {
  reportId: string;
  pageId: string | null;
}

export function parseLookerUrl(rawUrl: string): ParsedLookerUrl | null {
  const match = rawUrl.trim().match(REPORT_RE);
  if (!match) return null;
  return { reportId: match[1], pageId: match[2] ?? null };
}

export function isValidLookerUrl(rawUrl: string): boolean {
  return parseLookerUrl(rawUrl) !== null;
}

/** Bersihkan input page_id: terima "p_abc123" atau URL lengkap berisi /page/<id>. */
export function cleanPageId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const fromUrl = trimmed.match(/\/page\/([A-Za-z0-9_-]+)/);
  if (fromUrl) return fromUrl[1];
  return trimmed.replace(/[^A-Za-z0-9_-]/g, "");
}

function build(rawUrl: string, pageId: string | undefined, embed: boolean): string {
  const parsed = parseLookerUrl(rawUrl);
  if (!parsed) return rawUrl.trim();
  const page = cleanPageId(pageId ?? "") || parsed.pageId;
  const base = `https://lookerstudio.google.com/${embed ? "embed/" : ""}reporting/${parsed.reportId}`;
  return page ? `${base}/page/${page}` : base;
}

/** URL untuk iframe. */
export function buildLookerEmbedUrl(rawUrl: string, pageId?: string): string {
  return build(rawUrl, pageId, true);
}

/** URL untuk tombol "Open Tab" (tampilan penuh Looker Studio, bukan embed). */
export function buildLookerViewUrl(rawUrl: string, pageId?: string): string {
  return build(rawUrl, pageId, false);
}
