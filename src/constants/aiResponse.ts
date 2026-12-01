export const GENERATED_TASK_FIELDS = [
  "task",
  "type",
  "reward",
  "penalty",
] as const;

export const GENERATED_TASK_TYPES = [
  "nonNegotiable",
  "goal",
  "generated",
] as const;

export const GENERATED_TASK_COUNTS = {
  nonNegotiable: 3,
  goal: 5,
  generatedMin: 0,
  generatedMax: 10,
} as const;

export const GENERATED_TASK_SCORE_RANGES = {
  nonNegotiable: { reward: [15, 40], penalty: [8, 20] },
  goal: { reward: [8, 14], penalty: [3, 7] },
  generated: { reward: [3, 7], penalty: [0, 3] },
} as const;

export const GENERATED_TASK_SCORE_PAIRS = {
  nonNegotiable: [[15, 8], [25, 14], [40, 20]],
  goal: [[8, 3], [11, 5], [14, 7]],
  generated: [[3, 0], [5, 1], [7, 3]],
} as const;
