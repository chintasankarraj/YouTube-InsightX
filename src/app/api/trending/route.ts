import { NextRequest, NextResponse } from "next/server";
import { REGIONS, type RegionCode } from "@/lib/types";
import { fetchTrendingData } from "@/lib/youtube";

const VALID_REGIONS = new Set<string>(REGIONS.map((r) => r.code));

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const regionParam = (searchParams.get("region") ?? "IN").toUpperCase();
    const maxParam = Number(searchParams.get("maxResults") ?? "50");
    const fresh = searchParams.get("fresh") === "1";

    const region: RegionCode = VALID_REGIONS.has(regionParam)
      ? (regionParam as RegionCode)
      : "IN";

    const maxResults = Number.isFinite(maxParam) ? maxParam : 50;

    const payload = await fetchTrendingData(region, maxResults, { fresh });
    return NextResponse.json(payload);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch YouTube trending data.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
