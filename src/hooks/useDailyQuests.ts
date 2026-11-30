import { getProfile } from "@/database/profile";
import {
  completeTodoAndAwardPoints,
  getOpenTodos,
  hasTodosForDate,
} from "@/database/todo";
import type { Todo } from "@/types/todo";
import { getRewardPointsForUser } from "@/database/rewards";
import { ERROR_MESSAGES } from "@/constants/errorMessages";
import {
  generateAndSaveDailyQuests,
  getLocalDateKey,
} from "@/services/dailyQuests";
import { useCommonStore } from "@/store/useCommonStore";
import { useProfileStore } from "@/store/useProfileStore";
import { GoogleGenAI } from "@google/genai";
import { useNetworkState } from "expo-network";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";

export const useDailyQuests = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [rewardPoints, setRewardPoints] = useState(0);
  const [isGenerating, setIsGenerating] = useState(true);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const generationInProgress = useRef(false);
  const retryRequested = useRef(false);
  const initialCheckDone = useRef(false);
  const ensureDailyTodosRef = useRef<() => Promise<void>>(async () => {});
  const networkState = useNetworkState();
  const isOnline =
    networkState.isConnected === true &&
    networkState.isInternetReachable !== false;
  const setHasNetwork = useCommonStore((state) => state.setHasNetwork);
  const { name, goals, wants, nonNegotiables } = useProfileStore(
    (state) => state,
  );
  const googleAi = useMemo(
    () =>
      new GoogleGenAI({
        apiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY,
      }),
    [],
  );

  const refreshOpenTodos = useCallback(async () => {
    setTodos(await getOpenTodos());
  }, []);

  const refreshRewardPoints = useCallback(async () => {
    const profile = await getProfile();
    setRewardPoints(
      profile
        ? await getRewardPointsForUser({
            userId: profile.id,
            userName: profile.name,
          })
        : 0,
    );
  }, []);

  const ensureDailyTodos = useCallback(async () => {
    if (generationInProgress.current) {
      retryRequested.current = true;
      return;
    }

    generationInProgress.current = true;
    setIsGenerating(true);

    try {
      const today = getLocalDateKey(new Date());
      await refreshOpenTodos();
      await refreshRewardPoints();

      if (await hasTodosForDate(today)) {
        setIsError(false);
        setErrorMessage("");
        return;
      }

      if (!isOnline) {
        setErrorMessage(ERROR_MESSAGES.quests.offline);
        setIsError(true);
        return;
      }

      await generateAndSaveDailyQuests(googleAi, {
        name,
        goals,
        wants,
        nonNegotiables,
      });
      await refreshOpenTodos();
      await refreshRewardPoints();
      setIsError(false);
      setErrorMessage("");
    } catch (error) {
      console.error("Daily quest generation failed:", error);
      setErrorMessage(ERROR_MESSAGES.quests.generationFailed);
      setIsError(true);
    } finally {
      generationInProgress.current = false;
      setIsGenerating(false);
      if (retryRequested.current) {
        retryRequested.current = false;
        setTimeout(() => {
          void ensureDailyTodosRef.current();
        }, 0);
      }
    }
  }, [
    goals,
    googleAi,
    isOnline,
    name,
    nonNegotiables,
    refreshRewardPoints,
    refreshOpenTodos,
    wants,
  ]);

  useEffect(() => {
    ensureDailyTodosRef.current = ensureDailyTodos;
  }, [ensureDailyTodos]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      initialCheckDone.current = true;
      void ensureDailyTodos();
    }, 0);
    return () => clearTimeout(timeout);
  }, [ensureDailyTodos]);

  useEffect(() => {
    setHasNetwork(isOnline);
    if (!isOnline || !initialCheckDone.current) return;

    const timeout = setTimeout(() => {
      void ensureDailyTodos();
    }, 0);
    return () => clearTimeout(timeout);
  }, [ensureDailyTodos, isOnline, setHasNetwork]);

  useEffect(() => {
    const appStateSubscription = AppState.addEventListener(
      "change",
      (state) => {
        if (state === "active") {
          void ensureDailyTodos();
        }
      },
    );

    return () => appStateSubscription.remove();
  }, [ensureDailyTodos]);

  const completeTodo = useCallback(async (todo: Todo): Promise<boolean> => {
    try {
      setRewardPoints(await completeTodoAndAwardPoints(todo.id));
      setTodos((currentTodos) =>
        currentTodos.filter((currentTodo) => currentTodo.id !== todo.id),
      );
      return true;
    } catch (error) {
      console.error("Failed to complete quest:", error);
      setErrorMessage(ERROR_MESSAGES.quests.completionFailed);
      setIsError(true);
      return false;
    }
  }, []);

  const clearError = useCallback(() => {
    setIsError(false);
    setErrorMessage("");
  }, []);

  return {
    todos,
    isGenerating,
    isError,
    errorMessage,
    rewardPoints,
    retry: ensureDailyTodos,
    completeTodo,
    clearError,
  };
};
