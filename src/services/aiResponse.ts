import {
  GENERATED_TASK_COUNTS,
  GENERATED_TASK_FIELDS,
  GENERATED_TASK_SCORE_PAIRS,
  GENERATED_TASK_SCORE_RANGES,
  GENERATED_TASK_TYPES,
} from "@/constants/aiResponse";
import { ERROR_MESSAGES } from "@/constants/errorMessages";
import type { GeneratedTask, GeneratedTaskType } from "@/types/aiResponse";

const isGeneratedTaskType = (value: unknown): value is GeneratedTaskType =>
  GENERATED_TASK_TYPES.some((type) => type === value);

export const extractJsonArray = (text: string): unknown[] => {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");

  if (start === -1 || end === -1) {
    throw new Error(ERROR_MESSAGES.ai.invalidJsonArray);
  }

  const value = JSON.parse(cleaned.slice(start, end + 1));
  if (!Array.isArray(value)) {
    throw new Error(ERROR_MESSAGES.ai.invalidJsonArray);
  }
  return value;
};

const isGeneratedTask = (value: unknown): value is GeneratedTask => {
  if (!value || typeof value !== "object") return false;

  const task = value as Record<string, unknown>;
  const keys = Object.keys(task);
  if (
    keys.length !== GENERATED_TASK_FIELDS.length ||
    !keys.every((key) => GENERATED_TASK_FIELDS.some((field) => field === key)) ||
    typeof task.task !== "string" ||
    task.task.trim().length === 0 ||
    !isGeneratedTaskType(task.type)
  ) {
    return false;
  }

  const range = GENERATED_TASK_SCORE_RANGES[task.type];
  return (
    typeof task.reward === "number" &&
    Number.isInteger(task.reward) &&
    task.reward >= range.reward[0] &&
    task.reward <= range.reward[1] &&
    typeof task.penalty === "number" &&
    Number.isInteger(task.penalty) &&
    task.penalty >= range.penalty[0] &&
    task.penalty <= range.penalty[1] &&
    GENERATED_TASK_SCORE_PAIRS[task.type].some(
      ([reward, penalty]) =>
        task.reward === reward && task.penalty === penalty,
    )
  );
};

export const validateGeneratedTasks = (
  value: unknown[],
): GeneratedTask[] => {
  if (!value.every(isGeneratedTask)) {
    throw new Error(ERROR_MESSAGES.ai.invalidGeneratedTask);
  }

  const tasks = value as GeneratedTask[];
  const counts = tasks.reduce(
    (result, task) => {
      result[task.type] += 1;
      return result;
    },
    { nonNegotiable: 0, goal: 0, generated: 0 },
  );

  if (
    counts.nonNegotiable !== GENERATED_TASK_COUNTS.nonNegotiable ||
    counts.goal !== GENERATED_TASK_COUNTS.goal ||
    counts.generated < GENERATED_TASK_COUNTS.generatedMin ||
    counts.generated > GENERATED_TASK_COUNTS.generatedMax
  ) {
    throw new Error(
      ERROR_MESSAGES.ai.invalidTaskCounts(counts, GENERATED_TASK_COUNTS),
    );
  }

  const uniqueTasks = new Set(
    tasks.map((task) => task.task.trim().toLowerCase()),
  );
  if (uniqueTasks.size !== tasks.length) {
    throw new Error(ERROR_MESSAGES.ai.duplicateTasks);
  }

  return tasks;
};
