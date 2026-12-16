import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { fetchFeed, fetchProfile } from "@/lib/api";
import type { Post, Profile } from "@/lib/types";

export default function FeedScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile | null>>({});

  useEffect(() => {
    void fetchFeed().then(async (feed) => {
      setPosts(feed);
      const entries = await Promise.all(feed.map(async (p) => [p.author_id, await fetchProfile(p.author_id)] as const));
      setProfiles(Object.fromEntries(entries));
    });
  }, []);

  return (
    <View style={styles.screen}>
      <FlatList
        data={posts}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.author}>{profiles[item.author_id]?.name ?? item.author_id}</Text>
            <Text style={styles.body}>{item.content}</Text>
            <Text style={styles.meta}>❤️ {item.likes} · 💬 {item.comments}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.meta}>Sign in to Supabase to load the shared feed.</Text>}
        refreshControl={undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8FAFC" },
  card: { backgroundColor: "#fff", borderRadius: 18, padding: 14, borderWidth: 1, borderColor: "#E2E8F0" },
  author: { fontWeight: "700", color: "#0A0A0B" },
  body: { marginTop: 6, color: "#1F2937" },
  meta: { marginTop: 8, fontSize: 12, color: "#6E6E73" },
});
