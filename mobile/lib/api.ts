import { isConfigured, supabase } from "./supabase";
import type { Conversation, Message, Post, Profile } from "./types";

const demoProfiles: Profile[] = [
  { id: "u_demo", name: "Demo User", username: "demo", bio: "Mobile demo", avatar_color: "#0EA5E9", is_private: false },
  { id: "u_sara", name: "Sara Khan", username: "sara", bio: "Designer", avatar_color: "#EC4899", is_private: false },
];
const demoPosts: Post[] = [
  { id: "p1", author_id: "u_sara", content: "Realtime chat on mobile too ✨", image: null, created_at: new Date().toISOString(), likes: 4, comments: 1 },
  { id: "p2", author_id: "u_demo", content: "Same Supabase backend as the web app.", image: null, created_at: new Date(Date.now() - 3600e3).toISOString(), likes: 2, comments: 0 },
];

export async function fetchFeed(): Promise<Post[]> {
  if (!isConfigured) return demoPosts;
  const { data } = await supabase.from("posts").select("id, author_id, content, image, created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(50);
  return (data ?? []).map((p) => ({ ...p, likes: 0, comments: 0 })) as Post[];
}

export async function fetchProfile(id: string): Promise<Profile | null> {
  if (!isConfigured) return demoProfiles.find((p) => p.id === id) ?? null;
  const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  return (data as Profile | null) ?? null;
}

export async function fetchConversations(me: string): Promise<Conversation[]> {
  if (!isConfigured) return [{ id: "conv_1", member_ids: [me, "u_sara"], updated_at: new Date().toISOString() }];
  const { data } = await supabase.from("conversation_members").select("conversation_id").eq("user_id", me);
  const ids = (data ?? []).map((r) => r.conversation_id as string);
  if (!ids.length) return [];
  const { data: convos } = await supabase.from("conversations").select("id, updated_at").in("id", ids);
  return (convos ?? []).map((c) => ({ id: c.id as string, member_ids: [me], updated_at: c.updated_at as string }));
}

export async function fetchMessages(conversationId: string): Promise<Message[]> {
  if (!isConfigured) return [{ id: "m1", conversation_id: "conv_1", sender_id: "u_sara", content: "Hey from mobile 👋", created_at: new Date().toISOString(), read_by: ["u_sara"] }];
  const { data } = await supabase.from("messages").select("*").eq("conversation_id", conversationId).order("created_at");
  return (data ?? []) as Message[];
}

export async function sendMessage(conversationId: string, senderId: string, content: string): Promise<void> {
  if (!isConfigured) return;
  await supabase.from("messages").insert({ id: `msg_${Date.now()}`, conversation_id: conversationId, sender_id: senderId, content, read_by: [senderId] });
}

export function subscribeToMessages(conversationId: string, onInsert: (m: Message) => void) {
  if (!isConfigured) return { unsubscribe: () => {} };
  const channel = supabase
    .channel(`messages:${conversationId}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` }, (payload) => onInsert(payload.new as Message))
    .subscribe();
  return { unsubscribe: () => void supabase.removeChannel(channel) };
}
