export type GeneratedTask = {
  task: string;
  type: "nonNegotiable" | "goal" | "generated";
  reward: number;
  penalty: number;
};

export const extractJsonArray = (text: string): unknown[] => {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");

  if (start === -1 || end === -1) {
    throw new Error("The AI did not return a JSON array");
  }

  const value = JSON.parse(cleaned.slice(start, end + 1));
  if (!Array.isArray(value)) {
    throw new Error("The AI did not return a JSON array");
  }
  return value;
};

const isGeneratedTask = (value: unknown): value is GeneratedTask => {
  if (!value || typeof value !== "object") return false;

  const task = value as Record<string, unknown>;
  const keys = Object.keys(task);
  if (
    keys.length !== 4 ||
    !keys.every((key) =>
      ["task", "type", "reward", "penalty"].includes(key),
    ) ||
    typeof task.task !== "string" ||
    task.task.trim().length === 0 ||
    (task.type !== "nonNegotiable" &&
      task.type !== "goal" &&
      task.type !== "generated")
  ) {
    return false;
  }

  const scoreRanges = {
    nonNegotiable: { reward: [15, 40], penalty: [8, 20] },
    goal: { reward: [8, 14], penalty: [3, 7] },
    generated: { reward: [3, 7], penalty: [0, 3] },
  } as const;
  const range = scoreRanges[task.type];
  const scorePairs = {
    nonNegotiable: [[15, 8], [25, 14], [40, 20]],
    goal: [[8, 3], [11, 5], [14, 7]],
    generated: [[3, 0], [5, 1], [7, 3]],
  } as const;

  return (
    typeof task.reward === "number" &&
    Number.isInteger(task.reward) &&
    task.reward >= range.reward[0] &&
    task.reward <= range.reward[1] &&
    typeof task.penalty === "number" &&
    Number.isInteger(task.penalty) &&
    task.penalty >= range.penalty[0] &&
    task.penalty <= range.penalty[1] &&
    scorePairs[task.type].some(
      ([reward, penalty]) =>
        task.reward === reward && task.penalty === penalty,
    )
  );
};

export const validateGeneratedTasks = (
  value: unknown[],
): GeneratedTask[] => {
  if (!value.every(isGeneratedTask)) {
    throw new Error("One or more tasks do not match the Task interface");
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
    counts.nonNegotiable !== 3 ||
    counts.goal !== 5 ||
    counts.generated > 10
  ) {
    throw new Error(
      `Invalid task counts: expected 3 nonNegotiable, 5 goal, and 0-10 generated; received ${counts.nonNegotiable}/${counts.goal}/${counts.generated}`,
    );
  }

  const uniqueTasks = new Set(
    tasks.map((task) => task.task.trim().toLowerCase()),
  );
  if (uniqueTasks.size !== tasks.length) {
    throw new Error("The generated tasks contain duplicates");
  }

  return tasks;
};
