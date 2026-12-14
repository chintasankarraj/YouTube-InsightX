import { REGIONS, type RegionCode } from "@/lib/types";

export const REGION_COOKIE_NAME = "yt_insightx_region";
export const TZ_REGION_COOKIE_NAME = "yt_insightx_tz";

export type RegionSource =
  | "url"
  | "saved"
  | "geo"
  | "timezone"
  | "locale"
  | "default";

const VALID_REGION_SET = new Set<string>(REGIONS.map((r) => r.code));

const LANGUAGE_TO_REGION: Record<string, RegionCode> = {
  hi: "IN",
  ta: "IN",
  te: "IN",
  bn: "BD",
  ja: "JP",
  ko: "KR",
  ru: "RU",
  de: "DE",
  fr: "FR",
  es: "ES",
  it: "IT",
  pt: "BR",
  id: "ID",
  vi: "VN",
  th: "TH",
  tr: "TR",
  pl: "PL",
  nl: "NL",
  sv: "SE",
  ar: "SA",
  ur: "PK",
  tl: "PH",
  fil: "PH",
};

const TIMEZONE_TO_REGION: Record<string, RegionCode> = {
  "Asia/Kolkata": "IN",
  "Asia/Calcutta": "IN",
  "Asia/Tokyo": "JP",
  "Asia/Seoul": "KR",
  "Asia/Singapore": "SG",
  "Asia/Jakarta": "ID",
  "Asia/Makassar": "ID",
  "Asia/Jayapura": "ID",
  "Asia/Manila": "PH",
  "Asia/Bangkok": "TH",
  "Asia/Ho_Chi_Minh": "VN",
  "Asia/Saigon": "VN",
  "Asia/Taipei": "TW",
  "Asia/Dhaka": "BD",
  "Asia/Karachi": "PK",
  "Asia/Dubai": "AE",
  "Asia/Riyadh": "SA",
  "Asia/Istanbul": "TR",
  "Europe/Istanbul": "TR",
  "Europe/London": "GB",
  "Europe/Berlin": "DE",
  "Europe/Paris": "FR",
  "Europe/Madrid": "ES",
  "Europe/Rome": "IT",
  "Europe/Amsterdam": "NL",
  "Europe/Warsaw": "PL",
  "Europe/Stockholm": "SE",
  "Europe/Zurich": "CH",
  "Europe/Moscow": "RU",
  "Europe/Samara": "RU",
  "Asia/Yekaterinburg": "RU",
  "Asia/Novosibirsk": "RU",
  "Asia/Vladivostok": "RU",
  "Africa/Cairo": "EG",
  "Africa/Lagos": "NG",
  "Africa/Johannesburg": "ZA",
  "America/Sao_Paulo": "BR",
  "America/Fortaleza": "BR",
  "America/Recife": "BR",
  "America/Argentina/Buenos_Aires": "AR",
  "America/Buenos_Aires": "AR",
  "America/Mexico_City": "MX",
  "America/Monterrey": "MX",
  "America/Tijuana": "MX",
  "America/Toronto": "CA",
  "America/Vancouver": "CA",
  "America/Montreal": "CA",
  "America/Edmonton": "CA",
  "America/Halifax": "CA",
  "America/New_York": "US",
  "America/Chicago": "US",
  "America/Denver": "US",
  "America/Los_Angeles": "US",
  "America/Phoenix": "US",
  "America/Anchorage": "US",
  "Pacific/Honolulu": "US",
  "Australia/Sydney": "AU",
  "Australia/Melbourne": "AU",
  "Australia/Brisbane": "AU",
  "Australia/Perth": "AU",
  "Australia/Adelaide": "AU",
};

export function isValidRegion(code?: string | null): code is RegionCode {
  return Boolean(code && VALID_REGION_SET.has(code.toUpperCase()));
}

export function getRegionFromTimezone(tz?: string | null): RegionCode | null {
  if (!tz) return null;
  if (TIMEZONE_TO_REGION[tz]) return TIMEZONE_TO_REGION[tz];
  if (tz.startsWith("America/Argentina/")) return "AR";
  if (tz.startsWith("Australia/")) return "AU";
  return null;
}

function parseAcceptLanguageRegion(header?: string | null): RegionCode | null {
  if (!header) return null;
  const tags = header
    .split(",")
    .map((part) => part.split(";")[0]?.trim())
    .filter(Boolean);

  for (const tag of tags) {
    const parts = tag.split(/[-_]/);
    if (parts.length >= 2) {
      const country = parts[parts.length - 1]?.toUpperCase();
      if (isValidRegion(country)) {
        return country;
      }
    }
    const primary = parts[0]?.toLowerCase();
    if (primary && LANGUAGE_TO_REGION[primary]) {
      return LANGUAGE_TO_REGION[primary];
    }
  }
  return null;
}

export interface ResolveRegionInput {
  queryRegion?: string | null;
  cookieRegion?: string | null;
  tzRegion?: string | null;
  vercelCountry?: string | null;
  cloudflareCountry?: string | null;
  acceptLanguage?: string | null;
}

export interface ResolveRegionResult {
  region: RegionCode;
  source: RegionSource;
  detectedRegion: RegionCode;
  autoSource: "geo" | "timezone" | "locale" | "default";
}

export function resolveRegion(input: ResolveRegionInput): ResolveRegionResult {
  // 1. Determine automatic user location:
  //    Edge geo header -> Browser timezone hint -> Accept-Language -> Default (IN)
  let detectedRegion: RegionCode = "IN";
  let autoSource: "geo" | "timezone" | "locale" | "default" = "default";

  const geoCandidate = (
    input.vercelCountry ||
    input.cloudflareCountry ||
    ""
  ).toUpperCase();
  const tzCandidate = input.tzRegion?.toUpperCase();

  if (isValidRegion(geoCandidate)) {
    detectedRegion = geoCandidate;
    autoSource = "geo";
  } else if (isValidRegion(tzCandidate)) {
    detectedRegion = tzCandidate;
    autoSource = "timezone";
  } else {
    const langRegion = parseAcceptLanguageRegion(input.acceptLanguage);
    if (langRegion) {
      detectedRegion = langRegion;
      autoSource = "locale";
    }
  }

  // 2. Priority order: URL ?region= -> Saved cookie -> Auto-detected location
  const queryCandidate = input.queryRegion?.toUpperCase();
  if (isValidRegion(queryCandidate)) {
    return {
      region: queryCandidate,
      source: "url",
      detectedRegion,
      autoSource,
    };
  }

  const cookieCandidate = input.cookieRegion?.toUpperCase();
  if (isValidRegion(cookieCandidate)) {
    return {
      region: cookieCandidate,
      source: "saved",
      detectedRegion,
      autoSource,
    };
  }

  return {
    region: detectedRegion,
    source: autoSource,
    detectedRegion,
    autoSource,
  };
}
