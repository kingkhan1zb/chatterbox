import { useEffect, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { fetchMessages, sendMessage, subscribeToMessages } from "@/lib/api";
import type { Message } from "@/lib/types";

const ME = "u_demo";

export default function MessagesScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const list = useRef<FlatList<Message>>(null);

  useEffect(() => {
    void fetchMessages("conv_1").then(setMessages);
    const channel = subscribeToMessages("conv_1", (m) => setMessages((prev) => [...prev.filter((x) => x.id !== m.id), m]));
    return () => channel.unsubscribe();
  }, []);

  async function send() {
    if (!draft.trim()) return;
    const content = draft.trim();
    setDraft("");
    setMessages((prev) => [...prev, { id: `local_${Date.now()}`, conversation_id: "conv_1", sender_id: ME, content, created_at: new Date().toISOString(), read_by: [ME] }]);
    await sendMessage("conv_1", ME, content);
  }

  return (
    <View style={styles.screen}>
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.sender_id === ME ? styles.mine : styles.theirs]}>
            <Text style={{ color: item.sender_id === ME ? "#fff" : "#0A0A0B" }}>{item.content}</Text>
          </View>
        )}
      />
      <View style={styles.composer}>
        <TextInput value={draft} onChangeText={setDraft} placeholder="Message…" style={styles.input} accessibilityLabel="Message" />
        <Pressable onPress={send} style={styles.send} accessibilityRole="button"><Text style={{ color: "#fff", fontWeight: "700" }}>Send</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8FAFC" },
  bubble: { maxWidth: "80%", borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  mine: { alignSelf: "flex-end", backgroundColor: "#0EA5E9", borderBottomRightRadius: 4 },
  theirs: { alignSelf: "flex-start", backgroundColor: "#fff", borderWidth: 1, borderColor: "#E2E8F0", borderBottomLeftRadius: 4 },
  composer: { flexDirection: "row", gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: "#E2E8F0", backgroundColor: "#fff" },
  input: { flex: 1, borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10 },
  send: { backgroundColor: "#0EA5E9", borderRadius: 999, paddingHorizontal: 18, justifyContent: "center" },
});
