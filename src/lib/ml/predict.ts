import modelJson from "./rf_model.json";
import type { ConfidenceTier, MLPrediction } from "@/lib/types";

interface TreeNodeData {
  cl: number[];
  cr: number[];
  f: number[];
  th: number[];
  p: number[];
}

interface RFModelArtifact {
  features: string[];
  mean: number[];
  scale: number[];
  n_estimators: number;
  trees: TreeNodeData[];
}

const model = modelJson as RFModelArtifact;

export interface FeatureInput {
  videoAgeDays: number;
  titleLen: number;
  titleWordCount: number;
  tagCount: number;
}

export function getConfidenceTier(confidencePct: number): ConfidenceTier {
  if (confidencePct >= 90) return "Very High";
  if (confidencePct >= 75) return "High";
  if (confidencePct >= 50) return "Medium";
  if (confidencePct >= 25) return "Low";
  return "Very Low";
}

/**
 * Pure TypeScript Random Forest inference matching scikit-learn's
 * StandardScaler + RandomForestClassifier.predict_proba (float32 tree thresholds).
 */
export function predictGrowth(input: FeatureInput): MLPrediction {
  const raw = [
    input.videoAgeDays,
    input.titleLen,
    input.titleWordCount,
    input.tagCount,
  ];

  // Match sklearn's internal float32 casting before tree threshold comparisons
  const scaled = raw.map((val, idx) =>
    Math.fround((val - model.mean[idx]) / model.scale[idx])
  );

  let probSum = 0;
  for (let i = 0; i < model.trees.length; i++) {
    const tree = model.trees[i];
    let node = 0;
    while (tree.cl[node] !== -1) {
      const feat = tree.f[node];
      if (scaled[feat] <= tree.th[node]) {
        node = tree.cl[node];
      } else {
        node = tree.cr[node];
      }
    }
    probSum += tree.p[node];
  }

  const probability = probSum / model.n_estimators;
  const confidencePct = Number((probability * 100).toFixed(1));

  return {
    probability,
    confidencePct,
    label: probability >= 0.5 ? "High" : "Low",
    confidenceTier: getConfidenceTier(confidencePct),
  };
}

const FEATURE_LABELS: Record<string, string> = {
  video_age_days: "Video Age (Days)",
  title_len: "Title Length (Chars)",
  title_word_count: "Title Word Count",
  tag_count: "Tag Density",
};

function computeTreeSplitImportances() {
  const counts = new Array<number>(model.features.length).fill(0);
  let total = 0;

  for (const tree of model.trees) {
    for (let i = 0; i < tree.cl.length; i++) {
      if (tree.cl[i] !== -1 && tree.f[i] >= 0) {
        counts[tree.f[i]] += 1;
        total += 1;
      }
    }
  }

  return model.features
    .map((key, idx) => ({
      feature: key,
      label: FEATURE_LABELS[key] ?? key,
      sharePct: total > 0 ? Number(((counts[idx] / total) * 100).toFixed(1)) : 25,
      splits: counts[idx],
    }))
    .sort((a, b) => b.sharePct - a.sharePct);
}

export const MODEL_METADATA = {
  algorithm: "Random Forest Classifier",
  nEstimators: model.n_estimators,
  features: model.features,
  featureImportances: computeTreeSplitImportances(),
  trainingBaseline: {
    videoAgeDaysMean: Number(model.mean[0].toFixed(2)),
    titleLenMean: Number(model.mean[1].toFixed(1)),
    titleWordCountMean: Number(model.mean[2].toFixed(1)),
    tagCountMean: Number(model.mean[3].toFixed(1)),
  },
};
