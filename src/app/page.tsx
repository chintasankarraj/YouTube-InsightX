import React from "react";
import { cookies, headers } from "next/headers";
import { DashboardClient } from "@/components/DashboardClient";
import type { NavTabId } from "@/components/Sidebar";
import { fetchTrendingData } from "@/lib/youtube";
import { generateAIReport } from "@/lib/insights";
import { MODEL_METADATA } from "@/lib/ml/predict";
import {
  REGION_COOKIE_NAME,
  TZ_REGION_COOKIE_NAME,
  resolveRegion,
} from "@/lib/region-detect";
import type { AIReport, TrendingResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_TABS = new Set<NavTabId>([
  "overview",
  "insights",
  "analytics",
  "growth",
  "predictions",
  "videos",
]);

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string; tab?: string; maxResults?: string }>;
}) {
  const [params, cookieStore, hdrs] = await Promise.all([
    searchParams,
    cookies(),
    headers(),
  ]);

  const resolved = resolveRegion({
    queryRegion: params.region,
    cookieRegion: cookieStore.get(REGION_COOKIE_NAME)?.value,
    tzRegion: cookieStore.get(TZ_REGION_COOKIE_NAME)?.value,
    vercelCountry: hdrs.get("x-vercel-ip-country"),
    cloudflareCountry: hdrs.get("cf-ipcountry"),
    acceptLanguage: hdrs.get("accept-language"),
  });

  const rawTab = (params.tab ?? "overview").toLowerCase() as NavTabId;
  const initialTab: NavTabId = VALID_TABS.has(rawTab) ? rawTab : "overview";

  const rawMax = Number(params.maxResults ?? "50");
  const maxResults = Number.isFinite(rawMax)
    ? Math.max(10, Math.min(50, rawMax))
    : 50;

  let initialData: TrendingResponse | null = null;
  let initialReport: AIReport | null = null;
  let initialError: string | null = null;

  try {
    initialData = await fetchTrendingData(resolved.region, maxResults);
    initialReport = await generateAIReport(
      initialData.summary,
      initialData.videos
    );
  } catch (err) {
    initialError =
      err instanceof Error ? err.message : "Failed to load YouTube trending data.";
  }

  return (
    <DashboardClient
      initialData={initialData}
      initialReport={initialReport}
      modelMetadata={MODEL_METADATA}
      initialTab={initialTab}
      initialMaxResults={maxResults}
      initialRegionSource={resolved.source}
      initialAutoSource={resolved.autoSource}
      detectedRegion={resolved.detectedRegion}
      initialError={initialError}
    />
  );
}
