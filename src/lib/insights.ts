import https from "node:https";
import type { AIReport, TrendingSummary, TrendingVideo } from "@/lib/types";

function formatCompact(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.round(n));
}

export function buildAnalyticalReport(
  summary: TrendingSummary,
  videos: TrendingVideo[]
): AIReport {
  const topViewed = [...videos].sort((a, b) => b.views - a.views)[0];
  const fastest = [...videos].sort((a, b) => b.viewVelocity - a.viewVelocity)[0];
  const topEngaged = [...videos].sort(
    (a, b) => b.engagementRate - a.engagementRate
  )[0];

  const avgAge =
    videos.length > 0
      ? videos.reduce((acc, v) => acc + v.videoAgeDays, 0) / videos.length
      : 0;
  const avgTitleLen =
    videos.length > 0
      ? Math.round(videos.reduce((acc, v) => acc + v.titleLen, 0) / videos.length)
      : 0;
  const avgTags =
    videos.length > 0
      ? Math.round(videos.reduce((acc, v) => acc + v.tagCount, 0) / videos.length)
      : 0;

  const topTwoCategories = summary.categoryBreakdown
    .slice(0, 2)
    .map((c) => `${c.category} (${c.sharePct}%)`)
    .join(" and ");

  const highPct =
    summary.totalVideos > 0
      ? Math.round((summary.highGrowthCount / summary.totalVideos) * 100)
      : 0;

  const keyFindings: string[] = [
    `${summary.dominantCategory} leads ${summary.regionName}'s trending chart, with ${topTwoCategories || summary.dominantCategory} capturing the largest share of momentum.`,
    fastest
      ? `"${fastest.title.slice(0, 64)}${fastest.title.length > 64 ? "..." : ""}" is accelerating fastest at ${formatCompact(fastest.viewVelocity)} views/day.`
      : "Velocity is concentrated among recent uploads.",
    `Average upload age is ${avgAge.toFixed(1)} days with an average engagement rate of ${summary.avgEngagementRate}% across ${summary.totalVideos} trending videos.`,
    `The Random Forest model flags ${summary.highGrowthCount} of ${summary.totalVideos} videos (${highPct}%) as High Growth virality candidates.`,
  ];

  const recommendations = [
    {
      title: `Target ${summary.dominantCategory} & Fresh Publish Windows`,
      detail: `Trending videos average ${avgAge.toFixed(1)} days old. Publishing within fast-moving categories like ${summary.dominantCategory} maximizes early velocity in the first 24–48 hours.`,
      impact: "High" as const,
    },
    {
      title: `Optimize Title Length (~${avgTitleLen} chars) & Metadata`,
      detail: `Current top performers average ${avgTitleLen} characters in titles and ${avgTags} tags. Keep titles punchy while covering high-intent search keywords.`,
      impact: "High" as const,
    },
    {
      title: "Boost Engagement Hooks Beyond Passive Views",
      detail: topEngaged
        ? `Top engagement stands at ${topEngaged.engagementRate}% (${topEngaged.channelTitle}), outperforming the chart average of ${summary.avgEngagementRate}%. Early pinned comments and community prompts lift velocity.`
        : `Chart average engagement is ${summary.avgEngagementRate}%. Strong call-to-actions in the first 30 seconds lift like/comment ratios.`,
      impact: "Medium" as const,
    },
  ];

  return {
    source: "analytical",
    generatedAt: new Date().toISOString(),
    headline: `${summary.regionName} Trend Pulse: ${summary.dominantCategory} Drives ${formatCompact(summary.avgVelocity)}/day Avg Velocity`,
    executiveSummary: topViewed
      ? `Across ${summary.totalVideos} live trending videos in ${summary.regionName}, total reach has crossed ${formatCompact(summary.totalViews)} views. "${topViewed.title}" leads overall reach at ${formatCompact(topViewed.views)} views, while ${summary.dominantCategory} dominates category share.`
      : `Analyzed ${summary.totalVideos} trending videos in ${summary.regionName}.`,
    viralPattern:
      avgAge < 3
        ? "Ultra-fresh breakout cycle: sub-72h uploads are capturing disproportionate algorithmic distribution."
        : "Sustained momentum cycle: established multi-day uploads are compounding views alongside fresh breakouts.",
    keyFindings,
    recommendations,
  };
}

const REPORT_CACHE_TTL_MS = 5 * 60 * 1000;
const reportCache = new Map<string, { report: AIReport; expiresAt: number }>();
const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest"];

interface GeminiPayload {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
}

