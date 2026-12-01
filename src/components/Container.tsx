import { COLORS, PADDING } from "@/constants/theme";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

type ContainerProps = {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

const Container = ({ style, children }: ContainerProps) => {
  return <View style={[styles.container, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    padding: PADDING.one,
    backgroundColor: COLORS.primary,
    color: COLORS.tertiarty,
  },
});

export default Container;
