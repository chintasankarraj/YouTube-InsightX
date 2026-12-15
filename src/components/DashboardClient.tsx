"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AlertTriangle,
  ArrowUp,
  ArrowUpDown,
  Bookmark,
  CheckCircle2,
  LayoutGrid,
  List,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type {
  AIReport,
  ModelMetadata,
  RegionCode,
  TrendingResponse,
  TrendingVideo,
} from "@/lib/types";
import { cn } from "@/lib/format";
import {
  REGION_COOKIE_NAME,
  TZ_REGION_COOKIE_NAME,
  getRegionFromTimezone,
  type RegionSource,
} from "@/lib/region-detect";
import { useBookmarks } from "@/lib/useBookmarks";
import { Sidebar, type NavTabId } from "./Sidebar";
import { TopBar } from "./TopBar";
import { KpiStrip } from "./KpiStrip";
import { OverviewTab } from "./OverviewTab";
import { VideoCard } from "./VideoCard";
import { VideoTable } from "./VideoTable";
import { VideoModal } from "./VideoModal";
import { RegionCompareModal } from "./RegionCompareModal";
import { AnalyticsTab } from "./AnalyticsTab";
import { GrowthTab } from "./GrowthTab";
import { PredictionsTab } from "./PredictionsTab";
import { InsightsTab } from "./InsightsTab";

type SortOption =
  | "rank"
  | "velocity"
  | "views"
  | "engagement"
  | "ml"
  | "newest";
type ViewMode = "grid" | "table";

const PAGE_META: Record<NavTabId, { title: string; subtitle: string }> = {
  overview: {
    title: "Intelligence Overview",
    subtitle: "Market summary, charts & AI pulse",
  },
  insights: {
    title: "AI Strategy Report",
    subtitle: "Executive insights, Viral DNA & topic clusters",
  },
  analytics: {
    title: "Deep Analytics",
    subtitle: "Velocity, timing, categories & top channels",
  },
  growth: {
    title: "Growth Leaderboard",
    subtitle: "Fastest-accelerating videos by daily velocity",
  },
  predictions: {
    title: "ML Virality Lab",
    subtitle: "Random Forest weights & live title simulator",
  },
  videos: {
    title: "Trending Videos Explorer",
    subtitle: "Search, filter, bookmark & inspect videos",
  },
};

const emptySubscribe = () => () => {};

function getBrowserTzSnapshot(): RegionCode | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return getRegionFromTimezone(tz);
  } catch {
    return null;
  }
}

function getBrowserTzServerSnapshot(): RegionCode | null {
  return null;
}

interface DashboardClientProps {
  initialData: TrendingResponse | null;
  initialReport: AIReport | null;
  modelMetadata: ModelMetadata;
  initialTab?: NavTabId;
  initialMaxResults?: number;
  initialRegionSource?: RegionSource;
  initialAutoSource?: "geo" | "timezone" | "locale" | "default";
  detectedRegion?: RegionCode;
  initialError?: string | null;
}

function normalizeSampleSize(val: number): number {
  const allowed = [15, 25, 35, 50];
  return allowed.includes(val) ? val : 50;
}

