import { COLORS } from "@/constants/theme";
import { StyleSheet, Text, TextProps } from "react-native";

interface TypographyProps extends TextProps {
  text?: String;
  variant: "primary" | "secondary";
}

const Typography = ({
  style,
  text,
  variant = "secondary",
  ...props
}: TypographyProps) => {
  return (
    <Text style={[styles.text, variantStyles[variant], style]} {...props}>
      {text}
    </Text>
  );
};

const variantStyles = {
  primary: { fontFamily: "game", fontSize: 32, fontWeight: "normal" },
  secondary: { fontFamily: "Inter" },
} as const;

const styles = StyleSheet.create({
  text: {
    color: COLORS.white,
  },
});

export default Typography;
