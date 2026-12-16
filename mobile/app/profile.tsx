import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { fetchProfile } from "@/lib/api";
import { isConfigured } from "@/lib/supabase";
import type { Profile } from "@/lib/types";

export default function ProfileScreen() {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    void fetchProfile("u_demo").then(setProfile);
  }, []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 20, gap: 12 }}>
      <View style={styles.avatar}><Text style={{ color: "#fff", fontSize: 24, fontWeight: "700" }}>DU</Text></View>
      <Text style={styles.name}>{profile?.name ?? "Demo User"}</Text>
      <Text style={styles.meta}>@{profile?.username ?? "demo"} · {profile?.bio ?? "Mobile demo"}</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Backend</Text>
        <Text style={styles.meta}>{isConfigured ? "Connected to Supabase" : "Demo data (set EXPO_PUBLIC_SUPABASE_URL to connect)"}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Same account as web</Text>
        <Text style={styles.meta}>Sign in with Supabase Auth to share the feed, follows and messages with the Next.js app.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8FAFC" },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#0EA5E9", alignItems: "center", justifyContent: "center" },
  name: { fontSize: 22, fontWeight: "800", color: "#0A0A0B" },
  meta: { color: "#6E6E73", fontSize: 13 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#E2E8F0", gap: 4 },
  cardTitle: { fontWeight: "700", color: "#0A0A0B" },
});
