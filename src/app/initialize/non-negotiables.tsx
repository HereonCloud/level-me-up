import BackButton from "@/components/BackButton";
import Button from "@/components/Button";
import Container from "@/components/Container";
import Input from "@/components/Input";
import Typography from "@/components/Typography";
import { useRouter } from "expo-router";
import { StyleSheet } from "react-native";

const NonNegotiablesSection = () => {
  const router = useRouter();

  return (
    <Container style={styles.container}>
      <BackButton />
      <Typography
        style={styles.typography}
        variant="primary"
        text="WHAT ARE YOUR NON-NEGOTIABLES?"
      />
      <Input
        accessibilityLabel="Your non-negotiables"
        multiline
        placeholder="Tell us your non-negotiables"
        style={styles.input}
        textAlignVertical="top"
      />
      <Button
        text="NEXT"
        onPress={() => router.push("/initialize/goals")}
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

export default NonNegotiablesSection;
