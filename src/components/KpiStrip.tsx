"use client";

import React from "react";
import { Eye, Flame, HeartHandshake, Zap } from "lucide-react";
import type { TrendingSummary, TrendingVideo } from "@/lib/types";
import { formatExact, humanNumber } from "@/lib/format";

interface KpiStripProps {
  summary: TrendingSummary;
  videos?: TrendingVideo[];
}

function MomentumDial({ score }: { score: number }) {
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
      <svg className="h-10 w-10 -rotate-90" viewBox="0 0 36 36">
        <defs>
          <linearGradient id="dialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="3.2"
        />
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke="url(#dialGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="font-mono-num absolute text-[10px] font-bold text-violet-200">
        {clamped}
      </span>
    </div>
  );
}

export function KpiStrip({ summary, videos = [] }: KpiStripProps) {
  const highPct =
    summary.totalVideos > 0
      ? Math.round((summary.highGrowthCount / summary.totalVideos) * 100)
      : 0;

  const total = Math.max(1, videos.length);
  const viralCount = videos.filter((v) => v.growthTier === "viral").length;
  const fastCount = videos.filter((v) => v.growthTier === "fast").length;
  const steadyCount = Math.max(0, videos.length - viralCount - fastCount);

  const viralPct = Math.round((viralCount / total) * 100);
  const fastPct = Math.round((fastCount / total) * 100);
  const steadyPct = Math.max(0, 100 - viralPct - fastPct);

  return (
    <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
      {/* 1. Total Chart Reach */}
      <div className="glass-card glass-card-hover relative overflow-hidden rounded-2xl p-4">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-sky-400 via-blue-500 to-transparent" />
        <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-sky-500/20 blur-2xl" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Total Chart Reach
            </p>
            <p className="font-mono-num mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-[26px]">
              {humanNumber(summary.totalViews)}
            </p>
          </div>
          <div className="rounded-xl bg-sky-500/15 p-2.5 text-sky-400 ring-1 ring-sky-400/25">
            <Eye className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-3 truncate text-xs text-slate-400">
          Avg <span className="font-mono-num font-semibold text-slate-200">{humanNumber(summary.avgViews)}</span> / video
        </p>
      </div>

      {/* 2. Peak Video Views */}
      <div className="glass-card glass-card-hover relative overflow-hidden rounded-2xl p-4">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-rose-400 via-orange-500 to-transparent" />
        <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-rose-500/20 blur-2xl" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Peak Video Views
            </p>
            <p className="font-mono-num mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-[26px]">
              {humanNumber(summary.maxViews)}
            </p>
          </div>
          <div className="rounded-xl bg-rose-500/15 p-2.5 text-rose-400 ring-1 ring-rose-400/25">
            <Flame className="h-4 w-4" />
          </div>
        </div>
        <p className="font-mono-num mt-3 truncate text-xs text-slate-400">
          {formatExact(summary.maxViews)} total
        </p>
      </div>

      {/* 3. Avg View Velocity with 3-tier proportional bar */}
      <div className="glass-card glass-card-hover relative overflow-hidden rounded-2xl p-4">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400 via-orange-500 to-transparent" />
        <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-amber-500/20 blur-2xl" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Avg View Velocity
            </p>
            <p className="font-mono-num mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-[26px]">
              {humanNumber(summary.avgVelocity)}/d
            </p>
          </div>
          <div className="rounded-xl bg-amber-500/15 p-2.5 text-amber-400 ring-1 ring-amber-400/25">
            <Zap className="h-4 w-4" />
          </div>
        </div>
        {videos.length > 0 && (
          <div className="mt-2.5 flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-slate-900">
            {viralPct > 0 && (
              <div
                className="h-full rounded-full bg-rose-500"
                style={{ width: `${viralPct}%` }}
                title={`${viralCount} Viral`}
              />
            )}
            {fastPct > 0 && (
              <div
                className="h-full rounded-full bg-amber-400"
                style={{ width: `${fastPct}%` }}
                title={`${fastCount} Fast Rising`}
              />
            )}
            {steadyPct > 0 && (
              <div
                className="h-full rounded-full bg-sky-500/70"
                style={{ width: `${steadyPct}%` }}
                title={`${steadyCount} Steady`}
              />
            )}
          </div>
        )}
        <p className="mt-2 truncate text-xs text-slate-400">
          {videos.length > 0
            ? `${viralCount} Viral • ${fastCount} Fast Rising`
            : `Peak ${humanNumber(summary.maxVelocity)}/day`}
        </p>
      </div>

      {/* 4. Avg Engagement */}
      <div className="glass-card glass-card-hover relative overflow-hidden rounded-2xl p-4">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-teal-400 to-transparent" />
        <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-emerald-500/20 blur-2xl" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Avg Engagement
            </p>
            <p className="font-mono-num mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-[26px]">
              {summary.avgEngagementRate}%
            </p>
          </div>
          <div className="rounded-xl bg-emerald-500/15 p-2.5 text-emerald-400 ring-1 ring-emerald-400/25">
            <HeartHandshake className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400"
            style={{
              width: `${Math.min(100, Math.round((summary.avgEngagementRate / 5) * 100))}%`,
            }}
          />
        </div>
        <p className="mt-2 truncate text-xs text-slate-400">
          Dominant: <span className="font-medium text-slate-200">{summary.dominantCategory}</span>
        </p>
      </div>

      {/* 5. Trend Momentum with Circular SVG Dial */}
      <div className="glass-card glass-card-hover relative overflow-hidden rounded-2xl p-4">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-violet-400 via-indigo-500 to-transparent" />
        <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-violet-500/20 blur-2xl" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Trend Momentum
            </p>
            <p className="font-mono-num mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-[26px]">
              {summary.trendScore}/100
            </p>
          </div>
          <MomentumDial score={summary.trendScore} />
        </div>
        <p className="mt-3 truncate text-xs text-slate-400">
          ML High: <span className="font-mono-num text-slate-200">{summary.highGrowthCount}/{summary.totalVideos}</span> ({highPct}%)
        </p>
      </div>
    </section>
  );
}
