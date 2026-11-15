import { Redirect } from "expo-router";
import { useState } from "react";

const HomeScreen = () => {
  const [loggedIn, setIsLoggedIn] = useState(false);

  if (!loggedIn) {
    return <Redirect href={"/initialize"} />;
  }
};

export default HomeScreen;
