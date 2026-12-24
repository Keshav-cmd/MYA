// The weights are intentionally centralized. Phase 5 will redistribute missing signals.
export const rankingWeights = {
  topicRelevance: 0.35,
  userInterests: 0.25,
  readingLevel: 0.15,
  pastPreferences: 0.15,
  diversity: 0.1,
} as const;

export const recommendationLimits = {
  target: 8,
  maximum: 10,
} as const;
