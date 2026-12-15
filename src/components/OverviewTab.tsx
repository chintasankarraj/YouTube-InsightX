"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  Crown,
  Flame,
  Hash,
  PieChart as PieIcon,
  Play,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type {
  AIReport,
  ModelMetadata,
  TrendingSummary,
  TrendingVideo,
} from "@/lib/types";
import type { NavTabId } from "@/components/Sidebar";
import { extractTrendingKeywords } from "@/lib/analytics";
import { cn, formatAge, humanNumber } from "@/lib/format";

interface OverviewTabProps {
  summary: TrendingSummary;
  videos: TrendingVideo[];
  report: AIReport | null;
  insightsLoading?: boolean;
  modelMetadata: ModelMetadata;
  onNavigate: (tab: NavTabId) => void;
  onSelectVideo: (video: TrendingVideo) => void;
  onFilterKeyword: (keyword: string) => void;
}

const CHART_COLORS = [
  "#3b82f6",
  "#f43f5e",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#06b6d4",
];

function MiniCategoryTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    payload?: { category: string; count: number; sharePct: number };
  }>;
}) {
  if (!active || !payload?.length) return null;
  const c = payload[0]?.payload;
  if (!c) return null;
  return (
    <div className="rounded-xl border border-white/15 bg-[#0b111e]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="font-semibold text-white">{c.category}</p>
      <p className="font-mono-num text-sky-400">
        {c.count} videos ({c.sharePct}%)
      </p>
    </div>
  );
}

