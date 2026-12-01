import { initializeProfileDatabase } from "@/database/profile";
import { initializeRewardsDatabase } from "@/database/rewards";
import { initializeTodoDatabase } from "@/database/todo";
import { initializeTransactionsDatabase } from "@/database/transactions";
import { useFonts } from "expo-font";
import { DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";

const initializeDatabase = async () => {
  await initializeProfileDatabase();
  await initializeTodoDatabase();
  await initializeRewardsDatabase();
  await initializeTransactionsDatabase();
};

const AppLayout = () => {
  const [fontsLoaded] = useFonts({
    game: require("./../../assets/fonts/LowresPixel.otf"),
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SQLiteProvider
      databaseName="level-me-up.db"
      onInit={initializeDatabase}
    >
      <ThemeProvider value={DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }}></Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
};

export default AppLayout;
