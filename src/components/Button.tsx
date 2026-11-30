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
  disabled?: boolean;
}

const Button = ({ style, text, onPress, disabled = false }: ButtonProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={styles.pressable}
      onPress={onPress}
    >
      <Text style={[styles.button, disabled && styles.disabled, style]}>{text}</Text>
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
  disabled: {
    backgroundColor: COLORS.secondary,
    color: COLORS.tertiarty,
    opacity: 0.6,
  },
});

export default Button;
