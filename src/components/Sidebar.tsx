"use client";

import React from "react";
import {
  ArrowLeftRight,
  BarChart3,
  Bot,
  Compass,
  Cpu,
  Flame,
  LayoutGrid,
  RotateCcw,
  Tv,
  X,
} from "lucide-react";
import type { RegionCode, TrendingSummary } from "@/lib/types";
import type { RegionSource } from "@/lib/region-detect";
import { cn } from "@/lib/format";

export type NavTabId =
  | "overview"
  | "insights"
  | "analytics"
  | "growth"
  | "predictions"
  | "videos";

interface SidebarProps {
  activeTab: NavTabId;
  summary?: TrendingSummary;
  regionSource?: RegionSource;
  detectedRegion?: RegionCode;
  totalVideos: number;
  nEstimators: number;
  mobileOpen: boolean;
  onSelectTab: (tab: NavTabId) => void;
  onCloseMobile: () => void;
  onOpenCompare: () => void;
  onResetAutoRegion?: () => void;
}

export function Sidebar({
  activeTab,
  summary,
  regionSource = "default",
  detectedRegion = "IN",
  totalVideos,
  nEstimators,
  mobileOpen,
  onSelectTab,
  onCloseMobile,
  onOpenCompare,
  onResetAutoRegion,
}: SidebarProps) {
  const navItems: Array<{
    id: NavTabId;
    label: string;
    subtitle: string;
    badge?: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
    glow: string;
  }> = [
    {
      id: "overview",
      label: "Overview",
      subtitle: "Intelligence summary",
      icon: Compass,
      accent: "text-sky-400",
      glow: "from-sky-500/20 via-blue-500/10 to-transparent border-sky-400/35",
    },
    {
      id: "insights",
      label: "AI Insights",
      subtitle: "Strategy & keywords",
      icon: Bot,
      accent: "text-blue-400",
      glow: "from-blue-500/20 via-indigo-500/10 to-transparent border-blue-400/35",
    },
    {
      id: "analytics",
      label: "Analytics",
      subtitle: "Charts & channels",
      icon: BarChart3,
      accent: "text-emerald-400",
      glow: "from-emerald-500/20 via-teal-500/10 to-transparent border-emerald-400/35",
    },
    {
      id: "growth",
      label: "Growth",
      subtitle: "Fastest breakouts",
      badge: "Top 10",
      icon: Flame,
      accent: "text-rose-400",
      glow: "from-rose-500/20 via-orange-500/10 to-transparent border-rose-400/35",
    },
    {
      id: "predictions",
      label: "ML Predictions",
      subtitle: "Random Forest & sim",
      badge: `${nEstimators}T`,
      icon: Cpu,
      accent: "text-violet-400",
      glow: "from-violet-500/20 via-purple-500/10 to-transparent border-violet-400/35",
    },
    {
      id: "videos",
      label: "Trending Videos",
      subtitle: "Full chart explorer",
      badge: totalVideos ? String(totalVideos) : undefined,
      icon: LayoutGrid,
      accent: "text-amber-400",
      glow: "from-amber-500/20 via-orange-500/10 to-transparent border-amber-400/35",
    },
  ];

  const handleNav = (id: NavTabId) => {
    onSelectTab(id);
    onCloseMobile();
  };

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 via-red-500 to-orange-500 shadow-lg shadow-rose-500/30 ring-1 ring-white/20">
              <Tv className="h-5 w-5 text-white" />
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#070b14]" />
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate bg-gradient-to-r from-white to-slate-300 bg-clip-text text-sm font-extrabold tracking-tight text-transparent">
                  YouTube InsightX
                </span>
                <span className="shrink-0 rounded-full border border-rose-400/35 bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                  v2.0
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400">
                Trending Intelligence
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg border border-white/10 bg-slate-900 p-1.5 text-slate-400 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Section */}
        <div className="space-y-2">
          <p className="px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Workspace
          </p>
          <nav aria-label="Primary navigation" className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={cn(
                    "group relative flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60",
                    active
                      ? `bg-gradient-to-r ${item.glow} text-white shadow-lg shadow-black/30`
                      : "border-white/[0.06] bg-white/[0.02] text-slate-300 hover:border-white/15 hover:bg-white/[0.05] hover:text-white"
                  )}
                >
                  {/* Active left glow rail */}
                  {active && (
                    <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-white via-sky-300 to-blue-500 shadow-[0_0_12px_rgba(96,165,250,0.9)]" />
                  )}

                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition",
                        active
                          ? "border-white/20 bg-white/10 shadow-inner"
                          : "border-white/10 bg-slate-900/90 group-hover:border-white/20"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 transition-transform duration-200 group-hover:scale-110",
                          active ? "text-white" : item.accent
                        )}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold tracking-tight">
                        {item.label}
                      </p>
                      <p className="truncate text-[10px] text-slate-400">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  {item.badge && (
                    <span
                      className={cn(
                        "font-mono-num shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                        active
                          ? "bg-white/15 text-white"
                          : "bg-slate-900/90 text-slate-400 ring-1 ring-white/5"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Market Utility */}
      <div className="space-y-3 border-t border-white/10 pt-4">
        {summary && (
          <div className="glass-card rounded-xl p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                Active Market
              </p>
              <div className="flex items-center gap-1.5">
                {(regionSource === "geo" ||
                  regionSource === "timezone" ||
                  regionSource === "locale") && (
                  <span
                    className="rounded-md border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300"
                    title={
                      regionSource === "geo"
                        ? "Auto-detected from network location"
                        : regionSource === "timezone"
                        ? "Auto-detected from device timezone"
                        : "Auto-detected from browser locale"
                    }
                  >
                    Auto
                  </span>
                )}
                <span className="font-mono-num rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">
                  {summary.region}
                </span>
              </div>
            </div>
            <p className="mt-1.5 font-semibold text-white">
              {summary.regionName}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Top genre:{" "}
              <span className="font-medium text-emerald-300">
                {summary.dominantCategory}
              </span>
            </p>

            {(regionSource === "saved" || regionSource === "url") &&
              onResetAutoRegion && (
                <button
                  type="button"
                  onClick={onResetAutoRegion}
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:border-sky-400/35 hover:bg-sky-500/10 hover:text-sky-200"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset to Auto ({detectedRegion})</span>
                </button>
              )}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            onOpenCompare();
            onCloseMobile();
          }}
          disabled={!summary}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-gradient-to-r from-slate-900 to-slate-800/90 px-3 py-2.5 text-xs font-semibold text-slate-100 shadow-lg shadow-black/30 transition hover:border-blue-400/45 hover:from-blue-950/60 hover:to-slate-900 hover:text-white disabled:opacity-40"
        >
          <ArrowLeftRight className="h-3.5 w-3.5 text-blue-400" />
          <span>Compare Markets</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.08] bg-[#060a14]/90 backdrop-blur-2xl lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarBody}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        >
          <aside
            className="h-full w-72 border-r border-white/10 bg-[#060a14]"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
