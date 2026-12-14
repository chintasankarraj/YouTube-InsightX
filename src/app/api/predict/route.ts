import { NextRequest, NextResponse } from "next/server";
import { MODEL_METADATA, predictGrowth } from "@/lib/ml/predict";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      title?: unknown;
      tagCount?: unknown;
      videoAgeDays?: unknown;
    };

    const rawTitle = typeof body.title === "string" ? body.title : "";
    const title = rawTitle.trim().slice(0, 300);
    const titleLen = title.length;
    const titleWordCount = title ? title.split(/\s+/).length : 0;

    const rawTags = Number(body.tagCount ?? 0);
    const tagCount = Number.isFinite(rawTags)
      ? Math.max(0, Math.min(100, Math.round(rawTags)))
      : 0;

    const rawAge = Number(body.videoAgeDays ?? 0);
    const videoAgeDays = Number.isFinite(rawAge)
      ? Math.max(0, Math.min(365, Math.round(rawAge)))
      : 0;

    const prediction = predictGrowth({
      videoAgeDays,
      titleLen,
      titleWordCount,
      tagCount,
    });

    return NextResponse.json({
      features: {
        videoAgeDays,
        titleLen,
        titleWordCount,
        tagCount,
      },
      prediction,
      metadata: MODEL_METADATA,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload for prediction." },
      { status: 400 }
    );
  }
}
