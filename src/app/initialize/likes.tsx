import BackButton from "@/components/BackButton";
import Button from "@/components/Button";
import Container from "@/components/Container";
import Input from "@/components/Input";
import Typography from "@/components/Typography";
import { useRouter } from "expo-router";
import { StyleSheet } from "react-native";

const LikesSection = () => {
  const router = useRouter();

  return (
    <Container style={styles.container}>
      <BackButton />
      <Typography
        style={styles.typography}
        variant="primary"
        text="WHAT DO YOU USUALLY LIKE OR WANT?"
      />
      <Input
        accessibilityLabel="What you usually like or want"
        multiline
        placeholder="Tell us what you like or want"
        style={styles.input}
        textAlignVertical="top"
      />
      <Button
        text="NEXT"
        onPress={() => router.push("/initialize/non-negotiables")}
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

export default LikesSection;
