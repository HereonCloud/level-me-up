import Button from "@/components/Button";
import Container from "@/components/Container";
import Input from "@/components/Input";
import Typography from "@/components/Typography";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

const NameSection = () => {
  const router = useRouter();

  return (
    <Container style={styles.container}>
      <View style={styles.backButtonSpace} />
      <Typography
        style={styles.typography}
        variant="primary"
        text="WHAT IS YOUR PLAYER NAME?"
      />
      <Input placeholder="Enter your player name" />
      <Button text="NEXT" onPress={() => router.push("/initialize/likes")} />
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