export function OverviewTab({
  summary,
  videos,
  report,
  insightsLoading = false,
  modelMetadata,
  onNavigate,
  onSelectVideo,
  onFilterKeyword,
}: OverviewTabProps) {
  const [spotlightMode, setSpotlightMode] = useState<"rank1" | "fastest">(
    "rank1"
  );

  const rankOne = videos[0];
  const fastestList = useMemo(
    () => [...videos].sort((a, b) => b.viewVelocity - a.viewVelocity),
    [videos]
  );
  const fastestTop5 = fastestList.slice(0, 5);
  const maxVelocity = fastestTop5[0]?.viewVelocity || 1;
  const featured = spotlightMode === "rank1" ? rankOne : fastestList[0];

  const keywords = useMemo(
    () => extractTrendingKeywords(videos, 12),
    [videos]
  );

  const avgConfidence = useMemo(() => {
    if (!videos.length) return 0;
    const sum = videos.reduce((a, v) => a + v.mlPrediction.confidencePct, 0);
    return Number((sum / videos.length).toFixed(1));
  }, [videos]);

  return (
    <div className="animate-panel space-y-6">
      {/* Row 1: Executive AI Pulse + Featured #1 / Breakout Spotlight */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* AI Executive Summary (7 cols) */}
        <section className="glass-card relative flex flex-col justify-between overflow-hidden rounded-2xl border-blue-500/25 p-5 sm:p-6 xl:col-span-7">
          <div className="pointer-events-none absolute -left-12 -top-12 h-44 w-44 rounded-full bg-blue-600/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 -right-12 h-44 w-44 rounded-full bg-indigo-500/10 blur-3xl" />

          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200 shadow-sm shadow-blue-950/50">
                <Bot className={cn("h-3.5 w-3.5 text-blue-300", insightsLoading && "animate-pulse")} />
                <span>
                  {insightsLoading
                    ? "Updating Gemini Brief..."
                    : report?.source === "gemini"
                    ? "Gemini AI Executive Brief"
                    : "Live Trend Intelligence"}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onNavigate("insights")}
                className="group inline-flex items-center gap-1.5 rounded-xl border border-blue-400/30 bg-blue-500/15 px-3 py-1.5 text-xs font-semibold text-blue-100 transition hover:border-blue-400/50 hover:bg-blue-500/25"
              >
                <span>Full AI Strategy</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            <h2 className="mt-3.5 bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-lg font-extrabold tracking-tight text-transparent sm:text-xl">
              {report?.headline ?? `${summary.regionName} Trending Intelligence`}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {report?.executiveSummary}
            </p>

            {report && (
              <ul className="mt-4 space-y-2">
                {report.keyFindings.slice(0, 3).map((finding, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-slate-950/65 px-3.5 py-2.5 text-xs text-slate-200 transition hover:border-white/15"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {report?.viralPattern && (
            <div className="relative mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3.5 py-2.5 text-xs text-emerald-200">
              <TrendingUp className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>{report.viralPattern}</span>
            </div>
          )}
        </section>

        {/* Compact Spotlight Card (5 cols) */}
        {featured && (
          <section className="glass-card relative flex flex-col justify-between overflow-hidden rounded-2xl p-5 xl:col-span-5">
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-rose-500/15 blur-3xl" />

            <div className="relative space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                  {spotlightMode === "rank1" ? (
                    <>
                      <Crown className="h-3 w-3" />
                      <span>#1 Chart Leader</span>
                    </>
                  ) : (
                    <>
                      <Flame className="h-3 w-3 text-rose-400" />
                      <span className="text-rose-300">Fastest Breakout</span>
                    </>
                  )}
                </span>

                <div className="inline-flex rounded-lg border border-white/10 bg-slate-950/90 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setSpotlightMode("rank1")}
                    className={cn(
                      "rounded-md px-2.5 py-0.5 transition",
                      spotlightMode === "rank1"
                        ? "bg-white font-semibold text-slate-950 shadow-sm"
                        : "text-slate-400 hover:text-white"
                    )}
                  >
                    #1 Rank
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpotlightMode("fastest")}
                    className={cn(
                      "rounded-md px-2.5 py-0.5 transition",
                      spotlightMode === "fastest"
                        ? "bg-gradient-to-r from-rose-500 to-orange-500 font-semibold text-white shadow-sm"
                        : "text-slate-400 hover:text-white"
                    )}
                  >
                    Fastest
                  </button>
                </div>
              </div>

              <div
                onClick={() => onSelectVideo(featured)}
                className="group relative aspect-video w-full cursor-pointer overflow-hidden rounded-xl border border-white/15 bg-slate-950 shadow-xl"
              >
                <Image
                  src={featured.thumbnailUrl}
                  alt={featured.title}
                  fill
                  unoptimized
                  sizes="(max-width: 1280px) 100vw, 35vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/30" />
                <span className="font-mono-num absolute left-2.5 top-2.5 rounded-md bg-black/80 px-2 py-0.5 text-[11px] font-bold text-amber-300 backdrop-blur-md ring-1 ring-white/15">
                  #{featured.rank} • {featured.categoryName}
                </span>
                <span className="font-mono-num absolute right-2.5 top-2.5 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-blue-300 backdrop-blur-md ring-1 ring-white/10">
                  Score {featured.trendingScore}
                </span>
                <span className="font-mono-num absolute bottom-2.5 right-2.5 rounded bg-black/85 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                  {featured.durationFormatted}
                </span>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600/95 text-white shadow-xl shadow-rose-600/40 ring-4 ring-white/15 transition duration-200 group-hover:scale-110">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="line-clamp-2 text-sm font-bold leading-snug text-white">
                  {featured.title}
                </h3>
                <p className="mt-1 truncate text-xs text-slate-400">
                  {featured.channelTitle} •{" "}
                  {formatAge(featured.videoAgeDays, featured.videoAgeHours)}
                </p>
              </div>
            </div>

            <div className="relative mt-4 space-y-3">
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] bg-slate-950/75 p-2.5 text-center">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">
                    Views
                  </p>
                  <p className="font-mono-num text-xs font-bold text-sky-400">
                    {humanNumber(featured.views)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">
                    Velocity
                  </p>
                  <p className="font-mono-num text-xs font-bold text-amber-400">
                    {humanNumber(featured.viewVelocity)}/d
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">
                    Engage
                  </p>
                  <p className="font-mono-num text-xs font-bold text-emerald-400">
                    {featured.engagementRate}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSelectVideo(featured)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-white/10 transition hover:bg-slate-200"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Inspect Video</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("videos")}
                  className="group inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/25 hover:bg-slate-800 hover:text-white"
                >
                  <span>All {videos.length} Videos</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Row 2: Category Share + Top 5 Fastest Growing */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Category Share with Centered Metric */}
        <section className="glass-card rounded-2xl p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <PieIcon className="h-4 w-4 text-emerald-400" />
                Category Dominance
              </h3>
              <p className="text-xs text-slate-400">
                Genre breakdown across {summary.totalVideos} trending slots
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("analytics")}
              className="group inline-flex items-center gap-1 rounded-xl border border-white/10 bg-slate-900/90 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/40 hover:text-white"
            >
              <span>Analytics</span>
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="relative h-[196px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.categoryBreakdown}
                    dataKey="count"
                    nameKey="category"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {summary.categoryBreakdown.map((entry, idx) => (
                      <Cell
                        key={entry.category}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<MiniCategoryTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              {/* Centered Donut Total */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-num text-xl font-extrabold text-white">
                  {summary.totalVideos}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                  Videos
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {summary.categoryBreakdown.slice(0, 5).map((cat, idx) => (
                <div
                  key={cat.category}
                  className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-slate-950/65 px-2.5 py-1.5 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                      }}
                    />
                    <span className="truncate text-slate-200">
                      {cat.category}
                    </span>
                  </div>
                  <span className="font-mono-num ml-2 text-slate-400">
                    {cat.sharePct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Top 5 Fastest Growing */}
        <section className="glass-card rounded-2xl p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Zap className="h-4 w-4 text-amber-400" />
                Top 5 Fastest Growing Videos
              </h3>
              <p className="text-xs text-slate-400">
                Ranked by daily view acceleration (click any row to inspect)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("growth")}
              className="group inline-flex items-center gap-1 rounded-xl border border-white/10 bg-slate-900/90 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-rose-400/40 hover:text-white"
            >
              <span>Growth Top 10</span>
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {fastestTop5.map((v, idx) => {
              const pct = Math.min(
                100,
                Math.round((v.viewVelocity / maxVelocity) * 100)
              );
              const medalStyle =
                idx === 0
                  ? "bg-gradient-to-br from-amber-300 to-yellow-500 text-slate-950"
                  : idx === 1
                  ? "bg-gradient-to-br from-slate-200 to-slate-400 text-slate-950"
                  : idx === 2
                  ? "bg-gradient-to-br from-amber-600 to-orange-500 text-white"
                  : "bg-white/10 text-white";

              return (
                <button
                  key={v.videoId}
                  type="button"
                  onClick={() => onSelectVideo(v)}
                  className="group block w-full rounded-xl border border-white/[0.06] bg-slate-950/65 p-2.5 text-left transition hover:border-amber-400/35 hover:bg-slate-900/90"
                >
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          "font-mono-num flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-extrabold",
                          medalStyle
                        )}
                      >
                        {idx + 1}
                      </span>
                      <span className="truncate font-medium text-white group-hover:text-amber-300">
                        {v.title}
                      </span>
                    </div>
                    <span className="font-mono-num shrink-0 font-bold text-amber-400">
                      {humanNumber(v.viewVelocity)}/d
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="truncate text-[10px] text-slate-500">
                      {v.channelTitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Row 3: ML Virality Snapshot + Trending Topic Pulse */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="glass-card rounded-2xl border-violet-500/20 p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Cpu className="h-4 w-4 text-violet-400" />
                ML Virality Engine ({modelMetadata.nEstimators} Trees)
              </h3>
              <p className="text-xs text-slate-400">
                Chart avg score:{" "}
                <span className="font-mono-num font-semibold text-violet-300">
                  {avgConfidence}%
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("predictions")}
              className="group inline-flex items-center gap-1 rounded-xl border border-violet-400/30 bg-violet-500/15 px-2.5 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25 hover:text-white"
            >
              <Sparkles className="h-3 w-3" />
              <span>Title Simulator</span>
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {modelMetadata.featureImportances.map((feat) => (
              <div key={feat.feature}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">{feat.label}</span>
                  <span className="font-mono-num font-semibold text-slate-400">
                    {feat.sharePct}%
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-sky-400"
                    style={{ width: `${Math.min(100, feat.sharePct * 2.4)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-card rounded-2xl p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Hash className="h-4 w-4 text-cyan-400" />
                Trending Topic & Keyword Pulse
              </h3>
              <p className="text-xs text-slate-400">
                Click any trending keyword to inspect matching videos
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("videos")}
              className="group inline-flex items-center gap-1 rounded-xl border border-white/10 bg-slate-900/90 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-white"
            >
              <span>Explorer</span>
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {keywords.map((kw) => (
              <button
                key={kw.keyword}
                type="button"
                onClick={() => onFilterKeyword(kw.keyword)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/75 px-3 py-1.5 text-xs transition hover:-translate-y-0.5 hover:border-cyan-400/45 hover:bg-slate-900"
              >
                <span className="font-medium text-slate-100">
                  #{kw.keyword}
                </span>
                <span className="font-mono-num text-[10px] font-bold text-cyan-300">
                  {kw.count}×
                </span>
                <span className="font-mono-num text-[10px] text-slate-500">
                  {humanNumber(kw.avgVelocity)}/d
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
