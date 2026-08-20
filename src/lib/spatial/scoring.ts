import { QUALITY_WEIGHTS } from "@/lib/config/metrics";
import type { GridMetrics } from "@/types/analysis";

const normalize = (values: number[]): number[] => {
  const finiteValues = values.filter(Number.isFinite);
  if (finiteValues.length === 0) return values.map(() => 0);

  const minimum = Math.min(...finiteValues);
  const maximum = Math.max(...finiteValues);
  if (maximum === minimum) {
    return values.map((value) => (value > 0 ? 0.5 : 0));
  }

  return values.map((value) => (value - minimum) / (maximum - minimum));
};

export interface NormalizedMetrics {
  normalizedRoadDensity: number;
  normalizedIntersectionDensity: number;
  normalizedContributorCount: number;
  normalizedRecency: number;
}

export const normalizeGridMetrics = (
  metrics: GridMetrics[],
): NormalizedMetrics[] => {
  const roadDensity = normalize(metrics.map((metric) => metric.roadDensity));
  const intersectionDensity = normalize(
    metrics.map((metric) => metric.intersectionDensity),
  );
  const contributorCount = normalize(
    metrics.map((metric) => metric.contributorCount),
  );
  const editAges = normalize(
    metrics.map((metric) => metric.averageDaysSinceEdit ?? Number.NaN),
  );

  return metrics.map((metric, index) => ({
    normalizedRoadDensity: roadDensity[index],
    normalizedIntersectionDensity: intersectionDensity[index],
    normalizedContributorCount: contributorCount[index],
    normalizedRecency:
      metric.averageDaysSinceEdit === null ? 0 : 1 - editAges[index],
  }));
};

export const scoreGridMetrics = (metrics: GridMetrics[]): GridMetrics[] => {
  const normalized = normalizeGridMetrics(metrics);

  return metrics.map((metric, index) => {
    const inputs = normalized[index];

    /*
     * This heuristic is only for MVP visualization. It is not a scientifically
     * validated completeness measure. The thesis implementation will replace
     * it with an unsupervised machine-learning approach.
     */
    const qualityScore =
      (inputs.normalizedRoadDensity * QUALITY_WEIGHTS.roadDensity +
        inputs.normalizedIntersectionDensity * QUALITY_WEIGHTS.intersections +
        inputs.normalizedContributorCount * QUALITY_WEIGHTS.contributors +
        inputs.normalizedRecency * QUALITY_WEIGHTS.recency) *
      100;

    return { ...metric, qualityScore: Math.round(qualityScore) };
  });
};
