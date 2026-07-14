import { sourceCatalog } from "@/data/sources";
import { SourceRef } from "@/lib/analysis-types";
import { PhilosophicalDirection } from "@/lib/philosophical-directions";

export type Category = "freedom" | "meaning" | "ethics" | "general";

export function getSourcesForDirection(
  direction: PhilosophicalDirection | undefined,
  limit = 3,
): SourceRef[] {
  if (!direction) return [];

  return sourceCatalog
    .filter((item) => item.direction === direction)
    .slice(0, limit)
    .map((item) => ({
      id: item.id,
      editorialRole: item.editorialRole,
      title: item.title,
      author: item.author,
      why: item.recommendationRationale,
      originalYear: item.originalYear,
      sourceType: item.sourceType,
      descriptionSourceBased: item.descriptionSourceBased,
      editorialDifference: item.editorialDifference,
      sourceUrl: item.sourceUrl,
      coverUrl: item.coverUrl,
      coverSourceUrl: item.coverSourceUrl,
      coverAlt: item.coverAlt,
      coverFallback: item.coverFallback,
      limitations: item.limitations,
      confidence: item.confidence,
    }));
}
