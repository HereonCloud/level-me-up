import { DefaultTheme, Stack, ThemeProvider } from "expo-router";

const InitializeLayout = () => {
  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}></Stack>
    </ThemeProvider>
  );
};

export default InitializeLayout;
