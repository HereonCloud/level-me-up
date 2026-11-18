import { COLORS, PADDING } from "@/constants/theme";
import {
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
} from "react-native";

interface ButtonProps {
  text: string;
  onPress?: PressableProps["onPress"];
  style?: StyleProp<TextStyle>;
}

const Button = ({ style, text, onPress }: ButtonProps) => {
  return (
    <Pressable style={styles.pressable} onPress={onPress}>
      <Text style={[styles.button, style]}>{text}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pressable: {
    width: "100%",
  },
  button: {
    backgroundColor: COLORS.accent,
    borderColor: "none",
    padding: PADDING.half / 2,
    borderRadius: 8,
    fontFamily: "game",
    fontSize: 24,
    fontWeight: 700,
    textAlign: "center",
  },
});

export default Button;
