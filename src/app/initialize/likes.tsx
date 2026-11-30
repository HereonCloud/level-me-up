import BackButton from "@/components/BackButton";
import Button from "@/components/Button";
import Container from "@/components/Container";
import Input from "@/components/Input";
import Typography from "@/components/Typography";
import { useProfileStore } from "@/store/useProfileStore";
import { useRouter } from "expo-router";
import { StyleSheet } from "react-native";

const LikesSection = () => {
  const router = useRouter();
  const { wants: likes, setWants: setLikes } = useProfileStore(
    (state) => state,
  );

  const continueToNext = () => {
    const trimmedLikes = likes.trim();
    if (!trimmedLikes) return;
    setLikes(trimmedLikes);
    router.push("/initialize/non-negotiables");
  };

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
        onChangeText={setLikes}
        placeholder="Tell us what you like or want"
        style={styles.input}
        textAlignVertical="top"
        value={likes}
      />
      <Button disabled={!likes.trim()} text="NEXT" onPress={continueToNext} />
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
