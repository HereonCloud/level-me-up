import Button from "@/components/Button";
import Container from "@/components/Container";
import Input from "@/components/Input";
import Typography from "@/components/Typography";
import { useProfileStore } from "@/store/useProfileStore";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

const NameSection = () => {
  const router = useRouter();
  const { name, setName } = useProfileStore((state) => state);

  const continueToNext = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    setName(trimmedName);
    router.push("/initialize/likes");
  };

  return (
    <Container style={styles.container}>
      <View style={styles.backButtonSpace} />
      <Typography
        style={styles.typography}
        variant="primary"
        text="WHAT IS YOUR PLAYER NAME?"
      />
      <Input
        onChangeText={setName}
        placeholder="Enter your player name"
        value={name}
      />
      <Button disabled={!name.trim()} text="NEXT" onPress={continueToNext} />
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  backButtonSpace: {
    height: 52,
  },
  typography: {
    textAlign: "center",
  },
});

export default NameSection;
