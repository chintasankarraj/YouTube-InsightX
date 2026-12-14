import type { TrendingVideo } from "@/lib/types";

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "have", "what",
  "when", "where", "who", "how", "why", "are", "was", "were", "will", "into",
  "out", "all", "new", "official", "video", "full", "episode", "part", "live",
  "feat", "ft", "song", "hd", "4k", "shorts", "youtube", "trending", "2025",
  "2026", "vs", "in", "on", "at", "to", "of", "by", "is", "it", "a", "an", "or",
  "as", "my", "we", "our", "you", "they", "no", "not", "can", "get", "got",
]);

export interface KeywordTrend {
  keyword: string;
  count: number;
  avgVelocity: number;
}

export interface ChannelLeader {
  channelTitle: string;
  videoCount: number;
  totalViews: number;
  maxVelocity: number;
  avgEngagementRate: number;
  topVideo: TrendingVideo;
}

export interface ViralBenchmarks {
  avgTitleLen: number;
  topTitleLen: number;
  avgTags: number;
  topTags: number;
  avgEngagement: number;
  topEngagement: number;
  avgAgeHours: number;
  topAgeHours: number;
}

export function extractTrendingKeywords(
  videos: TrendingVideo[],
  limit = 16
): KeywordTrend[] {
  const stats = new Map<string, { count: number; totalVelocity: number }>();

  for (const v of videos) {
    const seenInVideo = new Set<string>();
    const titleTokens = v.title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !STOPWORDS.has(t));

    const tagTokens = v.tags
      .slice(0, 10)
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length >= 3 && t.length <= 24 && !STOPWORDS.has(t));

    for (const token of [...titleTokens, ...tagTokens]) {
      if (seenInVideo.has(token)) continue;
      seenInVideo.add(token);
      const curr = stats.get(token) ?? { count: 0, totalVelocity: 0 };
      curr.count += 1;
      curr.totalVelocity += v.viewVelocity;
      stats.set(token, curr);
    }
  }

  return Array.from(stats.entries())
    .filter(([, s]) => s.count >= 2)
    .map(([keyword, s]) => ({
      keyword,
      count: s.count,
      avgVelocity: Math.round(s.totalVelocity / s.count),
    }))
    .sort((a, b) => b.count - a.count || b.avgVelocity - a.avgVelocity)
    .slice(0, limit);
}

export function getTopChannels(
  videos: TrendingVideo[],
  limit = 6
): ChannelLeader[] {
  const groups = new Map<string, TrendingVideo[]>();
  for (const v of videos) {
    const arr = groups.get(v.channelTitle) ?? [];
    arr.push(v);
    groups.set(v.channelTitle, arr);
  }

  return Array.from(groups.entries())
    .map(([channelTitle, list]) => {
      const sorted = [...list].sort((a, b) => b.viewVelocity - a.viewVelocity);
      return {
        channelTitle,
        videoCount: list.length,
        totalViews: list.reduce((a, b) => a + b.views, 0),
        maxVelocity: sorted[0]?.viewVelocity ?? 0,
        avgEngagementRate: Number(
          (
            list.reduce((a, b) => a + b.engagementRate, 0) / list.length
          ).toFixed(2)
        ),
        topVideo: sorted[0],
      };
    })
    .sort(
      (a, b) =>
        b.videoCount - a.videoCount || b.maxVelocity - a.maxVelocity
    )
    .slice(0, limit);
}

export function getViralBenchmarks(videos: TrendingVideo[]): ViralBenchmarks {
  if (!videos.length) {
    return {
      avgTitleLen: 0,
      topTitleLen: 0,
      avgTags: 0,
      topTags: 0,
      avgEngagement: 0,
      topEngagement: 0,
      avgAgeHours: 0,
      topAgeHours: 0,
    };
  }

  const byVelocity = [...videos].sort((a, b) => b.viewVelocity - a.viewVelocity);
  const topSlice = byVelocity.slice(0, Math.max(1, Math.ceil(videos.length * 0.2)));

  const mean = (arr: TrendingVideo[], fn: (v: TrendingVideo) => number) =>
    arr.reduce((sum, item) => sum + fn(item), 0) / arr.length;

  return {
    avgTitleLen: Math.round(mean(videos, (v) => v.titleLen)),
    topTitleLen: Math.round(mean(topSlice, (v) => v.titleLen)),
    avgTags: Math.round(mean(videos, (v) => v.tagCount)),
    topTags: Math.round(mean(topSlice, (v) => v.tagCount)),
    avgEngagement: Number(mean(videos, (v) => v.engagementRate).toFixed(2)),
    topEngagement: Number(mean(topSlice, (v) => v.engagementRate).toFixed(2)),
    avgAgeHours: Math.round(mean(videos, (v) => v.videoAgeHours)),
    topAgeHours: Math.round(mean(topSlice, (v) => v.videoAgeHours)),
  };
}
