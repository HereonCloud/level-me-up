import {
  GENERATE_PROFILE_PROMPT,
  GENERATE_TO_DO_LIST,
} from "@/constants/prompts";
import {
  getProfile,
  saveProfile,
} from "@/database/profile";
import { saveDailyTodosIfMissing } from "@/database/todo";
import {
  extractJsonArray,
  validateGeneratedTasks,
} from "@/services/aiResponse";
import { ERROR_MESSAGES } from "@/constants/errorMessages";
import type { GeneratedProfile, QuestProfileInput } from "@/types/profile";
import type { NewTodo } from "@/types/todo";
import type { GoogleGenAI } from "@google/genai";

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

export const getLocalDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

const getProfileText = async (
  googleAi: GoogleGenAI,
  profileInput: QuestProfileInput,
): Promise<string> => {
  const savedProfile = await getProfile();
  if (savedProfile) return JSON.stringify(savedProfile);

  const response = await googleAi.interactions.create({
    model: "gemini-4-hydrogen",
    input: GENERATE_PROFILE_PROMPT(
      profileInput.name,
      profileInput.goals,
      profileInput.wants,
      profileInput.nonNegotiables,
    ),
  });

  if (response.status !== "completed" || !response.output_text) {
    throw new Error(ERROR_MESSAGES.ai.incompleteProfile);
  }

  const profile: unknown = JSON.parse(response.output_text);
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
    throw new Error(ERROR_MESSAGES.ai.invalidProfile);
  }

  const candidate = profile as Record<string, unknown>;
  if (
    typeof candidate.name !== "string" ||
    !isStringArray(candidate.goals) ||
    !isStringArray(candidate.wants) ||
    !isStringArray(candidate.nonNegotiables)
  ) {
    throw new Error(ERROR_MESSAGES.ai.invalidProfile);
  }

  const generatedProfile: GeneratedProfile = {
    name: candidate.name,
    goals: candidate.goals,
    wants: candidate.wants,
    nonNegotiables: candidate.nonNegotiables,
  };
  await saveProfile(generatedProfile);
  return response.output_text;
};

export const generateAndSaveDailyQuests = async (
  googleAi: GoogleGenAI,
  profileInput: QuestProfileInput,
): Promise<boolean> => {
  const profile = await getProfileText(googleAi, profileInput);
  const response = await googleAi.interactions.create({
    model: "gemini-4-hydrogen",
    input: GENERATE_TO_DO_LIST(profile),
  });

  if (response.status !== "completed" || !response.output_text) {
    throw new Error(ERROR_MESSAGES.ai.incompleteTodoList);
  }

  const generatedTasks = validateGeneratedTasks(
    extractJsonArray(response.output_text),
  );
  const createdAt = new Date();
  const expirationDate = new Date(createdAt);
  expirationDate.setHours(23, 59, 59, 999);
  const todos: NewTodo[] = generatedTasks.map((task) => ({
    description: task.task,
    reward: task.reward,
    penalty: task.penalty,
    type: task.type === "goal" ? "goals" : task.type,
    creationDate: createdAt.toISOString(),
    expirationDate: expirationDate.toISOString(),
  }));

  return saveDailyTodosIfMissing(getLocalDateKey(createdAt), todos);
};
