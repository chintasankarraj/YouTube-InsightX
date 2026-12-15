import { ImageResponse } from "next/og";

export const alt = "YouTube InsightX — Real-Time Trending Analytics & AI Strategy";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background:
            "radial-gradient(circle at 18% 12%, rgba(244,63,94,0.28), transparent 45%), radial-gradient(circle at 82% 20%, rgba(59,130,246,0.28), transparent 45%), #050810",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #f43f5e, #f97316)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 800,
              color: "white",
            }}
          >
            ▶
          </div>
          <span style={{ fontSize: "30px", fontWeight: 800, letterSpacing: "-0.02em" }}>
            YouTube InsightX v2.0
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "60px",
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            Real-Time YouTube Trending Intelligence
          </div>
          <div style={{ fontSize: "28px", color: "#94a3b8" }}>
            33 Global Markets • 200-Tree Random Forest ML • Gemini AI Creator Strategy
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px", fontSize: "20px", color: "#cbd5e1" }}>
          <span>📊 Live Velocity Analytics</span>
          <span>•</span>
          <span>🤖 Gemini AI Briefs</span>
          <span>•</span>
          <span>🌍 Cross-Market Compare</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
