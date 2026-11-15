import BackButton from "@/components/BackButton";
import Container from "@/components/Container";
import Input from "@/components/Input";
import Typography from "@/components/Typography";
import { StyleSheet } from "react-native";

const GoalsSection = () => {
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
        placeholder="Tell us about your goals"
        style={styles.input}
        textAlignVertical="top"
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
