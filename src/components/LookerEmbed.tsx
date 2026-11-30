"use client";

import React, { useRef, useState } from "react";
import {
  ExternalLink,
  Loader2,
  Maximize2,
  RefreshCw,
} from "lucide-react";
import { buildLookerEmbedUrl, buildLookerViewUrl } from "@/lib/looker";

interface LookerEmbedProps {
  title: string;
  embedUrl: string;
  /** page_id dari tabel dashboards (opsional) untuk lompat ke halaman tertentu. */
  pageId?: string;
}

export function LookerEmbed({ title, embedUrl, pageId }: LookerEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const safeUrl = buildLookerEmbedUrl(embedUrl, pageId);
  const viewUrl = buildLookerViewUrl(embedUrl, pageId);

  const handleReload = () => {
    setIsLoaded(false);
    setReloadKey((prev) => prev + 1);
  };

  const handleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-[#64748B]">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
          <span className="font-medium text-[#0F172A]">
            Google Looker Studio
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReload}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-[#0F172A] transition-colors hover:bg-slate-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reload
          </button>
          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-[#0F172A] transition-colors hover:bg-slate-100"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Fullscreen
          </button>
          <a
            href={viewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] px-2.5 py-1 font-medium text-white transition-colors hover:bg-[#1D4ED8]"
          >
            Open Tab
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Iframe Area */}
      <div className="relative h-[76vh] min-h-[520px] w-full bg-white">
        {!isLoaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/95 text-[#64748B]">
            <Loader2 className="h-7 w-7 animate-spin text-[#2563EB]" />
            <p className="mt-3 text-sm font-medium text-[#0F172A]">
              Memuat dashboard {title}...
            </p>
            <p className="mt-1 max-w-sm text-center text-xs">
              Jika tampilan kosong atau menolak koneksi, pastikan opsi{" "}
              <strong>Enable embedding</strong> sudah aktif di pengaturan report
              Looker Studio.
            </p>
          </div>
        )}

        <iframe
          key={`${safeUrl}-${reloadKey}`}
          src={safeUrl}
          title={title}
          onLoad={() => setIsLoaded(true)}
          className="h-full w-full border-0"
          allowFullScreen
          sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        />
      </div>
    </div>
  );
}