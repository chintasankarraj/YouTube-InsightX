import https from "node:https";
import {
  CATEGORY_MAP,
  REGIONS,
  type CategoryStat,
  type GrowthTier,
  type RegionCode,
  type TrendingResponse,
  type TrendingVideo,
} from "@/lib/types";
import { predictGrowth } from "@/lib/ml/predict";

interface YouTubeApiItem {
  id: string;
  snippet: {
    title: string;
    channelTitle: string;
    channelId: string;
    publishedAt: string;
    categoryId: string;
    tags?: string[];
    thumbnails?: {
      maxres?: { url: string };
      high?: { url: string };
      medium?: { url: string };
    };
  };
  statistics?: {
    viewCount?: string;
    likeCount?: string;
    commentCount?: string;
  };
  contentDetails?: {
    duration?: string;
  };
}

interface YouTubeApiResponse {
  items?: YouTubeApiItem[];
  error?: {
    code?: number;
    message?: string;
  };
}

function parseIsoDuration(iso?: string): { seconds: number; formatted: string } {
  if (!iso) return { seconds: 0, formatted: "0:00" };
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return { seconds: 0, formatted: "0:00" };

  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;

  const pad = (n: number) => String(n).padStart(2, "0");
  const formatted =
    hours > 0
      ? `${hours}:${pad(minutes)}:${pad(seconds)}`
      : `${minutes}:${pad(seconds)}`;

  return { seconds: totalSeconds, formatted };
}

function computePctRanks(values: number[]): number[] {
  const n = values.length;
  if (n === 0) return [];
  if (n === 1) return [1];

  const indexed = values
    .map((v, i) => ({ v, i }))
    .sort((a, b) => a.v - b.v);

  const ranks = new Array<number>(n);
  let i = 0;
  while (i < n) {
    let j = i;
    while (j + 1 < n && indexed[j + 1].v === indexed[i].v) {
      j++;
    }
    const avgRank = (i + j) / 2 + 1;
    const pct = avgRank / n;
    for (let k = i; k <= j; k++) {
      ranks[indexed[k].i] = pct;
    }
    i = j + 1;
  }
  return ranks;
}

function classifyGrowthTier(viewVelocity: number): GrowthTier {
  if (viewVelocity >= 2_000_000) return "viral";
  if (viewVelocity >= 1_000_000) return "fast";
  return "steady";
}

function httpsGetJson(urlString: string): Promise<{ status: number; body: YouTubeApiResponse }> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      urlString,
      { family: 4, timeout: 12_000, headers: { Connection: "close" } },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          const raw = Buffer.concat(chunks).toString("utf-8");
          const status = res.statusCode ?? 500;
          try {
            const body = JSON.parse(raw) as YouTubeApiResponse;
            resolve({ status, body });
          } catch {
            if (status >= 400) {
              resolve({
                status,
                body: { error: { code: status, message: `YouTube API returned HTTP ${status}` } },
              });
            } else {
              reject(new Error("Invalid JSON response from YouTube API."));
            }
          }
        });
      }
    );
    req.on("timeout", () => {
      req.destroy(new Error("YouTube API request timed out."));
    });
    req.on("error", reject);
  });
}

async function fetchYouTubeJson(
  urlString: string,
  fresh?: boolean
): Promise<{ status: number; body: YouTubeApiResponse }> {
  try {
    const init: RequestInit & { next?: { revalidate: number } } = fresh
      ? { cache: "no-store", signal: AbortSignal.timeout(10_000) }
      : { next: { revalidate: 300 }, signal: AbortSignal.timeout(10_000) };

    const res = await fetch(urlString, init);
    const rawText = await res.text();
    let body: YouTubeApiResponse;
    try {
      body = JSON.parse(rawText) as YouTubeApiResponse;
    } catch {
      return {
        status: res.status,
        body: {
          error: {
            code: res.status,
            message: `YouTube API returned non-JSON response (HTTP ${res.status})`,
          },
        },
      };
    }
    return { status: res.status, body };
  } catch (err) {
    // Fallback to IPv4 node:https if undici fetch throws a transient socket/IPv6 error ("fetch failed")
    try {
      return await httpsGetJson(urlString);
    } catch (fallbackErr) {
      const primaryMsg = err instanceof Error ? err.message : "fetch failed";
      const causeMsg =
        fallbackErr instanceof Error ? fallbackErr.message : primaryMsg;
      throw new Error(`Network error reaching YouTube API: ${causeMsg}`);
    }
  }
}

