"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Flame,
  MessageSquare,
  Play,
  Sparkles,
  ThumbsUp,
  TrendingUp,
  Zap,
} from "lucide-react";
import type { TrendingVideo } from "@/lib/types";
import { cn, formatAge, humanNumber } from "@/lib/format";

interface VideoCardProps {
  video: TrendingVideo;
  saved?: boolean;
  onToggleSave?: (videoId: string) => void;
  onSelect: (video: TrendingVideo) => void;
}

export function VideoCard({
  video,
  saved = false,
  onToggleSave,
  onSelect,
}: VideoCardProps) {
  const [copied, setCopied] = useState(false);

  const tierStyles = {
    viral: {
      label: "Viral Velocity",
      badge: "border-rose-500/35 bg-rose-500/15 text-rose-300",
      Icon: Flame,
    },
    fast: {
      label: "Fast Growing",
      badge: "border-sky-500/35 bg-sky-500/15 text-sky-300",
      Icon: TrendingUp,
    },
    steady: {
      label: "Steady Climb",
      badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      Icon: Zap,
    },
  }[video.growthTier];

  const TierIcon = tierStyles.Icon;

  const rankBadgeClass =
    video.rank === 1
      ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 ring-amber-300/60"
      : video.rank === 2
      ? "bg-gradient-to-r from-slate-200 to-slate-400 text-slate-950 ring-slate-200/50"
      : video.rank === 3
      ? "bg-gradient-to-r from-amber-600 to-orange-500 text-white ring-amber-400/50"
      : "bg-black/75 text-white ring-white/15";

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    void navigator.clipboard?.writeText(video.youtubeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <article
      onClick={() => onSelect(video)}
      className="glass-card glass-card-hover group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
        <Image
          src={video.thumbnailUrl}
          alt={video.title}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060911]/95 via-transparent to-black/35" />

        {/* Rank & Category */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span
            className={cn(
              "font-mono-num rounded-lg px-2 py-0.5 text-xs font-extrabold backdrop-blur-md ring-1",
              rankBadgeClass
            )}
          >
            #{video.rank}
          </span>
          <span className="rounded-lg bg-black/70 px-2 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-md">
            {video.categoryName}
          </span>
        </div>

        {/* Score pill top right */}
        <span className="font-mono-num absolute right-3 top-3 rounded-lg border border-white/15 bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-blue-300 backdrop-blur-md">
          Score {video.trendingScore}
        </span>

        <span className="font-mono-num absolute bottom-2.5 right-2.5 rounded-md bg-black/85 px-1.5 py-0.5 text-[11px] font-semibold text-white">
          {video.durationFormatted}
        </span>

        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition duration-200 group-hover:opacity-100">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600/95 text-white shadow-lg shadow-rose-600/40 transition group-hover:scale-105">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
              tierStyles.badge
            )}
          >
            <TierIcon className="h-3 w-3" />
            {tierStyles.label}
          </span>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
              video.mlPrediction.label === "High"
                ? "border-violet-500/35 bg-violet-500/15 text-violet-300"
                : "border-slate-700/80 bg-slate-800/70 text-slate-400"
            )}
            title="Random Forest Virality Score"
          >
            <Sparkles className="h-3 w-3" />
            ML {video.mlPrediction.confidencePct}%
          </span>
        </div>

        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-white transition group-hover:text-blue-300">
          {video.title}
        </h3>

        <p className="mt-1.5 truncate text-xs text-slate-400">
          {video.channelTitle} • {formatAge(video.videoAgeDays, video.videoAgeHours)}
        </p>

        {/* Stats grid */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/5 bg-slate-950/65 p-2.5">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Views
            </p>
            <p className="font-mono-num text-sm font-bold text-sky-400">
              {humanNumber(video.views)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Velocity
            </p>
            <p className="font-mono-num text-sm font-bold text-amber-400">
              {humanNumber(video.viewVelocity)}/d
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Engage
            </p>
            <p className="font-mono-num text-sm font-bold text-emerald-400">
              {video.engagementRate}%
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <ThumbsUp className="h-3 w-3 text-slate-500" />
              <span className="font-mono-num">{humanNumber(video.likes)}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="h-3 w-3 text-slate-500" />
              <span className="font-mono-num">{humanNumber(video.comments)}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {onToggleSave && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(video.videoId);
                }}
                className={cn(
                  "rounded-lg p-1 transition",
                  saved
                    ? "bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
                    : "text-slate-400 hover:bg-white/10 hover:text-white"
                )}
                title={saved ? "Remove from Watchlist" : "Save to Watchlist"}
                aria-label={saved ? "Remove from Watchlist" : "Save to Watchlist"}
              >
                <Bookmark className={cn("h-3.5 w-3.5", saved && "fill-current")} />
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
              title="Copy YouTube URL"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
            <a
              href={video.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 font-medium text-slate-300 transition hover:text-white"
            >
              <span>Watch</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
