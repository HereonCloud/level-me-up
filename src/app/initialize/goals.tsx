import BackButton from "@/components/BackButton";
import Button from "@/components/Button";
import Container from "@/components/Container";
import Input from "@/components/Input";
import Typography from "@/components/Typography";
import { useProfileStore } from "@/store/useProfileStore";
import { useRouter } from "expo-router";
import { StyleSheet } from "react-native";

const GoalsSection = () => {
  const router = useRouter();
  const { goals, setGoals } = useProfileStore((state) => state);

  const continueToNext = () => {
    const trimmedGoals = goals.trim();
    if (!trimmedGoals) return;
    setGoals(trimmedGoals);
    router.push("/quest");
  };

  return (
    <Container style={styles.container}>
      <BackButton />
      <Typography
        style={styles.typography}
        variant="primary"
        text="WHAT ARE YOUR GOALS?"
      />
      <Input
        accessibilityLabel="Your goals"
        multiline
        onChangeText={setGoals}
        placeholder="Tell us about your goals"
        style={styles.input}
        textAlignVertical="top"
        value={goals}
      />
      <Button
        disabled={!goals.trim()}
        text="GENERATE TO DO LIST"
        onPress={continueToNext}
      />
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  typography: {
    textAlign: "center",
  },
  input: {
    minHeight: 120,
  },
});

export default GoalsSection;
