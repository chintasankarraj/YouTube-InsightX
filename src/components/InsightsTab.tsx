"use client";

import React, { useMemo, useState } from "react";
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Hash,
  Lightbulb,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import type { AIReport, TrendingSummary, TrendingVideo } from "@/lib/types";
import {
  extractTrendingKeywords,
  getViralBenchmarks,
} from "@/lib/analytics";
import { cn, humanNumber } from "@/lib/format";

interface InsightsTabProps {
  summary: TrendingSummary;
  videos: TrendingVideo[];
  report: AIReport | null;
  loading: boolean;
  onRegenerate: () => void;
  onFilterKeyword?: (keyword: string) => void;
}

export function InsightsTab({
  summary,
  videos,
  report,
  loading,
  onRegenerate,
  onFilterKeyword,
}: InsightsTabProps) {
  const [copied, setCopied] = useState(false);

  const keywords = useMemo(
    () => extractTrendingKeywords(videos, 16),
    [videos]
  );
  const benchmarks = useMemo(() => getViralBenchmarks(videos), [videos]);

  const handleCopyMarkdown = () => {
    if (!report) return;
    const md = [
      `# ${report.headline}`,
      `Region: ${summary.regionName} (${summary.region}) | Trend Score: ${summary.trendScore}/100`,
      "",
      report.executiveSummary,
      "",
      `Viral Pattern: ${report.viralPattern}`,
      "",
      "## Key Findings",
      ...report.keyFindings.map((f) => `- ${f}`),
      "",
      "## Recommendations",
      ...report.recommendations.map(
        (r) => `- **${r.title}** (${r.impact} Impact): ${r.detail}`
      ),
    ].join("\n");

    void navigator.clipboard?.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="animate-panel space-y-6">
      {/* Header Banner */}
      <div className="glass-card relative overflow-hidden rounded-2xl border-blue-500/25 bg-gradient-to-br from-blue-950/40 via-[#0c1220] to-indigo-950/30 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
                <Bot className="h-3.5 w-3.5" />
                {report?.source === "gemini"
                  ? "Gemini AI Executive Intelligence"
                  : "Live Analytical Intelligence Engine"}
              </span>
              <span className="text-xs text-slate-400">
                {summary.regionFlag} {summary.regionName} • {summary.totalVideos} Videos
              </span>
            </div>

            <h2 className="mt-3 text-xl font-bold tracking-tight text-white sm:text-2xl">
              {loading
                ? "Synthesizing live trending signals..."
                : report?.headline ?? "Executive Trend Report"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {loading
                ? "Analyzing category velocity, engagement ratios, and Random Forest predictions."
                : report?.executiveSummary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {report && (
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Copied Brief</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Brief</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onRegenerate}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-400/30 bg-blue-600/20 px-4 py-2 text-xs font-semibold text-blue-200 transition hover:bg-blue-600/30 disabled:opacity-50"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
              <span>{loading ? "Generating..." : "Regenerate Report"}</span>
            </button>
          </div>
        </div>

        {/* Trend Momentum Progress */}
        <div className="mt-6 rounded-xl border border-white/10 bg-slate-950/60 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">
              Regional Trend Momentum Index
            </span>
            <span className="font-mono-num font-bold text-blue-300">
              {summary.trendScore} / 100
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${summary.trendScore}%` }}
            />
          </div>
          {report?.viralPattern && (
            <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-400">
              <TrendingUp className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>{report.viralPattern}</span>
            </p>
          )}
        </div>
      </div>

      {/* Viral DNA Benchmarks + Trending Keywords */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-[#0c1220]/90 p-5 lg:col-span-5">
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
            <Target className="h-4 w-4 text-rose-400" />
            Viral DNA Benchmarks (Top 20% vs Avg)
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/5 bg-slate-950/65 p-3.5">
              <p className="text-[11px] text-slate-400">Title Length</p>
              <p className="font-mono-num mt-1 text-lg font-bold text-white">
                {benchmarks.topTitleLen} chars
              </p>
              <p className="text-[11px] text-slate-500">
                Chart avg: {benchmarks.avgTitleLen} chars
              </p>
            </div>
            <div className="rounded-xl border border-white/5 bg-slate-950/65 p-3.5">
              <p className="text-[11px] text-slate-400">Tag Density</p>
              <p className="font-mono-num mt-1 text-lg font-bold text-white">
                {benchmarks.topTags} tags
              </p>
              <p className="text-[11px] text-slate-500">
                Chart avg: {benchmarks.avgTags} tags
              </p>
            </div>
            <div className="rounded-xl border border-white/5 bg-slate-950/65 p-3.5">
              <p className="text-[11px] text-slate-400">Engagement Rate</p>
              <p className="font-mono-num mt-1 text-lg font-bold text-emerald-400">
                {benchmarks.topEngagement}%
              </p>
              <p className="text-[11px] text-slate-500">
                Chart avg: {benchmarks.avgEngagement}%
              </p>
            </div>
            <div className="rounded-xl border border-white/5 bg-slate-950/65 p-3.5">
              <p className="text-[11px] text-slate-400">Upload Window</p>
              <p className="font-mono-num mt-1 text-lg font-bold text-amber-300">
                {benchmarks.topAgeHours}h
              </p>
              <p className="text-[11px] text-slate-500">
                Chart avg: {benchmarks.avgAgeHours}h
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0c1220]/90 p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-semibold text-white">
              <Hash className="h-4 w-4 text-cyan-400" />
              Trending Topic & Keyword Pulse
            </h3>
            <span className="text-[11px] text-slate-400">
              Click a topic to filter Live Feed
            </span>
          </div>

          {keywords.length === 0 ? (
            <p className="text-xs text-slate-500">
              Not enough recurring keywords across this slice.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {keywords.map((kw) => (
                <button
                  key={kw.keyword}
                  type="button"
                  onClick={() => onFilterKeyword?.(kw.keyword)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-1.5 text-xs transition hover:border-cyan-400/40 hover:bg-slate-900"
                >
                  <span className="font-medium text-slate-200">
                    #{kw.keyword}
                  </span>
                  <span className="font-mono-num text-[10px] text-cyan-300">
                    {kw.count}×
                  </span>
                  <span className="font-mono-num text-[10px] text-slate-500">
                    {humanNumber(kw.avgVelocity)}/d
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Findings & Recommendations */}
      {report && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Key Findings */}
          <div className="rounded-2xl border border-white/10 bg-[#0c1220]/90 p-5">
            <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <Sparkles className="h-4 w-4 text-sky-400" />
              Key Market Findings
            </h3>
            <ul className="space-y-3">
              {report.keyFindings.map((finding, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-white/5 bg-slate-950/60 p-3.5 text-sm text-slate-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{finding}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Creator Recommendations */}
          <div className="rounded-2xl border border-white/10 bg-[#0c1220]/90 p-5">
            <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              Actionable Creator Strategy
            </h3>
            <div className="space-y-3">
              {report.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/5 bg-slate-950/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-white">
                      {rec.title}
                    </h4>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                        rec.impact === "High"
                          ? "bg-rose-500/15 text-rose-300"
                          : "bg-amber-500/15 text-amber-300"
                      )}
                    >
                      {rec.impact} Impact
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {rec.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
