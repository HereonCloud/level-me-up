import { COLORS, PADDING } from "@/constants/theme";
import { StyleSheet, TextInput, TextInputProps } from "react-native";

interface InputProps extends TextInputProps {}

const Input = ({ style, ...props }: InputProps) => {
  return (
    <TextInput
      placeholderTextColor="#808080"
      style={[styles.input, style]}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    backgroundColor: COLORS.white,
    borderColor: "none",
    borderRadius: 8,
    width: "100%",
    padding: PADDING.half / 2,
    fontFamily: "Inter",
    fontSize: 20,
  },
});

export default Input;
