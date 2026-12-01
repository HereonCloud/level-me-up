import Button from "@/components/Button";
import Container from "@/components/Container";
import Typography from "@/components/Typography";
import { getProfile } from "@/database/profile";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";

type Destination = "/initialize" | "/quest";

const HomeScreen = () => {
  const [destination, setDestination] = useState<Destination | null>(null);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    getProfile()
      .then((profile) => {
        if (!isCurrent) return;
        const isLoggedIn = profile !== null;
        setDestination(isLoggedIn ? "/quest" : "/initialize");
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        console.error("Failed to load the saved profile:", error);
        setHasLoadError(true);
      });

    return () => {
      isCurrent = false;
    };
  }, [loadAttempt]);

  const retryLoadDestination = () => {
    setHasLoadError(false);
    setLoadAttempt((attempt) => attempt + 1);
  };

  if (hasLoadError) {
    return (
      <Container>
        <Typography variant="primary" text="UNABLE TO LOAD YOUR PROFILE" />
        <Button text="RETRY" onPress={retryLoadDestination} />
      </Container>
    );
  }

  if (!destination) return null;

  return <Redirect href={destination} />;
};

export default HomeScreen;
