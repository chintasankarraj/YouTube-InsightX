"use client";

import React from "react";
import Image from "next/image";
import { Bookmark, ExternalLink, Play } from "lucide-react";
import type { TrendingVideo } from "@/lib/types";
import { cn, formatAge, humanNumber } from "@/lib/format";

interface VideoTableProps {
  videos: TrendingVideo[];
  savedIds?: string[];
  onToggleSave?: (videoId: string) => void;
  onSelectVideo: (video: TrendingVideo) => void;
}

export function VideoTable({
  videos,
  savedIds = [],
  onToggleSave,
  onSelectVideo,
}: VideoTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c1220]/90">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-slate-950/70 text-[11px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">Video</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Views</th>
              <th className="px-4 py-3 text-right">Velocity/d</th>
              <th className="px-4 py-3 text-right">Engage</th>
              <th className="px-4 py-3 text-right">Score</th>
              <th className="px-4 py-3 text-right">ML</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {videos.map((v) => (
              <tr
                key={v.videoId}
                onClick={() => onSelectVideo(v)}
                className="cursor-pointer transition hover:bg-white/[0.04]"
              >
                <td className="font-mono-num px-4 py-3 font-bold text-slate-300">
                  #{v.rank}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                      <Image
                        src={v.thumbnailUrl}
                        alt={v.title}
                        fill
                        unoptimized
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 max-w-xs sm:max-w-sm">
                      <p className="line-clamp-1 font-medium text-white">
                        {v.title}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        {v.channelTitle} • {formatAge(v.videoAgeDays, v.videoAgeHours)}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-lg border border-white/10 bg-slate-900 px-2 py-0.5 text-xs text-slate-300">
                    {v.categoryName}
                  </span>
                </td>
                <td className="font-mono-num px-4 py-3 text-right font-semibold text-sky-400">
                  {humanNumber(v.views)}
                </td>
                <td className="font-mono-num px-4 py-3 text-right font-semibold text-amber-400">
                  {humanNumber(v.viewVelocity)}/d
                </td>
                <td className="font-mono-num px-4 py-3 text-right text-emerald-400">
                  {v.engagementRate}%
                </td>
                <td className="font-mono-num px-4 py-3 text-right text-blue-300">
                  {v.trendingScore}
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={cn(
                      "font-mono-num inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      v.mlPrediction.label === "High"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-slate-800 text-slate-400"
                    )}
                  >
                    {v.mlPrediction.confidencePct}%
                  </span>
                </td>
                <td
                  className="px-4 py-3 text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="inline-flex items-center gap-1">
                    {onToggleSave && (
                      <button
                        type="button"
                        onClick={() => onToggleSave(v.videoId)}
                        className={cn(
                          "rounded-lg border p-1.5 transition",
                          savedIds.includes(v.videoId)
                            ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                            : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
                        )}
                        title={
                          savedIds.includes(v.videoId)
                            ? "Remove from Watchlist"
                            : "Save to Watchlist"
                        }
                      >
                        <Bookmark
                          className={cn(
                            "h-3.5 w-3.5",
                            savedIds.includes(v.videoId) && "fill-current"
                          )}
                        />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectVideo(v)}
                      className="rounded-lg border border-white/10 bg-slate-900 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                      title="Watch & Inspect"
                    >
                      <Play className="h-3.5 w-3.5" />
                    </button>
                    <a
                      href={v.youtubeUrl}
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
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
