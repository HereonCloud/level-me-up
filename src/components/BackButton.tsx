import { COLORS } from "@/constants/theme";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";

const BackButton = () => {
  const router = useRouter();

  return (
    <Pressable
      accessibilityLabel="Go back"
      accessibilityRole="button"
      hitSlop={12}
      onPress={() => router.back()}
      style={styles.button}
    >
      <Text style={styles.icon}>‹</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignSelf: "flex-start",
  },
  icon: {
    color: COLORS.white,
    fontFamily: "Inter",
    fontSize: 48,
    lineHeight: 52,
  },
});

export default BackButton;
