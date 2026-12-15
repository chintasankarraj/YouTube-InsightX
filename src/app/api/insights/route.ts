import { NextRequest, NextResponse } from "next/server";
import { generateAIReport } from "@/lib/insights";
import type { TrendingSummary, TrendingVideo } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      summary?: TrendingSummary;
      videos?: TrendingVideo[];
      force?: boolean;
    };

    if (
      !body.summary ||
      typeof body.summary.region !== "string" ||
      !Array.isArray(body.videos)
    ) {
      return NextResponse.json(
        { error: "Missing valid summary or videos payload." },
        { status: 400 }
      );
    }

    const videos = body.videos.slice(0, 50);
    const report = await generateAIReport(body.summary, videos, {
      force: Boolean(body.force),
    });
    return NextResponse.json(report);
  } catch {
    return NextResponse.json(
      { error: "Failed to generate insights." },
      { status: 400 }
    );
  }
}
