import { extractJsonArray } from "@/services/aiResponse";
import { ERROR_MESSAGES } from "@/constants/errorMessages";
export type { GeneratedTask } from "@/types/aiResponse";

export const isOnlineAIReady = async (): Promise<boolean> => {
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
  if (!apiKey) return false;

  const baseUrl = (
    process.env.EXPO_PUBLIC_OPENAI_BASE_URL || "https://api.openai.com/v1"
  ).replace(/\/$/, "");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${baseUrl}/models`, {
      method: "GET",
      signal: controller.signal,
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
};

export const generateTasksOnline = async (
  prompt: string,
): Promise<unknown[]> => {
  const baseUrl = (
    process.env.EXPO_PUBLIC_OPENAI_BASE_URL || "https://api.openai.com/v1"
  ).replace(/\/$/, "");
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
  if (!apiKey) throw new Error(ERROR_MESSAGES.ai.openAIApiKeyMissing);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.EXPO_PUBLIC_OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok)
      throw new Error(ERROR_MESSAGES.ai.onlineRequestFailed(response.status));

    const result = await response.json();
    const content = result?.choices?.[0]?.message?.content;
    if (typeof content !== "string")
      throw new Error(ERROR_MESSAGES.ai.onlineResponseMissingText);

    return extractJsonArray(content);
  } finally {
    clearTimeout(timeout);
  }
};
