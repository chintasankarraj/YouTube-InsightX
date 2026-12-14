"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeftRight, ExternalLink, Loader2, X } from "lucide-react";
import { REGIONS, type RegionCode, type TrendingResponse } from "@/lib/types";
import { humanNumber } from "@/lib/format";

interface RegionCompareModalProps {
  open: boolean;
  primaryData: TrendingResponse;
  onSwitchRegion?: (region: RegionCode) => void;
  onClose: () => void;
}

export function RegionCompareModal({
  open,
  primaryData,
  onSwitchRegion,
  onClose,
}: RegionCompareModalProps) {
  const defaultTarget: RegionCode =
    primaryData.summary.region === "US" ? "IN" : "US";
  const [targetRegion, setTargetRegion] = useState<RegionCode>(defaultTarget);
  const [compareData, setCompareData] = useState<TrendingResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const effectiveTargetRegion: RegionCode =
    targetRegion === primaryData.summary.region
      ? primaryData.summary.region === "US"
        ? "IN"
        : "US"
      : targetRegion;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    async function fetchTarget() {
      setLoading(true);
      setErr(null);
      try {
        const limit = Math.max(10, primaryData.summary.totalVideos);
        const res = await fetch(
          `/api/trending?region=${effectiveTargetRegion}&maxResults=${limit}`,
          { signal: controller.signal }
        );
        const json = (await res.json()) as TrendingResponse & { error?: string };
        if (!res.ok || json.error) {
          throw new Error(json.error ?? "Failed to load region data.");
        }
        setCompareData(json);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setErr(e instanceof Error ? e.message : "Comparison failed.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void fetchTarget();
    return () => {
      controller.abort();
    };
  }, [open, effectiveTargetRegion, primaryData.summary.totalVideos]);

  if (!open) return null;

  const left = primaryData.summary;
  const right = compareData?.summary;
  const leftTop = primaryData.videos[0];
  const rightTop = compareData?.videos[0];

  const rows = right
    ? [
        {
          label: "Total Chart Reach",
          a: humanNumber(left.totalViews),
          b: humanNumber(right.totalViews),
          aWins: left.totalViews >= right.totalViews,
        },
        {
          label: "Avg View Velocity",
          a: `${humanNumber(left.avgVelocity)}/d`,
          b: `${humanNumber(right.avgVelocity)}/d`,
          aWins: left.avgVelocity >= right.avgVelocity,
        },
        {
          label: "Peak Video Views",
          a: humanNumber(left.maxViews),
          b: humanNumber(right.maxViews),
          aWins: left.maxViews >= right.maxViews,
        },
        {
          label: "Avg Engagement Rate",
          a: `${left.avgEngagementRate}%`,
          b: `${right.avgEngagementRate}%`,
          aWins: left.avgEngagementRate >= right.avgEngagementRate,
        },
        {
          label: "Trend Score",
          a: `${left.trendScore}/100`,
          b: `${right.trendScore}/100`,
          aWins: left.trendScore >= right.trendScore,
        },
        {
          label: "Dominant Category",
          a: left.dominantCategory,
          b: right.dominantCategory,
          neutral: true,
        },
      ]
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0b111e] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <ArrowLeftRight className="h-4 w-4 text-blue-400" />
              Cross-Market Trend Comparison
            </h2>
            <p className="text-xs text-slate-400">
              Benchmark {left.regionName} against another live YouTube trending market
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-slate-900 p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close comparison"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Region Header Bar */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-blue-300">
              Primary Market
            </p>
            <p className="mt-1 text-base font-bold text-white">
              {left.regionFlag} {left.regionName}
            </p>
          </div>

          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-rose-300">
              Compare With
            </p>
            <select
              aria-label="Comparison market"
              value={effectiveTargetRegion}
              onChange={(e) => setTargetRegion(e.target.value as RegionCode)}
              className="mt-1 w-full bg-transparent text-base font-bold text-white focus:outline-none"
            >
              {REGIONS.filter((r) => r.code !== left.region).map((r) => (
                <option key={r.code} value={r.code} className="bg-slate-900">
                  {r.flag} {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
            <span>Fetching live market data...</span>
          </div>
        )}

        {err && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-950/30 p-4 text-xs text-rose-200">
            {err}
          </div>
        )}

        {!loading && right && (
          <div className="mt-5 space-y-5">
            <div className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-3 items-center px-4 py-3 text-sm"
                >
                  <span className="text-xs font-medium text-slate-400">
                    {row.label}
                  </span>
                  <span
                    className={`font-mono-num text-center font-bold ${
                      row.neutral
                        ? "text-white"
                        : row.aWins
                        ? "text-emerald-400"
                        : "text-slate-300"
                    }`}
                  >
                    {row.a}
                  </span>
                  <span
                    className={`font-mono-num text-center font-bold ${
                      row.neutral
                        ? "text-white"
                        : !row.aWins
                        ? "text-emerald-400"
                        : "text-slate-300"
                    }`}
                  >
                    {row.b}
                  </span>
                </div>
              ))}
            </div>

            {/* #1 Video Comparison */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {leftTop && (
                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                    #1 in {left.regionName}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-sm font-semibold text-white">
                    {leftTop.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {leftTop.channelTitle} • {humanNumber(leftTop.views)} views
                  </p>
                  <a
                    href={leftTop.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                  >
                    Watch <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              {rightTop && (
                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                    #1 in {right.regionName}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-sm font-semibold text-white">
                    {rightTop.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {rightTop.channelTitle} • {humanNumber(rightTop.views)} views
                  </p>
                  <a
                    href={rightTop.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-rose-400 hover:text-rose-300"
                  >
                    Watch <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>

            {onSwitchRegion && (
              <div className="flex justify-end border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    onSwitchRegion(right.region);
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-slate-200"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span>Switch Dashboard to {right.regionName}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
