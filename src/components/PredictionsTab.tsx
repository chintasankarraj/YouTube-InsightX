"use client";

import React, { useEffect, useMemo, useState } from "react";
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
import { Cpu, ExternalLink, Layers, Search, Sparkles, Wand2 } from "lucide-react";
import type { MLPrediction, ModelMetadata, TrendingVideo } from "@/lib/types";
import { getViralBenchmarks } from "@/lib/analytics";
import { cn } from "@/lib/format";

interface PredictionsTabProps {
  videos: TrendingVideo[];
  modelMetadata: ModelMetadata;
  onSelectVideo: (video: TrendingVideo) => void;
}

interface HistTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: { range: string; high: number; low: number } }>;
}

function ConfidenceTooltip({ active, payload }: HistTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div className="rounded-xl border border-white/15 bg-[#0b111e]/95 p-3 text-xs shadow-xl backdrop-blur-md">
      <p className="font-semibold text-white">Confidence {d.range}</p>
      <p className="font-mono-num mt-1 text-emerald-400">High Growth: {d.high}</p>
      <p className="font-mono-num text-rose-400">Low Growth: {d.low}</p>
    </div>
  );
}

export function PredictionsTab({
  videos,
  modelMetadata,
  onSelectVideo,
}: PredictionsTabProps) {
  const [simTitle, setSimTitle] = useState(
    "Inside the AI Hardware Revolution — Full Benchmark & Deep Dive"
  );
  const [simTags, setSimTags] = useState(16);
  const [simAgeDays, setSimAgeDays] = useState(1);
  const [simLoading, setSimLoading] = useState(false);
  const [simResult, setSimResult] = useState<MLPrediction | null>(null);
  const [tableFilter, setTableFilter] = useState<"all" | "High" | "Low">("all");
  const [tableSearch, setTableSearch] = useState("");

  const benchmarks = useMemo(() => getViralBenchmarks(videos), [videos]);

  const highCount = useMemo(
    () => videos.filter((v) => v.mlPrediction.label === "High").length,
    [videos]
  );
  const lowCount = videos.length - highCount;

  const avgConfidence = useMemo(() => {
    if (!videos.length) return 0;
    const sum = videos.reduce((a, v) => a + v.mlPrediction.confidencePct, 0);
    return Number((sum / videos.length).toFixed(1));
  }, [videos]);

  // Live debounced prediction whenever simulator inputs change (aborts stale requests)
  useEffect(() => {
    if (!simTitle.trim()) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSimLoading(true);
      try {
        const res = await fetch("/api/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            title: simTitle,
            tagCount: simTags,
            videoAgeDays: simAgeDays,
          }),
        });
        const data = (await res.json()) as { prediction?: MLPrediction };
        if (data.prediction) setSimResult(data.prediction);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      } finally {
        if (!controller.signal.aborted) setSimLoading(false);
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [simTitle, simTags, simAgeDays]);

  const confidenceDistribution = useMemo(() => {
    const bins = [
      { range: "0–20%", min: 0, max: 20, high: 0, low: 0, total: 0 },
      { range: "20–40%", min: 20, max: 40, high: 0, low: 0, total: 0 },
      { range: "40–60%", min: 40, max: 60, high: 0, low: 0, total: 0 },
      { range: "60–80%", min: 60, max: 80, high: 0, low: 0, total: 0 },
      { range: "80–100%", min: 80, max: 101, high: 0, low: 0, total: 0 },
    ];
    for (const v of videos) {
      const c = v.mlPrediction.confidencePct;
      const b = bins.find((item) => c >= item.min && c < item.max);
      if (b) {
        b.total += 1;
        if (v.mlPrediction.label === "High") b.high += 1;
        else b.low += 1;
      }
    }
    return bins;
  }, [videos]);

  const sortedByConfidence = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return [...videos]
      .filter((v) => {
        if (tableFilter !== "all" && v.mlPrediction.label !== tableFilter) {
          return false;
        }
        if (!q) return true;
        return (
          v.title.toLowerCase().includes(q) ||
          v.channelTitle.toLowerCase().includes(q)
        );
      })
      .sort(
        (a, b) => b.mlPrediction.confidencePct - a.mlPrediction.confidencePct
      );
  }, [videos, tableFilter, tableSearch]);

  const loadPreset = (preset: "top" | "fastest" | "clean") => {
    if (preset === "top" && videos[0]) {
      setSimTitle(videos[0].title);
      setSimTags(Math.min(40, videos[0].tagCount));
      setSimAgeDays(Math.min(14, videos[0].videoAgeDays));
    } else if (preset === "fastest") {
      const fastest = [...videos].sort(
        (a, b) => b.viewVelocity - a.viewVelocity
      )[0];
      if (fastest) {
        setSimTitle(fastest.title);
        setSimTags(Math.min(40, fastest.tagCount));
        setSimAgeDays(Math.min(14, fastest.videoAgeDays));
      }
    } else {
      setSimTitle("Why 90% of Creators Miss This Algorithm Shift");
      setSimTags(22);
      setSimAgeDays(0);
    }
  };

  return (
    <div className="animate-panel space-y-6">
      {/* Top Row: Distribution + Feature Importance + Live Simulator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 cols: Distribution + Feature Importances */}
        <div className="space-y-6 lg:col-span-7">
          <div className="glass-card rounded-2xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-base font-semibold text-white">
                  <Cpu className="h-4 w-4 text-violet-400" />
                  Random Forest Confidence Distribution
                </h3>
                <p className="text-xs text-slate-400">
                  {modelMetadata.nEstimators} decision trees • strict top-10% viral engagement calibration (compare relative scores)
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono-num font-semibold text-emerald-300">
                  High: {highCount}
                </span>
                <span className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-mono-num font-semibold text-rose-300">
                  Low: {lowCount}
                </span>
                <span className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 font-mono-num text-slate-300">
                  Avg: {avgConfidence}%
                </span>
              </div>
            </div>

            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={confidenceDistribution} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="range" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ConfidenceTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                  <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                    {confidenceDistribution.map((entry, idx) => (
                      <Cell
                        key={entry.range}
                        fill={idx >= 3 ? "#10b981" : idx === 2 ? "#f59e0b" : "#ef4444"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Model Feature Importance Explainability */}
          <div className="rounded-2xl border border-white/10 bg-[#0c1220]/90 p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Layers className="h-4 w-4 text-sky-400" />
                Model Split Feature Weights (200 Trees)
              </h3>
              <span className="text-[11px] text-slate-400">
                Real-time tree explainability
              </span>
            </div>
            <div className="space-y-3">
              {modelMetadata.featureImportances.map((item) => (
                <div key={item.feature}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">
                      {item.label}
                    </span>
                    <span className="font-mono-num text-slate-400">
                      {item.sharePct}% ({item.splits} splits)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-sky-400"
                      style={{ width: `${Math.min(100, item.sharePct * 2.2)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Interactive Live Virality Simulator */}
        <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-950/35 via-[#0c1220] to-[#0c1220] p-5 lg:col-span-5">
          <div className="mb-4">
            <h3 className="flex items-center gap-2 text-base font-semibold text-white">
              <Wand2 className="h-4 w-4 text-violet-400" />
              Live Title & Metadata Simulator
            </h3>
            <p className="text-xs text-slate-400">
              Scores update automatically as you edit title, tags, and upload age
            </p>
          </div>

          {/* Quick Presets */}
          <div className="mb-4 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => loadPreset("top")}
              className="rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-violet-400/40 hover:text-white"
            >
              Load #1 Video
            </button>
            <button
              type="button"
              onClick={() => loadPreset("fastest")}
              className="rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-violet-400/40 hover:text-white"
            >
              Load Fastest Rising
            </button>
            <button
              type="button"
              onClick={() => loadPreset("clean")}
              className="rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-violet-400/40 hover:text-white"
            >
              Viral Hook Sample
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300">
                <span>Proposed Video Title</span>
                <span className="font-mono-num text-slate-400">
                  {simTitle.length} chars •{" "}
                  {simTitle.trim() ? simTitle.trim().split(/\s+/).length : 0} words
                </span>
              </label>
              <textarea
                rows={2}
                value={simTitle}
                onChange={(e) => setSimTitle(e.target.value)}
                placeholder="Enter a YouTube video title..."
                className="w-full resize-none rounded-xl border border-white/10 bg-slate-950/85 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/5 bg-slate-950/60 p-3">
                <label className="mb-1 flex items-center justify-between text-xs text-slate-300">
                  <span>Tag Count</span>
                  <span className="font-mono-num font-semibold text-violet-300">
                    {simTags}
                  </span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={simTags}
                  onChange={(e) => setSimTags(Number(e.target.value))}
                  className="w-full accent-violet-500"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Top 20% avg: {benchmarks.topTags} tags
                </p>
              </div>

              <div className="rounded-xl border border-white/5 bg-slate-950/60 p-3">
                <label className="mb-1 flex items-center justify-between text-xs text-slate-300">
                  <span>Age (days)</span>
                  <span className="font-mono-num font-semibold text-violet-300">
                    {simAgeDays}d
                  </span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={14}
                  value={simAgeDays}
                  onChange={(e) => setSimAgeDays(Number(e.target.value))}
                  className="w-full accent-violet-500"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Chart avg: {Math.round(benchmarks.avgAgeHours / 24)}d
                </p>
              </div>
            </div>

            {/* Live Output Card */}
            <div className="rounded-2xl border border-white/10 bg-slate-950/80 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                  {simLoading ? "Scoring..." : "Live Virality Score"}
                </span>
                {simResult && (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      simResult.label === "High"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-rose-500/15 text-rose-300"
                    )}
                  >
                    {simResult.label} Growth ({simResult.confidenceTier})
                  </span>
                )}
              </div>

              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-mono-num text-3xl font-bold text-white">
                  {simResult ? `${simResult.confidencePct}%` : "--"}
                </span>
                <span className="text-[11px] text-slate-400">
                  Top-20% title target: ~{benchmarks.topTitleLen} chars
                </span>
              </div>

              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    simResult?.label === "High"
                      ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                      : "bg-gradient-to-r from-rose-500 to-amber-500"
                  )}
                  style={{ width: `${simResult?.confidencePct ?? 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Predictions Table */}
      <div className="glass-card w-full min-w-0 overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <h3 className="text-base font-semibold text-white">
            Video-Level ML Virality Predictions
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Filter predictions..."
                className="w-44 rounded-xl border border-white/10 bg-slate-950/80 py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="inline-flex rounded-xl border border-white/10 bg-slate-950/80 p-0.5 text-[11px] font-semibold">
              {(["all", "High", "Low"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setTableFilter(opt)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 transition",
                    tableFilter === opt
                      ? "bg-white text-slate-950"
                      : "text-slate-400 hover:text-white"
                  )}
                >
                  {opt === "all" ? "All" : `${opt} Only`}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Video</th>
                <th className="px-4 py-3 text-center">Title Chars / Words</th>
                <th className="px-4 py-3 text-center">Tags</th>
                <th className="px-4 py-3">Prediction</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3 text-right">Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sortedByConfidence.map((v) => (
                <tr key={v.videoId} className="transition hover:bg-white/[0.03]">
                  <td className="max-w-md px-4 py-3">
                    <button
                      type="button"
                      onClick={() => onSelectVideo(v)}
                      className="line-clamp-1 text-left font-medium text-white hover:text-blue-400"
                    >
                      {v.title}
                    </button>
                    <p className="text-xs text-slate-400">{v.channelTitle}</p>
                  </td>
                  <td className="font-mono-num px-4 py-3 text-center text-xs text-slate-300">
                    {v.titleLen} / {v.titleWordCount}
                  </td>
                  <td className="font-mono-num px-4 py-3 text-center text-xs text-slate-300">
                    {v.tagCount}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        v.mlPrediction.label === "High"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      )}
                    >
                      {v.mlPrediction.label} Growth
                    </span>
                  </td>
                  <td className="min-w-[160px] px-4 py-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-num font-semibold text-white">
                        {v.mlPrediction.confidencePct}%
                      </span>
                      <span className="text-slate-400">
                        {v.mlPrediction.confidenceTier}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          v.mlPrediction.label === "High"
                            ? "bg-emerald-500"
                            : "bg-rose-500"
                        )}
                        style={{ width: `${v.mlPrediction.confidencePct}%` }}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <a
                      href={v.youtubeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex rounded-lg border border-white/10 bg-slate-900 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
