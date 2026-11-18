import BackButton from "@/components/BackButton";
import Button from "@/components/Button";
import Container from "@/components/Container";
import Input from "@/components/Input";
import Typography from "@/components/Typography";
import { COLORS, PADDING } from "@/constants/theme";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { models, useLLMChatSession } from "react-native-executorch";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

const ChatSection = () => {
  const session = useLLMChatSession(models.llm.LFM2_5_350M.DEFAULT);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const sendMessage = async () => {
    const text = draft.trim();
    if (!text || !session.isReady || !session.sendMessage || isGenerating)
      return;

    setDraft("");
    setIsGenerating(true);
    setMessages((current) => [
      ...current,
      { role: "user", text },
      { role: "assistant", text: "" },
    ]);

    try {
      await session.sendMessage(text, (token) => {
        setMessages((current) => {
          const next = [...current];
          const last = next[next.length - 1];
          if (last?.role === "assistant") {
            next[next.length - 1] = { ...last, text: last.text + token };
          }
          return next;
        });
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to generate a response.";
      setMessages((current) => [
        ...current,
        { role: "assistant", text: `Error: ${message}` },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const status = session.error
    ? `Model error: ${session.error.message}`
    : session.isReady
      ? "Model ready"
      : `Loading model... ${Math.round(session.downloadProgress)}%`;

  return (
    <Container style={styles.container}>
      <BackButton />
      <Typography
        style={styles.typography}
        variant="primary"
        text="CHAT WITH YOUR AI COACH"
      />

      <View style={styles.statusRow}>
        {!session.isReady && !session.error ? (
          <ActivityIndicator color={COLORS.accent} />
        ) : null}
        <Text style={styles.status}>{status}</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.chatArea}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((message, index) => (
            <View
              key={`${message.role}-${index}`}
              style={[
                styles.message,
                message.role === "user"
                  ? styles.userMessage
                  : styles.assistantMessage,
              ]}
            >
              <Text style={styles.messageText}>{message.text}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.composer}>
          <Input
            accessibilityLabel="Chat message"
            editable={!isGenerating}
            onChangeText={setDraft}
            onSubmitEditing={sendMessage}
            placeholder="Ask your AI coach..."
            returnKeyType="send"
            style={styles.input}
            value={draft}
          />
          <Button text={isGenerating ? "..." : "SEND"} onPress={sendMessage} />
        </View>
      </KeyboardAvoidingView>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  typography: {
    textAlign: "center",
  },
  statusRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    minHeight: 24,
  },
  status: {
    color: COLORS.tertiarty,
    fontFamily: "Inter",
  },
  chatArea: {
    flex: 1,
    width: "100%",
  },
  messages: {
    gap: 10,
    paddingBottom: 12,
  },
  message: {
    borderRadius: 12,
    maxWidth: "86%",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: COLORS.accent,
  },
  assistantMessage: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.secondary,
  },
  messageText: {
    color: COLORS.white,
  },
  composer: {
    gap: 8,
    paddingTop: PADDING.half / 4,
  },
  input: {
    marginBottom: 0,
  },
});

export default ChatSection;
