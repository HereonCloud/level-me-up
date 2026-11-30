import type { GeneratedTaskCounts } from "@/types/aiResponse";

export const ERROR_MESSAGES = {
  ai: {
    invalidJsonArray: "The AI did not return a JSON array",
    invalidGeneratedTask: "One or more tasks do not match the Task interface",
    invalidTaskCounts: (
      counts: GeneratedTaskCounts,
      expected: {
        nonNegotiable: number;
        goal: number;
        generatedMin: number;
        generatedMax: number;
      },
    ) =>
      `Invalid task counts: expected ${expected.nonNegotiable} nonNegotiable, ${expected.goal} goal, and ${expected.generatedMin}-${expected.generatedMax} generated; received ${counts.nonNegotiable}/${counts.goal}/${counts.generated}`,
    duplicateTasks: "The generated tasks contain duplicates",
    incompleteProfile: "The AI did not return a completed user profile.",
    invalidProfile: "The AI returned an invalid user profile.",
    incompleteTodoList: "The AI did not return a completed to-do list.",
    openAIApiKeyMissing: "EXPO_PUBLIC_OPENAI_API_KEY is not configured",
    onlineRequestFailed: (status: number) =>
      `Online AI request failed with status ${status}`,
    onlineResponseMissingText: "Online AI returned no text content",
  },
  quests: {
    offline: "Connect to the internet to generate today's quests.",
    generationFailed:
      "Could not generate today's quests. Tap retry to try again.",
    completionFailed: "Couldn't complete this quest. Please try again.",
  },
} as const;
