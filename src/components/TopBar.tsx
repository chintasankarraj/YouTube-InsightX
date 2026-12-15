"use client";

import React, { useSyncExternalStore } from "react";
import {
  Download,
  Globe2,
  Menu,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { REGIONS, type RegionCode } from "@/lib/types";
import { cn } from "@/lib/format";

const emptySubscribe = () => () => {};

interface TopBarProps {
  pageTitle: string;
  pageSubtitle: string;
  region: RegionCode;
  maxResults: number;
  loading: boolean;
  fetchedAt?: string;
  cached?: boolean;
  onOpenMobileMenu: () => void;
  onRegionChange: (region: RegionCode) => void;
  onMaxResultsChange: (count: number) => void;
  onRefresh: () => void;
  onExportCsv: () => void;
  canExport: boolean;
}

export function TopBar({
  pageTitle,
  pageSubtitle,
  region,
  maxResults,
  loading,
  fetchedAt,
  cached,
  onOpenMobileMenu,
  onRegionChange,
  onMaxResultsChange,
  onRefresh,
  onExportCsv,
  canExport,
}: TopBarProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const formattedCompact =
    isClient && fetchedAt
      ? `${new Date(fetchedAt).toLocaleDateString([], {
          day: "2-digit",
          month: "short",
        })} • ${new Date(fetchedAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}`
      : "-- --- • --:--";

  const formattedTimestamp =
    isClient && fetchedAt
      ? `${new Date(fetchedAt).toLocaleDateString([], {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })} • ${new Date(fetchedAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })}`
      : "-- --- ---- • --:--:--";

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#050810]/80 shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Mobile menu + Active View Title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-white/10 bg-slate-900/90 p-2 text-slate-300 hover:text-white lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-base font-extrabold tracking-tight text-transparent sm:text-lg">
              {pageTitle}
            </h1>
            <p className="hidden truncate text-xs text-slate-400 sm:block">
              {pageSubtitle}
            </p>
          </div>
        </div>

        {/* Right: Data Controls (compact, generous room so nothing clips) */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/80 px-2.5 py-1.5 text-xs">
            <Globe2 className="h-3.5 w-3.5 text-slate-400" />
            <select
              aria-label="Select region"
              value={region}
              onChange={(e) => onRegionChange(e.target.value as RegionCode)}
              disabled={loading}
              className="max-w-[128px] truncate bg-transparent font-medium text-slate-100 focus:outline-none disabled:opacity-50"
            >
              {REGIONS.map((r) => (
                <option
                  key={r.code}
                  value={r.code}
                  className="bg-slate-900 text-slate-100"
                >
                  {r.flag} {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/80 px-2.5 py-1.5 text-xs">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            <select
              aria-label="Number of trending videos"
              value={maxResults}
              onChange={(e) => onMaxResultsChange(Number(e.target.value))}
              disabled={loading}
              className="bg-transparent font-medium text-slate-100 focus:outline-none disabled:opacity-50"
            >
              {[15, 25, 35, 50].map((n) => (
                <option
                  key={n}
                  value={n}
                  className="bg-slate-900 text-slate-100"
                >
                  Top {n}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden items-center gap-2 whitespace-nowrap rounded-xl border border-white/10 bg-slate-900/60 px-2.5 py-1.5 text-[11px] text-slate-400 md:flex">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                loading
                  ? "animate-pulse bg-amber-400"
                  : cached
                  ? "bg-sky-400"
                  : "bg-emerald-400"
              )}
            />
            <span className="font-mono-num xl:hidden">{formattedCompact}</span>
            <span className="font-mono-num hidden xl:inline">{formattedTimestamp}</span>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:from-blue-500 hover:to-indigo-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            <span>{loading ? "Syncing..." : "Refresh"}</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={!canExport || loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            title="Export trending data to CSV"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
}
