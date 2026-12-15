"use client";

import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ExternalLink, Flame, Play } from "lucide-react";
import type { TrendingVideo } from "@/lib/types";
import { formatAge, humanNumber } from "@/lib/format";

interface GrowthTabProps {
  videos: TrendingVideo[];
  onSelectVideo: (video: TrendingVideo) => void;
}

interface BarTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: TrendingVideo & { shortTitle?: string } }>;
}

function GrowthTooltip({ active, payload }: BarTooltipProps) {
  if (!active || !payload?.length) return null;
  const v = payload[0]?.payload;
  if (!v) return null;
  return (
    <div className="max-w-xs rounded-xl border border-white/15 bg-[#0b111e]/95 p-3 text-xs shadow-xl backdrop-blur-md">
      <p className="font-semibold text-white">{v.title}</p>
      <p className="mt-1 text-slate-400">{v.channelTitle}</p>
      <p className="font-mono-num mt-2 text-amber-400">
        {humanNumber(v.viewVelocity)} views/day
      </p>
    </div>
  );
}

export function GrowthTab({ videos, onSelectVideo }: GrowthTabProps) {
  const top10 = useMemo(() => {
    return [...videos]
      .sort((a, b) => b.viewVelocity - a.viewVelocity)
      .slice(0, 10)
      .map((v) => ({
        ...v,
        shortTitle:
          v.title.length > 26 ? `${v.title.slice(0, 26).trim()}...` : v.title,
      }));
  }, [videos]);

  const maxVel = top10[0]?.viewVelocity || 1;

  return (
    <div className="animate-panel w-full min-w-0 space-y-6">
      {/* Horizontal Bar Chart */}
      <div className="glass-card w-full min-w-0 rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-white">
              <Flame className="h-4 w-4 text-rose-400" />
              Top 10 Fastest Growing Videos
            </h3>
            <p className="text-xs text-slate-400">
              Ranked by daily view accumulation velocity (views / (age + 1))
            </p>
          </div>
        </div>

        <div className="h-[380px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...top10].reverse()}
              layout="vertical"
              margin={{ top: 5, right: 24, left: 10, bottom: 5 }}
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
                dataKey="shortTitle"
                width={165}
                tick={{ fill: "#e2e8f0", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<GrowthTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
              <Bar dataKey="viewVelocity" radius={[0, 8, 8, 0]}>
                {[...top10].reverse().map((v, idx) => (
                  <Cell
                    key={v.videoId}
                    fill={idx >= 7 ? "#f43f5e" : idx >= 4 ? "#f59e0b" : "#3b82f6"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="glass-card w-full min-w-0 overflow-hidden rounded-2xl">
        <div className="border-b border-white/10 px-5 py-4">
          <h3 className="text-base font-semibold text-white">
            Velocity Leaderboard
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Video & Channel</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Views</th>
                <th className="px-4 py-3 text-right">Engagement</th>
                <th className="px-4 py-3">Velocity / Day</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {top10.map((video, idx) => {
                const pct = Math.min(100, Math.round((video.viewVelocity / maxVel) * 100));
                return (
                  <tr
                    key={video.videoId}
                    className="transition hover:bg-white/[0.03]"
                  >
                    <td className="font-mono-num px-4 py-3.5 font-bold text-slate-300">
                      {idx + 1}
                    </td>
                    <td className="max-w-sm px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => onSelectVideo(video)}
                        className="line-clamp-1 text-left font-medium text-white hover:text-blue-400"
                      >
                        {video.title}
                      </button>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {video.channelTitle} • {formatAge(video.videoAgeDays, video.videoAgeHours)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-lg border border-white/10 bg-slate-900 px-2 py-1 text-xs text-slate-300">
                        {video.categoryName}
                      </span>
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-right font-semibold text-sky-400">
                      {humanNumber(video.views)}
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-right text-emerald-400">
                      {video.engagementRate}%
                    </td>
                    <td className="min-w-[170px] px-4 py-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono-num font-bold text-amber-300">
                          {humanNumber(video.viewVelocity)}/d
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectVideo(video)}
                          className="rounded-lg border border-white/10 bg-slate-900 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                          title="Inspect & Play"
                        >
                          <Play className="h-3.5 w-3.5" />
                        </button>
                        <a
                          href={video.youtubeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-white/10 bg-slate-900 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                          title="Open on YouTube"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
