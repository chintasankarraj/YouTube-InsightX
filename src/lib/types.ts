export type RegionCode =
  | "IN"
  | "US"
  | "GB"
  | "CA"
  | "JP"
  | "KR"
  | "DE"
  | "FR"
  | "RU"
  | "BR"
  | "AU"
  | "AE"
  | "AR"
  | "BD"
  | "CH"
  | "EG"
  | "ES"
  | "ID"
  | "IT"
  | "MX"
  | "NG"
  | "NL"
  | "PH"
  | "PK"
  | "PL"
  | "SA"
  | "SE"
  | "SG"
  | "TH"
  | "TR"
  | "TW"
  | "VN"
  | "ZA";

export interface RegionInfo {
  code: RegionCode;
  name: string;
  flag: string;
}

export const REGIONS: RegionInfo[] = [
  // Primary markets
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "JP", name: "Japan", flag: "🇯🇵" },
  { code: "KR", name: "South Korea", flag: "🇰🇷" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "RU", name: "Russia", flag: "🇷🇺" },
  { code: "BR", name: "Brazil", flag: "🇧🇷" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  // Global markets (A–Z)
  { code: "AR", name: "Argentina", flag: "🇦🇷" },
  { code: "BD", name: "Bangladesh", flag: "🇧🇩" },
  { code: "EG", name: "Egypt", flag: "🇪🇬" },
  { code: "ID", name: "Indonesia", flag: "🇮🇩" },
  { code: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "MX", name: "Mexico", flag: "🇲🇽" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "NG", name: "Nigeria", flag: "🇳🇬" },
  { code: "PK", name: "Pakistan", flag: "🇵🇰" },
  { code: "PH", name: "Philippines", flag: "🇵🇭" },
  { code: "PL", name: "Poland", flag: "🇵🇱" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦" },
  { code: "SG", name: "Singapore", flag: "🇸🇬" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦" },
  { code: "ES", name: "Spain", flag: "🇪🇸" },
  { code: "SE", name: "Sweden", flag: "🇸🇪" },
  { code: "CH", name: "Switzerland", flag: "🇨🇭" },
  { code: "TW", name: "Taiwan", flag: "🇹🇼" },
  { code: "TH", name: "Thailand", flag: "🇹🇭" },
  { code: "TR", name: "Turkey", flag: "🇹🇷" },
  { code: "AE", name: "United Arab Emirates", flag: "🇦🇪" },
  { code: "VN", name: "Vietnam", flag: "🇻🇳" },
];

export const CATEGORY_MAP: Record<string, string> = {
  "1": "Film & Animation",
  "2": "Autos & Vehicles",
  "10": "Music",
  "15": "Pets & Animals",
  "17": "Sports",
  "18": "Short Movies",
  "19": "Travel & Events",
  "20": "Gaming",
  "21": "Videoblogging",
  "22": "People & Blogs",
  "23": "Comedy",
  "24": "Entertainment",
  "25": "News & Politics",
  "26": "Howto & Style",
  "27": "Education",
  "28": "Science & Technology",
  "29": "Nonprofits & Activism",
  "30": "Movies",
  "31": "Anime / Animation",
  "32": "Action / Adventure",
  "34": "Comedy",
  "35": "Documentary",
  "36": "Drama",
  "37": "Family",
  "39": "Horror",
  "40": "Sci-Fi / Fantasy",
  "41": "Thriller",
  "42": "Shorts",
  "43": "Shows",
  "44": "Trailers",
};

export type ConfidenceTier =
  | "Very High"
  | "High"
  | "Medium"
  | "Low"
  | "Very Low";

export type GrowthTier = "viral" | "fast" | "steady";

export interface MLPrediction {
  probability: number; // 0 to 1
  confidencePct: number; // 0 to 100
  label: "High" | "Low";
  confidenceTier: ConfidenceTier;
}

export interface TrendingVideo {
  rank: number;
  videoId: string;
  title: string;
  channelTitle: string;
  channelId: string;
  publishedAt: string;
  categoryId: string;
  categoryName: string;
  thumbnailUrl: string;
  youtubeUrl: string;
  durationSeconds: number;
  durationFormatted: string;
  views: number;
  likes: number;
  comments: number;
  engagementRate: number;
  videoAgeDays: number;
  videoAgeHours: number;
  titleLen: number;
  titleWordCount: number;
  tagCount: number;
  tags: string[];
  viewVelocity: number;
  viewsPerHour: number;
  trendingScore: number;
  growthTier: GrowthTier;
  mlPrediction: MLPrediction;
}

export interface CategoryStat {
  category: string;
  count: number;
  sharePct: number;
  totalViews: number;
  avgVelocity: number;
  avgEngagementRate: number;
}

export interface TrendingSummary {
  region: RegionCode;
  regionName: string;
  regionFlag: string;
  fetchedAt: string;
  totalVideos: number;
  totalViews: number;
  avgViews: number;
  maxViews: number;
  avgVelocity: number;
  maxVelocity: number;
  avgEngagementRate: number;
  highGrowthCount: number;
  lowGrowthCount: number;
  trendScore: number;
  dominantCategory: string;
  categoryBreakdown: CategoryStat[];
}

export interface TrendingResponse {
  summary: TrendingSummary;
  videos: TrendingVideo[];
  cached: boolean;
}

export interface AIReportRecommendation {
  title: string;
  detail: string;
  impact: "High" | "Medium";
}

export interface FeatureImportanceItem {
  feature: string;
  label: string;
  sharePct: number;
  splits: number;
}

export interface ModelMetadata {
  algorithm: string;
  nEstimators: number;
  features: string[];
  featureImportances: FeatureImportanceItem[];
  trainingBaseline: {
    videoAgeDaysMean: number;
    titleLenMean: number;
    titleWordCountMean: number;
    tagCountMean: number;
  };
}

export interface AIReport {
  source: "gemini" | "analytical";
  generatedAt: string;
  headline: string;
  executiveSummary: string;
  viralPattern: string;
  keyFindings: string[];
  recommendations: AIReportRecommendation[];
}
