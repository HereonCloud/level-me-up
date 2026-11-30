import Button from "@/components/Button";
import Container from "@/components/Container";
import Typography from "@/components/Typography";
import { COLORS } from "@/constants/theme";
import { useDailyQuests } from "@/hooks/useDailyQuests";
import type { Todo } from "@/database/todo";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const QuestSection = () => {
  const router = useRouter();
  const [isCompleting, setIsCompleting] = useState(false);
  const {
    todos,
    rewardPoints,
    isGenerating,
    isError,
    errorMessage,
    retry,
    completeTodo,
    clearError,
  } = useDailyQuests();
  const isLoading = isGenerating || isCompleting;

  useEffect(() => {
    if (!isError) return;
    Alert.alert("Quest error", errorMessage, [{ text: "OK", onPress: clearError }]);
  }, [clearError, errorMessage, isError]);

  const returnToQuestIndexAfterCompletion = async (todo: Todo) => {
    if (isCompleting) return;

    setIsCompleting(true);
    try {
      if (await completeTodo(todo)) {
        router.replace("/quest");
      }
    } finally {
      setIsCompleting(false);
    }
  };

  const confirmTodoDone = (todo: Todo) => {
    Alert.alert("Complete this quest?", todo.description, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Mark as done",
        onPress: () => {
          void returnToQuestIndexAfterCompletion(todo);
        },
      },
    ]);
  };

  return (
    <Container style={styles.container}>
      <Typography
        style={styles.heading}
        variant="primary"
        text="TODAY’S QUESTS"
      />
      <Text style={styles.rewardPoints}>Reward points: {rewardPoints}</Text>
      {isLoading ? (
        <ActivityIndicator
          accessibilityLabel={
            isCompleting ? "Completing quest" : "Loading quests"
          }
          color={COLORS.accent}
          size="large"
        />
      ) : null}
      {isError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <Pressable
            accessibilityRole="button"
            disabled={isLoading}
            style={styles.retryButton}
            onPress={() => void retry()}
          >
            <Text style={styles.retryText}>RETRY</Text>
          </Pressable>
        </View>
      ) : null}
      {!isLoading && !isError && todos.length === 0 ? (
        <Text style={styles.status}>All quests for today are complete.</Text>
      ) : null}
      {!isGenerating ? (
        <ScrollView
          contentContainerStyle={styles.questList}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {todos.map((todo) => (
            <View key={todo.id} style={styles.questCard}>
              <Text style={styles.questType}>
                {todo.type === "nonNegotiable"
                  ? "NON-NEGOTIABLE"
                  : todo.type === "goals"
                    ? "GOAL"
                    : "GENERATED"}
              </Text>
              <Text style={styles.questDescription}>{todo.description}</Text>
              <Text style={styles.questScore}>
                Reward {todo.reward} · Penalty {todo.penalty}
              </Text>
              <Button
                style={styles.completeButtonText}
                text="MARK DONE"
                disabled={isLoading}
                onPress={() => confirmTodoDone(todo)}
              />
            </View>
          ))}
        </ScrollView>
      ) : null}
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingBottom: 0,
  },
  heading: {
    textAlign: "center",
  },
  status: {
    color: COLORS.tertiarty,
    textAlign: "center",
  },
  rewardPoints: {
    color: COLORS.accent,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  errorContainer: {
    alignItems: "center",
    gap: 8,
  },
  errorText: {
    color: COLORS.tertiarty,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  retryText: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  questList: {
    gap: 12,
    paddingBottom: 24,
  },
  questCard: {
    backgroundColor: COLORS.secondary,
    borderRadius: 12,
    gap: 8,
    padding: 16,
  },
  questType: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: "700",
  },
  questDescription: {
    color: COLORS.white,
    fontSize: 16,
  },
  questScore: {
    color: COLORS.tertiarty,
    fontSize: 12,
  },
  completeButtonText: {
    fontSize: 14,
    fontWeight: "700",
    padding: 8,
  },
});

export default QuestSection;
