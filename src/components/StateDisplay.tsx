"use client";

import React from "react";
import {
  Loader2,
  Inbox,
  AlertCircle,
  ShieldAlert,
  WifiOff,
  Clock,
  RefreshCw,
} from "lucide-react";

export type UIStateVariant =
  | "loading"
  | "empty"
  | "error"
  | "unauthorized"
  | "offline"
  | "session-expired";

interface StateDisplayProps {
  variant: UIStateVariant;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

const VARIANT_CONFIG: Record<
  UIStateVariant,
  { icon: React.ElementType; iconClass: string; bgClass: string }
> = {
  loading: {
    icon: Loader2,
    iconClass: "text-[#2563EB] animate-spin",
    bgClass: "bg-blue-50 border-blue-100",
  },
  empty: {
    icon: Inbox,
    iconClass: "text-[#64748B]",
    bgClass: "bg-slate-100 border-slate-200",
  },
  error: {
    icon: AlertCircle,
    iconClass: "text-[#DC2626]",
    bgClass: "bg-red-50 border-red-100",
  },
  unauthorized: {
    icon: ShieldAlert,
    iconClass: "text-[#F59E0B]",
    bgClass: "bg-amber-50 border-amber-100",
  },
  offline: {
    icon: WifiOff,
    iconClass: "text-[#DC2626]",
    bgClass: "bg-red-50 border-red-100",
  },
  "session-expired": {
    icon: Clock,
    iconClass: "text-[#F59E0B]",
    bgClass: "bg-amber-50 border-amber-100",
  },
};

export function StateDisplay({
  variant,
  title,
  description,
  actionLabel,
  onAction,
}: StateDisplayProps) {
  const { icon: Icon, iconClass, bgClass } = VARIANT_CONFIG[variant];

  return (
    <div className="flex min-h-[280px] w-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <div
        className={`mb-4 flex h-14 w-14 items-center justify-center rounded-xl border ${bgClass}`}
      >
        <Icon className={`h-7 w-7 ${iconClass}`} />
      </div>
      <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#64748B]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] active:scale-[0.99]"
        >
          {variant === "error" && <RefreshCw className="h-4 w-4" />}
          {actionLabel}
        </button>
      )}
    </div>
  );
}