export async function fetchTrendingData(
  region: RegionCode,
  maxResults: number,
  options?: { fresh?: boolean }
): Promise<TrendingResponse> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error(
      "YOUTUBE_API_KEY is not configured. Add it to .env.local (or Vercel Environment Variables)."
    );
  }

  const clampedMax = Math.max(5, Math.min(50, Math.round(maxResults)));
  const url = new URL("https://www.googleapis.com/youtube/v3/videos");
  url.searchParams.set("part", "snippet,statistics,contentDetails");
  url.searchParams.set("chart", "mostPopular");
  url.searchParams.set("regionCode", region);
  url.searchParams.set("maxResults", String(clampedMax));
  url.searchParams.set("key", apiKey);

  const { status, body: data } = await fetchYouTubeJson(
    url.toString(),
    options?.fresh
  );

  if (status >= 400 || data.error) {
    const msg = data.error?.message ?? `YouTube API returned HTTP ${status}`;
    throw new Error(msg);
  }

  const items = data.items ?? [];
  const nowMs = Date.now();

  const rawVideos = items.map((item, idx) => {
    const snippet = item.snippet;
    const stats = item.statistics ?? {};
    const views = Number(stats.viewCount ?? 0);
    const likes = Number(stats.likeCount ?? 0);
    const comments = Number(stats.commentCount ?? 0);

    const publishedMs = new Date(snippet.publishedAt).getTime();
    const diffMs = Math.max(0, nowMs - (Number.isFinite(publishedMs) ? publishedMs : nowMs));
    const videoAgeHours = Math.max(1, Math.round(diffMs / 3_600_000));
    const videoAgeDays = Math.floor(diffMs / 86_400_000);

    const title = snippet.title ?? "Untitled";
    const titleLen = title.length;
    const titleWordCount = title.trim() ? title.trim().split(/\s+/).length : 0;
    const tags = snippet.tags ?? [];
    const tagCount = tags.length;

    const viewVelocity = views / (videoAgeDays + 1);
    const viewsPerHour = views / videoAgeHours;
    const engagementRate = views > 0 ? ((likes + comments) / views) * 100 : 0;

    const duration = parseIsoDuration(item.contentDetails?.duration);
    const thumbnailUrl =
      snippet.thumbnails?.high?.url ??
      snippet.thumbnails?.medium?.url ??
      `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`;

    const mlPrediction = predictGrowth({
      videoAgeDays,
      titleLen,
      titleWordCount,
      tagCount,
    });

    return {
      rank: idx + 1,
      videoId: item.id,
      title,
      channelTitle: snippet.channelTitle ?? "Unknown Channel",
      channelId: snippet.channelId ?? "",
      publishedAt: snippet.publishedAt,
      categoryId: snippet.categoryId ?? "0",
      categoryName: CATEGORY_MAP[snippet.categoryId ?? ""] ?? "Other",
      thumbnailUrl,
      youtubeUrl: `https://www.youtube.com/watch?v=${item.id}`,
      durationSeconds: duration.seconds,
      durationFormatted: duration.formatted,
      views,
      likes,
      comments,
      engagementRate: Number(engagementRate.toFixed(2)),
      videoAgeDays,
      videoAgeHours,
      titleLen,
      titleWordCount,
      tagCount,
      tags,
      viewVelocity,
      viewsPerHour,
      trendingScore: 0,
      growthTier: classifyGrowthTier(viewVelocity),
      mlPrediction,
    } satisfies TrendingVideo;
  });

  // Compute composite trending score using percentile ranks (40% views, 30% velocity, 20% engagement, 10% tags)
  const viewRanks = computePctRanks(rawVideos.map((v) => v.views));
  const velRanks = computePctRanks(rawVideos.map((v) => v.viewVelocity));
  const engRanks = computePctRanks(rawVideos.map((v) => v.engagementRate));
  const tagRanks = computePctRanks(rawVideos.map((v) => v.tagCount));

  const videos = rawVideos.map((v, i) => ({
    ...v,
    trendingScore: Number(
      (
        (0.4 * viewRanks[i] +
          0.3 * velRanks[i] +
          0.2 * engRanks[i] +
          0.1 * tagRanks[i]) *
        100
      ).toFixed(1)
    ),
  }));

  const totalVideos = videos.length;
  const totalViews = videos.reduce((acc, v) => acc + v.views, 0);
  const avgViews = totalVideos > 0 ? totalViews / totalVideos : 0;
  const maxViews = totalVideos > 0 ? Math.max(...videos.map((v) => v.views)) : 0;
  const avgVelocity =
    totalVideos > 0
      ? videos.reduce((acc, v) => acc + v.viewVelocity, 0) / totalVideos
      : 0;
  const maxVelocity =
    totalVideos > 0 ? Math.max(...videos.map((v) => v.viewVelocity)) : 0;
  const avgEngagementRate =
    totalVideos > 0
      ? videos.reduce((acc, v) => acc + v.engagementRate, 0) / totalVideos
      : 0;

  const highGrowthCount = videos.filter((v) => v.mlPrediction.label === "High").length;
  const lowGrowthCount = totalVideos - highGrowthCount;

  // Category aggregation
  const catGroups = new Map<string, TrendingVideo[]>();
  for (const v of videos) {
    const arr = catGroups.get(v.categoryName) ?? [];
    arr.push(v);
    catGroups.set(v.categoryName, arr);
  }

  const categoryBreakdown: CategoryStat[] = Array.from(catGroups.entries())
    .map(([category, list]) => ({
      category,
      count: list.length,
      sharePct: totalVideos > 0 ? Number(((list.length / totalVideos) * 100).toFixed(1)) : 0,
      totalViews: list.reduce((a, b) => a + b.views, 0),
      avgVelocity: Math.round(
        list.reduce((a, b) => a + b.viewVelocity, 0) / list.length
      ),
      avgEngagementRate: Number(
        (list.reduce((a, b) => a + b.engagementRate, 0) / list.length).toFixed(2)
      ),
    }))
    .sort((a, b) => b.count - a.count || b.totalViews - a.totalViews);

  const dominantCategory = categoryBreakdown[0]?.category ?? "General";
  const regionMeta = REGIONS.find((r) => r.code === region) ?? REGIONS[0];
  const trendScore = Math.min(100, Math.max(10, Math.round(avgVelocity / 10_000)));

  return {
    summary: {
      region,
      regionName: regionMeta.name,
      regionFlag: regionMeta.flag,
      fetchedAt: new Date(nowMs).toISOString(),
      totalVideos,
      totalViews,
      avgViews: Math.round(avgViews),
      maxViews,
      avgVelocity: Math.round(avgVelocity),
      maxVelocity: Math.round(maxVelocity),
      avgEngagementRate: Number(avgEngagementRate.toFixed(2)),
      highGrowthCount,
      lowGrowthCount,
      trendScore,
      dominantCategory,
      categoryBreakdown,
    },
    videos,
    cached: !options?.fresh,
  };
}
