import { useFonts } from "expo-font";
import { DefaultTheme, Stack, ThemeProvider } from "expo-router";

const AppLayout = () => {
  const [fontsLoaded] = useFonts({
    game: require("./../../assets/fonts/LowresPixel.otf"),
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}></Stack>
    </ThemeProvider>
  );
};

export default AppLayout;
