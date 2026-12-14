"use client";

import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { Award, Play } from "lucide-react";
import type { CategoryStat, TrendingVideo } from "@/lib/types";
import { getTopChannels } from "@/lib/analytics";
import { humanNumber } from "@/lib/format";

interface AnalyticsTabProps {
  videos: TrendingVideo[];
  categoryBreakdown: CategoryStat[];
  onSelectVideo: (video: TrendingVideo) => void;
  onFilterCategory?: (category: string) => void;
}

const CHART_COLORS = [
  "#3b82f6",
  "#f43f5e",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#84cc16",
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: Record<string, unknown>;
  }>;
}

function VelocityTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload as { bucket?: string; count?: number } | undefined;
  if (!item) return null;
  return (
    <div className="rounded-xl border border-white/15 bg-[#0b111e]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="font-semibold text-white">{item.bucket} views/day</p>
      <p className="font-mono-num mt-0.5 text-sky-400">{item.count} videos</p>
    </div>
  );
}

function ScatterTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const v = payload[0]?.payload as TrendingVideo | undefined;
  if (!v) return null;
  return (
    <div className="max-w-xs rounded-xl border border-white/15 bg-[#0b111e]/95 p-3 text-xs shadow-xl backdrop-blur-md">
      <p className="line-clamp-2 font-semibold text-white">{v.title}</p>
      <p className="mt-1 text-slate-400">{v.channelTitle}</p>
      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 font-mono-num">
        <span className="text-slate-400">Views:</span>
        <span className="text-sky-400">{humanNumber(v.views)}</span>
        <span className="text-slate-400">Velocity:</span>
        <span className="text-amber-400">{humanNumber(v.viewVelocity)}/d</span>
        <span className="text-slate-400">Engagement:</span>
        <span className="text-emerald-400">{v.engagementRate}%</span>
      </div>
    </div>
  );
}

function CategoryTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const c = payload[0]?.payload as CategoryStat | undefined;
  if (!c) return null;
  return (
    <div className="rounded-xl border border-white/15 bg-[#0b111e]/95 p-3 text-xs shadow-xl backdrop-blur-md">
      <p className="font-semibold text-white">{c.category}</p>
      <p className="font-mono-num mt-1 text-sky-400">
        {c.count} videos ({c.sharePct}%)
      </p>
      <p className="font-mono-num text-amber-400">
        Avg Velocity: {humanNumber(c.avgVelocity)}/d
      </p>
      <p className="font-mono-num text-emerald-400">
        Avg Engagement: {c.avgEngagementRate}%
      </p>
    </div>
  );
}

