"use client";

import React, { useEffect, useState } from "react";
import {
  Bookmark,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  MessageSquare,
  Sparkles,
  Tag,
  ThumbsUp,
  X,
  Zap,
  Eye,
} from "lucide-react";
import type { TrendingSummary, TrendingVideo } from "@/lib/types";
import { cn, formatAge, formatExact, humanNumber } from "@/lib/format";

interface VideoModalProps {
  video: TrendingVideo | null;
  summary?: TrendingSummary;
  saved?: boolean;
  onToggleSave?: (videoId: string) => void;
  onSelectTag?: (tag: string) => void;
  onClose: () => void;
}

export function VideoModal({
  video,
  summary,
  saved = false,
  onToggleSave,
  onSelectTag,
  onClose,
}: VideoModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!video) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [video, onClose]);

  if (!video) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0b111e] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/10 bg-[#0b111e]/95 px-6 py-4 backdrop-blur-md">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono-num rounded-md bg-rose-500/15 px-2 py-0.5 font-bold text-rose-300">
                Rank #{video.rank}
              </span>
              <span>{video.categoryName}</span>
              <span>•</span>
              <span>{video.channelTitle}</span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-white sm:text-xl">
              {video.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(video.videoId)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                  saved
                    ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                    : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
                )}
              >
                <Bookmark className={cn("h-3.5 w-3.5", saved && "fill-current")} />
                <span>{saved ? "Saved" : "Save"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 bg-slate-900 p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Embedded Player */}
        <div className="aspect-video w-full bg-black">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube.com/embed/${video.videoId}?rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        {/* Metrics & ML Breakdown */}
        <div className="space-y-6 p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Eye className="h-3.5 w-3.5 text-sky-400" /> Views
              </div>
              <p className="font-mono-num mt-1 text-xl font-bold text-white">
                {humanNumber(video.views)}
              </p>
              <p className="font-mono-num text-[11px] text-slate-500">
                {formatExact(video.views)}
                {summary && summary.avgViews > 0
                  ? ` • ${(video.views / summary.avgViews).toFixed(1)}× chart avg`
                  : ""}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Zap className="h-3.5 w-3.5 text-amber-400" /> View Velocity
              </div>
              <p className="font-mono-num mt-1 text-xl font-bold text-amber-300">
                {humanNumber(video.viewVelocity)}/d
              </p>
              <p className="font-mono-num text-[11px] text-slate-500">
                {humanNumber(video.viewsPerHour)}/hr
                {summary && summary.avgVelocity > 0
                  ? ` • ${(video.viewVelocity / summary.avgVelocity).toFixed(1)}× avg`
                  : ""}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <ThumbsUp className="h-3.5 w-3.5 text-emerald-400" /> Engagement
              </div>
              <p className="font-mono-num mt-1 text-xl font-bold text-emerald-300">
                {video.engagementRate}%
              </p>
              <p className="font-mono-num text-[11px] text-slate-500">
                {humanNumber(video.likes)} likes • {humanNumber(video.comments)} comments
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-violet-400" /> ML Virality
              </div>
              <p className="font-mono-num mt-1 text-xl font-bold text-violet-300">
                {video.mlPrediction.confidencePct}%
              </p>
              <p className="text-[11px] text-slate-400">
                {video.mlPrediction.label} ({video.mlPrediction.confidenceTier})
              </p>
            </div>
          </div>

          {/* Model Feature Breakdown */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Video Metadata & ML Feature Signals
              </h3>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                Published {formatAge(video.videoAgeDays, video.videoAgeHours)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <div className="rounded-xl bg-slate-950/70 p-3">
                <span className="text-slate-400">Title Length</span>
                <p className="font-mono-num mt-1 text-base font-semibold text-white">
                  {video.titleLen} chars
                </p>
              </div>
              <div className="rounded-xl bg-slate-950/70 p-3">
                <span className="text-slate-400">Word Count</span>
                <p className="font-mono-num mt-1 text-base font-semibold text-white">
                  {video.titleWordCount} words
                </p>
              </div>
              <div className="rounded-xl bg-slate-950/70 p-3">
                <span className="text-slate-400">Tag Count</span>
                <p className="font-mono-num mt-1 text-base font-semibold text-white">
                  {video.tagCount} tags
                </p>
              </div>
              <div className="rounded-xl bg-slate-950/70 p-3">
                <span className="text-slate-400">Composite Score</span>
                <p className="font-mono-num mt-1 text-base font-semibold text-blue-300">
                  {video.trendingScore} / 100
                </p>
              </div>
            </div>
          </div>

          {/* Tags */}
          {video.tags.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs font-medium text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" />
                  <span>Video Tags ({video.tags.length})</span>
                </span>
                {onSelectTag && (
                  <span className="text-[11px] text-slate-500">
                    Click a tag to filter Live Feed
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {video.tags.slice(0, 18).map((tag, idx) => (
                  <button
                    key={`${tag}-${idx}`}
                    type="button"
                    onClick={() => {
                      onSelectTag?.(tag);
                      onClose();
                    }}
                    className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 transition hover:border-blue-400/40 hover:bg-slate-800 hover:text-white"
                  >
                    #{tag}
                  </button>
                ))}
                {video.tags.length > 18 && (
                  <span className="rounded-lg bg-slate-900/50 px-2.5 py-1 text-xs text-slate-500">
                    +{video.tags.length - 18} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* External Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-white/10 pt-4">
            <span className="mr-auto inline-flex items-center gap-1.5 text-xs text-slate-400">
              <MessageSquare className="h-3.5 w-3.5" />
              Duration {video.durationFormatted}
            </span>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(video.youtubeUrl);
                setCopiedLink(true);
                setTimeout(() => setCopiedLink(false), 1600);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 hover:text-white"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Copied URL</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy URL</span>
                </>
              )}
            </button>
            <a
              href={video.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-500"
            >
              <span>Open on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
