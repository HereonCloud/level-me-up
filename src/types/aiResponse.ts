import { GENERATED_TASK_TYPES } from "@/constants/aiResponse";

export type GeneratedTaskType = (typeof GENERATED_TASK_TYPES)[number];

export type GeneratedTask = {
  task: string;
  type: GeneratedTaskType;
  reward: number;
  penalty: number;
};

export type GeneratedTaskCounts = {
  nonNegotiable: number;
  goal: number;
  generated: number;
};
