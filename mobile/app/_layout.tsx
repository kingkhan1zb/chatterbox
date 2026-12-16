import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Text } from "react-native";

const icon = (glyph: string) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{glyph}</Text>;
  };

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Tabs screenOptions={{ headerStyle: { backgroundColor: "#F8FAFC" }, headerTintColor: "#0A0A0B", tabBarActiveTintColor: "#0EA5E9", tabBarInactiveTintColor: "#6E6E73" }}>
        <Tabs.Screen name="index" options={{ title: "Feed", tabBarIcon: icon("🏠") }} />
        <Tabs.Screen name="messages" options={{ title: "Messages", tabBarIcon: icon("💬") }} />
        <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: icon("👤") }} />
      </Tabs>
    </>
  );
}