export function DashboardClient({
  initialData,
  initialReport,
  modelMetadata,
  initialTab = "overview",
  initialMaxResults = 50,
  initialRegionSource = "default",
  initialAutoSource = "default",
  detectedRegion = "IN",
  initialError,
}: DashboardClientProps) {
  const [data, setData] = useState<TrendingResponse | null>(initialData);
  const [report, setReport] = useState<AIReport | null>(initialReport);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const clientTzRegion = useSyncExternalStore(
    emptySubscribe,
    getBrowserTzSnapshot,
    getBrowserTzServerSnapshot
  );

  // Edge geo headers win on Vercel; on localhost, browser timezone overrides locale fallback
  const effectiveAutoRegion: RegionCode =
    initialAutoSource === "geo"
      ? detectedRegion
      : clientTzRegion ?? detectedRegion;
  const effectiveAutoSource: "geo" | "timezone" | "locale" | "default" =
    initialAutoSource === "geo"
      ? "geo"
      : clientTzRegion
      ? "timezone"
      : initialAutoSource;

  const [region, setRegion] = useState<RegionCode>(
    initialData?.summary.region ?? detectedRegion
  );
  const [regionSource, setRegionSource] =
    useState<RegionSource>(initialRegionSource);
  const [maxResults, setMaxResults] = useState<number>(
    normalizeSampleSize(initialMaxResults)
  );
  const [loading, setLoading] = useState(false);
  const [insightsLoading, setInsightsLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<NavTabId>(initialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("rank");
  const [selectedVideo, setSelectedVideo] = useState<TrendingVideo | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const { savedIds, toggleBookmark } = useBookmarks();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const trendingAbortRef = useRef<AbortController | null>(null);
  const tzSyncedRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const handleToggleSave = useCallback(
    (videoId: string) => {
      const wasSaved = savedIds.includes(videoId);
      toggleBookmark(videoId);
      showToast(wasSaved ? "Removed from Watchlist" : "Saved to Watchlist");
    },
    [savedIds, toggleBookmark, showToast]
  );

  // Sync URL query params cleanly
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("region", region);
    url.searchParams.set("tab", activeTab);
    window.history.replaceState({}, "", url.toString());
  }, [region, activeTab]);

  // Scroll-to-top button visibility & "/" shortcut on videos view
  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 520);
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        setActiveTab("videos");
        setTimeout(() => searchInputRef.current?.focus(), 40);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const fetchInsights = useCallback(
    async (payload: TrendingResponse, force = false) => {
      setInsightsLoading(true);
      try {
        const res = await fetch("/api/insights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            summary: payload.summary,
            videos: payload.videos,
            force,
          }),
        });
        if (res.ok) {
          const nextReport = (await res.json()) as AIReport;
          setReport(nextReport);
        }
      } finally {
        setInsightsLoading(false);
      }
    },
    []
  );

  const loadTrending = useCallback(
    async (nextRegion: RegionCode, nextMax: number, fresh = false) => {
      trendingAbortRef.current?.abort();
      const controller = new AbortController();
      trendingAbortRef.current = controller;

      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/trending?region=${nextRegion}&maxResults=${nextMax}${
            fresh ? "&fresh=1" : ""
          }`,
          { signal: controller.signal }
        );
        const json = (await res.json()) as TrendingResponse & { error?: string };
        if (!res.ok || json.error) {
          throw new Error(json.error ?? "Failed to fetch trending videos.");
        }
        setData(json);
        setSelectedCategory("All");
        if (fresh) {
          showToast(`Synced live ${json.summary.regionName} chart`);
        }
        void fetchInsights(json);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        const raw =
          err instanceof Error ? err.message : "Unable to load YouTube data.";
        const friendly =
          raw === "Failed to fetch" || raw === "fetch failed"
            ? "Could not reach the app API server. Verify the server is running and try again."
            : raw;
        setError(friendly);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [fetchInsights, showToast]
  );

  // Persist browser timezone hint for SSR and correct localhost locale fallback
  useEffect(() => {
    if (!clientTzRegion || typeof document === "undefined") return;
    document.cookie = `${TZ_REGION_COOKIE_NAME}=${clientTzRegion}; Path=/; Max-Age=2592000; SameSite=Lax`;

    if (
      !tzSyncedRef.current &&
      (initialRegionSource === "locale" || initialRegionSource === "default") &&
      clientTzRegion !== region
    ) {
      tzSyncedRef.current = true;
      const timer = setTimeout(() => {
        setRegion(clientTzRegion);
        setRegionSource("timezone");
        void loadTrending(clientTzRegion, maxResults, false);
      }, 0);
      return () => clearTimeout(timer);
    }
    tzSyncedRef.current = true;
  }, [clientTzRegion, initialRegionSource, region, maxResults, loadTrending]);

  const handleRegionChange = (nextRegion: RegionCode) => {
    setRegion(nextRegion);
    setRegionSource("saved");
    if (typeof document !== "undefined") {
      document.cookie = `${REGION_COOKIE_NAME}=${nextRegion}; Path=/; Max-Age=2592000; SameSite=Lax`;
    }
    void loadTrending(nextRegion, maxResults, false);
  };

  const handleResetAutoRegion = () => {
    if (typeof document !== "undefined") {
      document.cookie = `${REGION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
    setRegion(effectiveAutoRegion);
    setRegionSource(effectiveAutoSource);
    showToast(`Reset to auto-detected market (${effectiveAutoRegion})`);
    if (region !== effectiveAutoRegion) {
      void loadTrending(effectiveAutoRegion, maxResults, false);
    }
  };

  const handleMaxResultsChange = (nextMax: number) => {
    setMaxResults(nextMax);
    void loadTrending(region, nextMax, false);
  };

  const handleRefresh = () => {
    void loadTrending(region, maxResults, true);
  };

  const handleSelectTab = (tab: NavTabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const categories = useMemo(() => {
    if (!data) return [];
    return [
      { name: "All", count: data.videos.length },
      ...data.summary.categoryBreakdown.map((c) => ({
        name: c.category,
        count: c.count,
      })),
    ];
  }, [data]);

  const savedInChartCount = useMemo(() => {
    if (!data) return 0;
    return data.videos.filter((v) => savedIds.includes(v.videoId)).length;
  }, [data, savedIds]);

  const filteredVideos = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();

    const filtered = data.videos.filter((v) => {
      if (savedOnly && !savedIds.includes(v.videoId)) return false;
      const matchesCat =
        selectedCategory === "All" || v.categoryName === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.channelTitle.toLowerCase().includes(q) ||
        v.categoryName.toLowerCase().includes(q) ||
        v.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "velocity":
        sorted.sort((a, b) => b.viewVelocity - a.viewVelocity);
        break;
      case "views":
        sorted.sort((a, b) => b.views - a.views);
        break;
      case "engagement":
        sorted.sort((a, b) => b.engagementRate - a.engagementRate);
        break;
      case "ml":
        sorted.sort(
          (a, b) => b.mlPrediction.confidencePct - a.mlPrediction.confidencePct
        );
        break;
      case "newest":
        sorted.sort((a, b) => a.videoAgeHours - b.videoAgeHours);
        break;
      case "rank":
      default:
        sorted.sort((a, b) => a.rank - b.rank);
        break;
    }
    return sorted;
  }, [data, searchQuery, selectedCategory, sortBy, savedOnly, savedIds]);

  const handleExportCsv = () => {
    if (!filteredVideos.length || !data) return;
    const headers = [
      "Rank",
      "VideoID",
      "Title",
      "Channel",
      "Category",
      "Views",
      "Likes",
      "Comments",
      "EngagementRatePct",
      "AgeDays",
      "ViewVelocityPerDay",
      "TrendingScore",
      "ML_Prediction",
      "ML_ConfidencePct",
      "URL",
    ];
    const escapeCsv = (val: string | number) => {
      const s = String(val);
      // Guard against spreadsheet formula injection (=, +, -, @, tab, CR)
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    };

    const rows = filteredVideos.map((v) => [
      v.rank,
      v.videoId,
      v.title,
      v.channelTitle,
      v.categoryName,
      v.views,
      v.likes,
      v.comments,
      v.engagementRate,
      v.videoAgeDays,
      Math.round(v.viewVelocity),
      v.trendingScore,
      v.mlPrediction.label,
      v.mlPrediction.confidencePct,
      v.youtubeUrl,
    ]);

    const csv = [
      headers.join(","),
      ...rows.map((r) => r.map(escapeCsv).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `youtube-insightx-${data.summary.region.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredVideos.length} videos to CSV`);
  };

  const pageMeta = PAGE_META[activeTab];

  return (
    <div className="flex min-h-screen bg-[#060911]">
      <Sidebar
        activeTab={activeTab}
        summary={data?.summary}
        regionSource={regionSource}
        detectedRegion={effectiveAutoRegion}
        totalVideos={data?.videos.length ?? 0}
        nEstimators={modelMetadata.nEstimators}
        mobileOpen={mobileMenuOpen}
        onSelectTab={handleSelectTab}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenCompare={() => setCompareOpen(true)}
        onResetAutoRegion={handleResetAutoRegion}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <TopBar
          pageTitle={pageMeta.title}
          pageSubtitle={pageMeta.subtitle}
          region={region}
          maxResults={maxResults}
          loading={loading}
          fetchedAt={data?.summary.fetchedAt}
          cached={data?.cached}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onRegionChange={handleRegionChange}
          onMaxResultsChange={handleMaxResultsChange}
          onRefresh={handleRefresh}
          onExportCsv={handleExportCsv}
          canExport={Boolean(filteredVideos.length)}
        />

        <main className="relative mx-auto w-full min-w-0 max-w-[1320px] flex-1 space-y-6 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8">
          {/* Top loading bar when switching region / refreshing */}
          {loading && data && (
            <div className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-slate-900">
              <div className="h-full w-1/3 animate-pulse bg-gradient-to-r from-blue-500 via-cyan-400 to-rose-500" />
            </div>
          )}
          {/* Error Banner */}
          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/35 bg-rose-950/35 p-4 text-sm text-rose-200">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                <div>
                  <p className="font-semibold text-white">
                    Could not fetch YouTube Trending data
                  </p>
                  <p className="mt-1 text-xs text-rose-200/80">{error}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="rounded-xl border border-rose-400/35 bg-rose-500/20 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500/35 disabled:opacity-50"
              >
                {loading ? "Retrying..." : "Retry Sync"}
              </button>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading && !data && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60"
                />
              ))}
            </div>
          )}

          {data && (
            <>
              {/* OVERVIEW HUB (Default Landing Screen — Insights First) */}
              {activeTab === "overview" && (
                <div className="space-y-6">
                  <KpiStrip summary={data.summary} videos={data.videos} />
                  <OverviewTab
                    summary={data.summary}
                    videos={data.videos}
                    report={report}
                    insightsLoading={insightsLoading}
                    modelMetadata={modelMetadata}
                    onNavigate={handleSelectTab}
                    onSelectVideo={setSelectedVideo}
                    onFilterKeyword={(kw) => {
                      setSearchQuery(kw);
                      handleSelectTab("videos");
                    }}
                  />
                </div>
              )}

              {activeTab === "insights" && (
                <InsightsTab
                  summary={data.summary}
                  videos={data.videos}
                  report={report}
                  loading={insightsLoading}
                  onRegenerate={() => void fetchInsights(data, true)}
                  onFilterKeyword={(kw) => {
                    setSearchQuery(kw);
                    handleSelectTab("videos");
                  }}
                />
              )}

              {activeTab === "analytics" && (
                <AnalyticsTab
                  videos={data.videos}
                  categoryBreakdown={data.summary.categoryBreakdown}
                  onSelectVideo={setSelectedVideo}
                  onFilterCategory={(cat) => {
                    setSelectedCategory(cat);
                    handleSelectTab("videos");
                  }}
                />
              )}

              {activeTab === "growth" && (
                <GrowthTab
                  videos={data.videos}
                  onSelectVideo={setSelectedVideo}
                />
              )}

              {activeTab === "predictions" && (
                <PredictionsTab
                  videos={data.videos}
                  modelMetadata={modelMetadata}
                  onSelectVideo={setSelectedVideo}
                />
              )}

              {/* FULL TRENDING VIDEOS EXPLORER */}
              {activeTab === "videos" && (
                <section className="animate-panel space-y-5">
                  {/* Dedicated Video Explorer Filter Bar */}
                  <div className="glass-card space-y-3 rounded-2xl p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="relative flex-1 sm:max-w-sm">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                        <input
                          ref={searchInputRef}
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search title, channel, or tag..."
                          className="w-full rounded-xl border border-white/10 bg-slate-950/85 py-2 pl-9 pr-8 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                        />
                        {!searchQuery && (
                          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-white/10 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                            /
                          </kbd>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-xl border border-white/10 bg-slate-950/85 p-0.5">
                          <button
                            type="button"
                            onClick={() => setViewMode("grid")}
                            className={cn(
                              "rounded-lg p-1.5 transition",
                              viewMode === "grid"
                                ? "bg-white/15 text-white"
                                : "text-slate-400 hover:text-white"
                            )}
                            title="Card Grid View"
                            aria-label="Card Grid View"
                          >
                            <LayoutGrid className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setViewMode("table")}
                            className={cn(
                              "rounded-lg p-1.5 transition",
                              viewMode === "table"
                                ? "bg-white/15 text-white"
                                : "text-slate-400 hover:text-white"
                            )}
                            title="Compact Table View"
                            aria-label="Compact Table View"
                          >
                            <List className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/85 px-3 py-1.5 text-xs">
                          <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                          <select
                            aria-label="Sort videos"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as SortOption)}
                            className="bg-transparent font-medium text-slate-200 focus:outline-none"
                          >
                            <option value="rank" className="bg-slate-900">
                              Trending Rank
                            </option>
                            <option value="velocity" className="bg-slate-900">
                              Highest Velocity
                            </option>
                            <option value="views" className="bg-slate-900">
                              Most Views
                            </option>
                            <option value="engagement" className="bg-slate-900">
                              Highest Engagement
                            </option>
                            <option value="ml" className="bg-slate-900">
                              ML Virality Score
                            </option>
                            <option value="newest" className="bg-slate-900">
                              Newest First
                            </option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Watchlist + Category Filter Pills */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      <button
                        type="button"
                        onClick={() => setSavedOnly((prev) => !prev)}
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition",
                          savedOnly
                            ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                            : "border-white/10 bg-slate-900/60 text-slate-300 hover:border-amber-400/30 hover:text-amber-200"
                        )}
                      >
                        <Bookmark
                          className={cn("h-3 w-3", savedOnly && "fill-current")}
                        />
                        <span>Watchlist</span>
                        <span className="font-mono-num text-[10px] opacity-80">
                          {savedInChartCount}
                        </span>
                      </button>

                      <span className="h-4 w-px shrink-0 bg-white/10" />

                      {categories.map((cat) => {
                        const active = selectedCategory === cat.name;
                        return (
                          <button
                            key={cat.name}
                            type="button"
                            onClick={() => setSelectedCategory(cat.name)}
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition",
                              active
                                ? "border-blue-500/50 bg-blue-500/20 text-blue-200"
                                : "border-white/10 bg-slate-900/60 text-slate-400 hover:border-white/20 hover:text-slate-200"
                            )}
                          >
                            <span>{cat.name}</span>
                            <span className="font-mono-num text-[10px] opacity-75">
                              {cat.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Result count & Reset */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>
                        Showing{" "}
                        <strong className="font-mono-num text-white">
                          {filteredVideos.length}
                        </strong>{" "}
                        of {data.videos.length} trending videos in{" "}
                        <strong className="text-slate-200">
                          {data.summary.regionFlag} {data.summary.regionName}
                        </strong>
                      </span>

                      {(searchQuery || selectedCategory !== "All" || savedOnly) && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            setSelectedCategory("All");
                            setSavedOnly(false);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-medium text-blue-200 hover:bg-blue-500/25"
                        >
                          <span>Reset filters</span>
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    <span className="hidden items-center gap-1 sm:inline-flex">
                      <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                      Click any video to watch & inspect ML features
                    </span>
                  </div>

                  {filteredVideos.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-[#0c1220]/70 p-12 text-center">
                      <p className="text-sm font-medium text-slate-300">
                        {savedOnly
                          ? "No saved videos in your Watchlist for this view yet."
                          : "No videos match your current filter."}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setSelectedCategory("All");
                          setSavedOnly(false);
                        }}
                        className="mt-3 rounded-xl border border-white/15 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Clear filters
                      </button>
                    </div>
                  ) : viewMode === "grid" ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                      {filteredVideos.map((video) => (
                        <VideoCard
                          key={video.videoId}
                          video={video}
                          saved={savedIds.includes(video.videoId)}
                          onToggleSave={handleToggleSave}
                          onSelect={setSelectedVideo}
                        />
                      ))}
                    </div>
                  ) : (
                    <VideoTable
                      videos={filteredVideos}
                      savedIds={savedIds}
                      onToggleSave={handleToggleSave}
                      onSelectVideo={setSelectedVideo}
                    />
                  )}
                </section>
              )}
            </>
          )}
        </main>

        <footer className="mt-10 border-t border-white/10 bg-[#060911]/80 py-5 text-center text-xs text-slate-500">
          <p className="font-medium text-slate-300">
            YouTube InsightX v2.0 • Real-Time Analytics, Random Forest Virality & AI Strategy
          </p>
          <p className="mt-1">
            Built with Next.js, Tailwind CSS, Recharts, YouTube Data API v3 & Vercel-native ML Inference
          </p>
        </footer>
      </div>

      <VideoModal
        video={selectedVideo}
        summary={data?.summary}
        saved={selectedVideo ? savedIds.includes(selectedVideo.videoId) : false}
        onToggleSave={handleToggleSave}
        onSelectTag={(tag) => {
          setSearchQuery(tag);
          handleSelectTab("videos");
        }}
        onClose={() => setSelectedVideo(null)}
      />

      {data && (
        <RegionCompareModal
          open={compareOpen}
          primaryData={data}
          onSwitchRegion={handleRegionChange}
          onClose={() => setCompareOpen(false)}
        />
      )}

      {/* Back to top */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b111e]/90 px-3.5 py-2 text-xs font-semibold text-slate-200 shadow-2xl backdrop-blur-md transition hover:border-white/30 hover:bg-slate-900 hover:text-white"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-3.5 w-3.5" />
          <span>Top</span>
        </button>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-emerald-500/30 bg-[#0b111e]/95 px-4 py-2.5 text-xs font-semibold text-emerald-300 shadow-2xl backdrop-blur-md">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
