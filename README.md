<div align="center">

# 📺 YouTube InsightX v2.0

**Real-Time YouTube Trending Intelligence • Pure-TypeScript ML Virality • AI Creator Strategy**

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-3-22C55E?style=for-the-badge)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

---

## ✨ What’s New in v2.0

YouTube InsightX has been rebuilt from a Streamlit prototype into a **Vercel-native Next.js 16 (App Router) intelligence workspace** with zero separate Python backend required:

- **Intelligence Overview Hub:** Land directly on KPI Bento metrics (including circular Trend Momentum dial & 3-tier velocity breakdown), Live Trend Brief, `#1` Chart Leader / Fastest Breakout spotlight, Category Dominance donut, Top 5 Fastest Growing videos, ML Feature Drivers, and Trending Topic Pulse.
- **AI Strategy Report:** Powered by **Gemini 3.5 Flash Lite** when `GEMINI_API_KEY` is configured, with a built-in deterministic analytical report fallback, Viral DNA benchmarks (Top 20% vs. chart average), clickable topic clusters, and one-click Markdown brief export.
- **Deep Analytics:** Interactive Recharts visualizations for View Velocity Distribution, Upload Age vs. Views Reach scatter, Category Share & Velocity, and Top Dominating Channels.
- **ML Virality Lab (Zero Python Runtime):** 200-tree `RandomForestClassifier` + `StandardScaler` exported to `src/lib/ml/rf_model.json` for exact sub-millisecond TypeScript inference (`predictGrowth`), complete with tree-split feature importance weights, searchable/filterable predictions table, and a live debounced Title & Metadata Simulator.
- **33 Global Markets + Zero-Permission Auto-Location:** Automatic region resolution (`URL ?region=` → saved preference cookie → Vercel edge geo header `x-vercel-ip-country` → browser timezone → `Accept-Language`) with one-click `Reset to Auto` and a **Cross-Market Compare** modal.
- **Trending Videos Explorer:** Instant search (`/` shortcut), category & Watchlist bookmark filters, Grid / Compact Table view toggle, embedded YouTube player modal with chart-average multipliers, and formula-safe CSV export.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4, Lucide Icons |
| Charts | Recharts 3 |
| Data Source | YouTube Data API v3 (`videos.list` with IPv4 retry fallback) |
| ML Inference | 200-tree Random Forest exported to JSON + pure TypeScript inference |
| AI Insights | Gemini 3.5 Flash Lite REST API (with deterministic fallback) |
| Hosting | Vercel |

---

## 📂 Project Structure

```text
YouTube-InsightX/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── insights/route.ts    # Gemini AI / analytical report endpoint
│   │   │   ├── predict/route.ts     # Pure-TS Random Forest prediction endpoint
│   │   │   └── trending/route.ts    # YouTube Data API v3 live trending endpoint
│   │   ├── error.tsx
│   │   ├── globals.css
│   │   ├── icon.svg
│   │   ├── layout.tsx
│   │   └── page.tsx                 # SSR entry with edge geo/timezone region resolution
│   ├── components/                  # Sidebar, TopBar, OverviewTab, AnalyticsTab, GrowthTab, etc.
│   └── lib/
│       ├── ml/
│       │   ├── predict.ts           # Random Forest tree traversal & feature importances
│       │   └── rf_model.json        # Exported 200-tree scikit-learn model + scaler params
│       ├── analytics.ts
│       ├── format.ts
│       ├── insights.ts
│       ├── region-detect.ts
│       ├── types.ts
│       ├── useBookmarks.ts
│       └── youtube.ts
├── .env.example
├── next.config.ts
└── package.json
```

---

## ⚙️ Local Development

```bash
git clone https://github.com/chintasankarraj/YouTube-InsightX.git
cd YouTube-InsightX
npm install
```

Create `.env.local` from `.env.example`:

```env
YOUTUBE_API_KEY=your_youtube_data_api_v3_key
GEMINI_API_KEY=your_optional_gemini_api_key
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## ▲ Deploy on Vercel

1. Import **chintasankarraj/YouTube-InsightX** in [Vercel](https://vercel.com/new).
2. Add **Environment Variables** in Project Settings:
   - `YOUTUBE_API_KEY` *(required)*
   - `GEMINI_API_KEY` *(optional — enables live Gemini 3.5 Flash Lite AI reports)*
3. Click **Deploy** (Next.js App Router is auto-detected from the repository root).

---

## 👨‍💻 Author

**Chintasankarraj**  
GitHub: [https://github.com/chintasankarraj](https://github.com/chintasankarraj)  
LinkedIn: [https://www.linkedin.com/in/chintasankarraj/](https://www.linkedin.com/in/chintasankarraj/)