function httpsPostJson(
  urlString: string,
  bodyString: string
): Promise<{ status: number; payload: GeminiPayload }> {
  return new Promise((resolve, reject) => {
    const u = new URL(urlString);
    const req = https.request(
      {
        hostname: u.hostname,
        path: `${u.pathname}${u.search}`,
        method: "POST",
        family: 4,
        timeout: 12_000,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(bodyString),
          Connection: "close",
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => {
          try {
            const raw = Buffer.concat(chunks).toString("utf-8");
            const payload = JSON.parse(raw) as GeminiPayload;
            resolve({ status: res.statusCode ?? 500, payload });
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error("Gemini request timed out.")));
    req.on("error", reject);
    req.write(bodyString);
    req.end();
  });
}

async function callGeminiModel(
  model: string,
  apiKey: string,
  prompt: string
): Promise<GeminiPayload | null> {
  const urlString = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const bodyString = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.4,
    },
  });

  try {
    const res = await fetch(urlString, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(12_000),
      body: bodyString,
    });
    if (!res.ok) return null;
    return (await res.json()) as GeminiPayload;
  } catch {
    try {
      const { status, payload } = await httpsPostJson(urlString, bodyString);
      return status >= 200 && status < 300 ? payload : null;
    } catch {
      return null;
    }
  }
}

export async function generateAIReport(
  summary: TrendingSummary,
  videos: TrendingVideo[],
  options?: { force?: boolean }
): Promise<AIReport> {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) {
    return buildAnalyticalReport(summary, videos);
  }

  const cacheKey = `${summary.region}:${videos[0]?.videoId ?? "none"}`;
  if (!options?.force) {
    const cached = reportCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.report;
    }
  }

  try {
    const top10 = videos.slice(0, 10).map((v) => ({
      title: v.title,
      channel: v.channelTitle,
      category: v.categoryName,
      views: v.views,
      likes: v.likes,
      comments: v.comments,
      engagementRate: v.engagementRate,
      ageDays: v.videoAgeDays,
      velocityPerDay: Math.round(v.viewVelocity),
      mlLabel: v.mlPrediction.label,
      mlConfidencePct: v.mlPrediction.confidencePct,
    }));

    const prompt = `You are a senior YouTube growth strategist and data analyst. Analyze this live YouTube trending snapshot and return concise, data-backed JSON insights.

Region: ${summary.regionName} (${summary.region})
Total Videos: ${summary.totalVideos}
Average Views: ${summary.avgViews}
Average Velocity (views/day): ${summary.avgVelocity}
Average Engagement Rate: ${summary.avgEngagementRate}%
Dominant Category: ${summary.dominantCategory}
ML High-Growth Count: ${summary.highGrowthCount}/${summary.totalVideos}
Categories: ${JSON.stringify(summary.categoryBreakdown.slice(0, 6))}
Top 10 Videos: ${JSON.stringify(top10)}

Return ONLY valid JSON matching this schema:
{
  "headline": "sharp 1-line headline referencing actual numbers and category",
  "executiveSummary": "2-3 sentence data-grounded summary",
  "viralPattern": "1 sentence describing the dominant viral mechanic right now",
  "keyFindings": ["4 specific bullet insights citing actual numbers or channels"],
  "recommendations": [
    {"title": "actionable title", "detail": "2 sentence concrete tactic", "impact": "High"},
    {"title": "actionable title", "detail": "2 sentence concrete tactic", "impact": "High"},
    {"title": "actionable title", "detail": "2 sentence concrete tactic", "impact": "Medium"}
  ]
}`;

    let payload: GeminiPayload | null = null;
    for (const model of GEMINI_MODELS) {
      payload = await callGeminiModel(model, geminiKey, prompt);
      if (payload?.candidates?.[0]?.content?.parts?.[0]?.text) break;
    }

    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return buildAnalyticalReport(summary, videos);
    }

    const parsed = JSON.parse(rawText) as Omit<
      AIReport,
      "source" | "generatedAt"
    >;

    if (!parsed.headline || !Array.isArray(parsed.keyFindings)) {
      return buildAnalyticalReport(summary, videos);
    }

    const report: AIReport = {
      source: "gemini",
      generatedAt: new Date().toISOString(),
      headline: parsed.headline,
      executiveSummary: parsed.executiveSummary,
      viralPattern: parsed.viralPattern,
      keyFindings: parsed.keyFindings.slice(0, 5),
      recommendations: (parsed.recommendations ?? []).slice(0, 4),
    };

    if (reportCache.size >= 100) {
      const oldestKey = reportCache.keys().next().value;
      if (oldestKey) reportCache.delete(oldestKey);
    }
    reportCache.set(cacheKey, {
      report,
      expiresAt: Date.now() + REPORT_CACHE_TTL_MS,
    });

    return report;
  } catch {
    return buildAnalyticalReport(summary, videos);
  }
}