export function AnalyticsTab({
  videos,
  categoryBreakdown,
  onSelectVideo,
  onFilterCategory,
}: AnalyticsTabProps) {
  const velocityBuckets = useMemo(() => {
    const bins = [
      { bucket: "<100K", min: 0, max: 100_000, count: 0 },
      { bucket: "100K–500K", min: 100_000, max: 500_000, count: 0 },
      { bucket: "500K–1M", min: 500_000, max: 1_000_000, count: 0 },
      { bucket: "1M–2M", min: 1_000_000, max: 2_000_000, count: 0 },
      { bucket: "2M+", min: 2_000_000, max: Infinity, count: 0 },
    ];
    for (const v of videos) {
      const bin = bins.find((b) => v.viewVelocity >= b.min && v.viewVelocity < b.max);
      if (bin) bin.count += 1;
    }
    return bins;
  }, [videos]);

  const scatterData = useMemo(
    () =>
      videos.map((v) => ({
        ...v,
        agePlot: Number((v.videoAgeHours / 24).toFixed(2)),
      })),
    [videos]
  );

  const topChannels = useMemo(() => getTopChannels(videos, 6), [videos]);

  return (
    <div className="animate-panel space-y-6">
      {/* Row 1: Velocity Distribution & Age vs Views */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-white">
              View Velocity Distribution
            </h3>
            <p className="text-xs text-slate-400">
              How fast current trending videos accumulate daily views
            </p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={velocityBuckets} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="velGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.4} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="bucket" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<VelocityTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                <Bar dataKey="count" fill="url(#velGrad)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-white">
              Upload Age vs. Views Reach
            </h3>
            <p className="text-xs text-slate-400">
              Bubble size reflects view velocity — click any point to inspect video
            </p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  type="number"
                  dataKey="agePlot"
                  name="Age (days)"
                  unit="d"
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="number"
                  dataKey="views"
                  name="Views"
                  tickFormatter={(v) => humanNumber(Number(v))}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <ZAxis type="number" dataKey="viewVelocity" range={[60, 480]} />
                <Tooltip content={<ScatterTooltip />} cursor={{ strokeDasharray: "3 3" }} />
                <Scatter
                  data={scatterData}
                  fill="#38bdf8"
                  fillOpacity={0.78}
                  onClick={(node) => {
                    const payload = (node as unknown as { payload?: TrendingVideo })?.payload;
                    if (payload?.videoId) onSelectVideo(payload);
                  }}
                  className="cursor-pointer"
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Category Share Donut & Category Velocity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="glass-card rounded-2xl p-5 lg:col-span-2">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-white">
              Category Share
            </h3>
            <p className="text-xs text-slate-400">
              Click any category pill below to filter
            </p>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  dataKey="count"
                  nameKey="category"
                  innerRadius={56}
                  outerRadius={90}
                  paddingAngle={3}
                  stroke="none"
                >
                  {categoryBreakdown.map((entry, idx) => (
                    <Cell
                      key={entry.category}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CategoryTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            {categoryBreakdown.slice(0, 6).map((cat, idx) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => onFilterCategory?.(cat.category)}
                className="flex items-center justify-between rounded-lg border border-transparent bg-slate-950/60 px-2.5 py-1.5 text-left text-xs transition hover:border-white/15 hover:bg-slate-900"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                  />
                  <span className="truncate text-slate-300">{cat.category}</span>
                </div>
                <span className="font-mono-num ml-2 text-slate-400">{cat.sharePct}%</span>
              </button>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 lg:col-span-3">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-white">
              Average View Velocity by Category
            </h3>
            <p className="text-xs text-slate-400">
              Categories generating the highest daily velocity right now
            </p>
          </div>

          <div className="h-[330px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryBreakdown.slice(0, 8)}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(v) => humanNumber(Number(v))}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={130}
                  tick={{ fill: "#cbd5e1", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CategoryTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                <Bar dataKey="avgVelocity" radius={[0, 8, 8, 0]}>
                  {categoryBreakdown.slice(0, 8).map((entry, idx) => (
                    <Cell
                      key={entry.category}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Top Dominating Channels */}
      <div className="glass-card rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-white">
              <Award className="h-4 w-4 text-amber-400" />
              Top Dominating Channels
            </h3>
            <p className="text-xs text-slate-400">
              Creators appearing most frequently or peaking fastest on the chart
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topChannels.map((ch) => (
            <button
              key={ch.channelTitle}
              type="button"
              onClick={() => onSelectVideo(ch.topVideo)}
              className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/65 p-3.5 text-left transition hover:border-blue-500/40 hover:bg-slate-900"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-white group-hover:text-blue-300">
                    {ch.channelTitle}
                  </p>
                  {ch.videoCount > 1 && (
                    <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 font-mono-num text-[10px] font-bold text-amber-300">
                      {ch.videoCount} videos
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate text-xs text-slate-400">
                  Peak: {humanNumber(ch.maxVelocity)}/d • Engage {ch.avgEngagementRate}%
                </p>
              </div>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-slate-900 text-slate-300 group-hover:bg-blue-600 group-hover:text-white">
                <Play className="h-3.5 w-3.5" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
