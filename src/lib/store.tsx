"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AVATAR_COLORS, POST_GRADIENTS, uid } from "./utils";
import { censor, conversationFor, unreadCount } from "./social";
import type { Conversation, Follow, Message, Notification, Post, User } from "./types";

type State = {
  currentUserId: string | null;
  users: User[];
  posts: Post[];
  follows: Follow[];
  conversations: Conversation[];
  messages: Message[];
  notifications: Notification[];
};

const KEY = "cb.state.v1";
const EMPTY: State = { currentUserId: null, users: [], posts: [], follows: [], conversations: [], messages: [], notifications: [] };

function seedState(): State {
  const now = Date.now();
  const users: User[] = [
    { id: "u_demo", name: "Demo User", username: "demo", bio: "Building things on the web. Coffee-first.", avatarColor: "#0EA5E9", private: false, createdAt: now - 90 * 86_400_000, blocked: [] },
    { id: "u_sara", name: "Sara Khan", username: "sara", bio: "Designer. Loves typography and long walks.", avatarColor: "#EC4899", private: false, createdAt: now - 70 * 86_400_000, blocked: [] },
    { id: "u_ali", name: "Ali Raza", username: "ali", bio: "Backend engineer · Postgres enjoyer.", avatarColor: "#8B5CF6", private: false, createdAt: now - 60 * 86_400_000, blocked: [] },
    { id: "u_maya", name: "Maya Iqbal", username: "maya", bio: "Photographer. Private by default.", avatarColor: "#10B981", private: true, createdAt: now - 40 * 86_400_000, blocked: [] },
  ];
  const posts: Post[] = [
    { id: "p1", authorId: "u_sara", content: "Shipped a new design system today. 42 components, one token file, zero regrets. ✨", gradient: POST_GRADIENTS[0], createdAt: now - 40 * 60_000, likedBy: ["u_demo", "u_ali"], comments: [{ id: "c1", authorId: "u_ali", content: "The spacing scale is perfect.", createdAt: now - 30 * 60_000 }], reportedBy: [] },
    { id: "p2", authorId: "u_ali", content: "Hot take: the best database migration is the one you can roll back in 30 seconds.", createdAt: now - 3 * 3_600_000, likedBy: ["u_sara"], comments: [], reportedBy: [] },
    { id: "p3", authorId: "u_demo", content: "Testing ChatterBox realtime chat across two tabs. If you can read this instantly, it works.", createdAt: now - 5 * 3_600_000, likedBy: ["u_sara", "u_ali", "u_maya"], comments: [], reportedBy: [] },
    { id: "p4", authorId: "u_maya", content: "Golden hour at the old bridge. No filter needed.", gradient: POST_GRADIENTS[1], createdAt: now - 9 * 3_600_000, likedBy: ["u_demo"], comments: [], reportedBy: [] },
  ];
  const follows: Follow[] = [
    { followerId: "u_demo", followingId: "u_sara" },
    { followerId: "u_demo", followingId: "u_ali" },
    { followerId: "u_sara", followingId: "u_demo" },
    { followerId: "u_ali", followingId: "u_demo" },
    { followerId: "u_maya", followingId: "u_sara" },
  ];
  const conversations: Conversation[] = [
    { id: "conv_1", memberIds: ["u_demo", "u_sara"], updatedAt: now - 20 * 60_000 },
    { id: "conv_2", memberIds: ["u_demo", "u_ali"], updatedAt: now - 2 * 3_600_000 },
  ];
  const messages: Message[] = [
    { id: "msg1", conversationId: "conv_1", senderId: "u_sara", content: "Hey! Did you see the new tokens?", createdAt: now - 25 * 60_000, readBy: ["u_sara", "u_demo"] },
    { id: "msg2", conversationId: "conv_1", senderId: "u_demo", content: "Yes - the radii look much better now.", createdAt: now - 20 * 60_000, readBy: ["u_demo"] },
    { id: "msg3", conversationId: "conv_2", senderId: "u_ali", content: "Pushed the migration fix. Review when you can 🙏", createdAt: now - 2 * 3_600_000, readBy: ["u_ali"] },
  ];
  const notifications: Notification[] = [
    { id: "n1", userId: "u_demo", kind: "like", actorId: "u_sara", target: "p3", read: false, createdAt: now - 4 * 3_600_000 },
    { id: "n2", userId: "u_demo", kind: "follow", actorId: "u_ali", read: false, createdAt: now - 20 * 3_600_000 },
    { id: "n3", userId: "u_demo", kind: "message", actorId: "u_sara", target: "conv_1", read: true, createdAt: now - 25 * 60_000 },
  ];
  return { currentUserId: "u_demo", users, posts, follows, conversations, messages, notifications };
}

type Ctx = State & {
  ready: boolean;
  me: User | null;
  typingPeers: Array<{ conversationId: string; userId: string }>;
  onlineIds: string[];
  login: (name: string, email: string) => void;
  demoLogin: () => void;
  logout: () => void;
  createPost: (content: string, image?: string) => void;
  deletePost: (id: string) => void;
  toggleLike: (postId: string) => void;
  addComment: (postId: string, content: string) => void;
  repost: (postId: string) => void;
  toggleFollow: (userId: string) => void;
  toggleBlock: (userId: string) => void;
  reportPost: (postId: string) => void;
  openConversation: (userId: string) => string | null;
  sendMessage: (conversationId: string, content: string) => void;
  markRead: (conversationId: string) => void;
  setTyping: (conversationId: string) => void;
  unreadFor: (conversationId: string) => number;
  markNotificationsRead: () => void;
  updateProfile: (patch: Partial<Pick<User, "name" | "username" | "bio" | "private">>) => void;
  deleteAccount: () => void;
};

const ChatContext = createContext<Ctx | null>(null);

export function ChatterProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(EMPTY);
  const [ready, setReady] = useState(false);
  const [typingPeers, setTypingPeers] = useState<Array<{ conversationId: string; userId: string }>>([]);
  const [onlineIds, setOnlineIds] = useState<string[]>([]);
  const stateRef = useRef<State>(EMPTY);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const sessionId = useMemo(() => uid("tab"), []);

  useEffect(() => {
    const raw = window.localStorage.getItem(KEY);
    const initial = raw ? { ...EMPTY, ...(JSON.parse(raw) as State) } : seedState();
    stateRef.current = initial;
    setState(initial);
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  useEffect(() => {
    const channel = new BroadcastChannel("cb.realtime");
    channelRef.current = channel;
    channel.onmessage = (event: MessageEvent<{ type: string; state?: State; from?: string; userId?: string; conversationId?: string; id?: string }>) => {
      const msg = event.data;
      if (msg.from === sessionId) return;
      if (msg.type === "sync" && msg.state) { stateRef.current = msg.state; setState(msg.state); }
      if (msg.type === "typing" && msg.userId && msg.conversationId) {
        setTypingPeers((prev) => [...prev.filter((p) => p.userId !== msg.userId), { conversationId: msg.conversationId!, userId: msg.userId! }]);
        setTimeout(() => setTypingPeers((prev) => prev.filter((p) => p.userId !== msg.userId)), 2500);
      }
      if (msg.type === "online" && msg.userId) setOnlineIds((prev) => [...new Set([...prev, msg.userId!])]);
      if (msg.type === "leave" && msg.id) setOnlineIds((prev) => prev.filter((id) => id !== msg.id));
    };
    return () => channel.close();
  }, [sessionId]);

  const me = state.users.find((u) => u.id === state.currentUserId) ?? null;

  useEffect(() => {
    if (!me || !channelRef.current) return;
    channelRef.current.postMessage({ type: "online", userId: me.id });
    const beat = setInterval(() => channelRef.current?.postMessage({ type: "online", userId: me.id }), 3000);
    return () => {
      clearInterval(beat);
      channelRef.current?.postMessage({ type: "leave", id: me.id });
    };
  }, [me?.id, me]);

  const update = useCallback((fn: (s: State) => State, broadcast = false) => {
    const next = fn(stateRef.current);
    stateRef.current = next;
    setState(next);
    if (broadcast) channelRef.current?.postMessage({ type: "sync", state: next, from: sessionId });
  }, [sessionId]);

  const notify = (s: State, userId: string, kind: Notification["kind"], actorId: string, target?: string): State => ({
    ...s,
    notifications: [{ id: uid("n"), userId, kind, actorId, target, read: false, createdAt: Date.now() }, ...s.notifications].slice(0, 200),
  });

  const value = useMemo<Ctx>(() => ({
    ...state,
    ready,
    me,
    typingPeers,
    onlineIds: [...new Set([...onlineIds, ...(me ? [me.id] : [])])],
    // The demo identity is derived from the display name; email is kept by the session cookie.
    login: (name) =>
      update((s) => {
        const existing = s.users.find((u) => u.name === name && !u.username.startsWith("guest"));
        if (existing) return { ...s, currentUserId: existing.id };
        const base = name.toLowerCase().replace(/[^a-z0-9]/g, "") || "user";
        const username = `${base}${base.length < 3 ? "_" + (s.users.length + 1) : ""}`.slice(0, 20);
        const user: User = { id: uid("u"), name, username, bio: "", avatarColor: AVATAR_COLORS[s.users.length % AVATAR_COLORS.length]!, private: false, createdAt: Date.now(), blocked: [] };
        return { ...s, users: [...s.users, user], currentUserId: user.id };
      }),
    demoLogin: () => update(() => seedState()),
    logout: () => update((s) => ({ ...s, currentUserId: null })),
    createPost: (content, image) =>
      update((s) => s.currentUserId ? { ...s, posts: [{ id: uid("p"), authorId: s.currentUserId, content: censor(content), image, gradient: image ? undefined : POST_GRADIENTS[s.posts.length % POST_GRADIENTS.length], createdAt: Date.now(), likedBy: [], comments: [], reportedBy: [] }, ...s.posts] } : s, true),
    deletePost: (id) => update((s) => ({ ...s, posts: s.posts.filter((p) => p.id !== id || p.authorId !== s.currentUserId) })),
    toggleLike: (postId) =>
      update((s) => {
        if (!s.currentUserId) return s;
        const post = s.posts.find((p) => p.id === postId);
        if (!post) return s;
        const liked = post.likedBy.includes(s.currentUserId);
        const next = { ...s, posts: s.posts.map((p) => (p.id === postId ? { ...p, likedBy: liked ? p.likedBy.filter((id) => id !== s.currentUserId) : [...p.likedBy, s.currentUserId!] } : p)) };
        return liked ? next : notify(next, post.authorId, "like", s.currentUserId, postId);
      }),
    addComment: (postId, content) =>
      update((s) => {
        if (!s.currentUserId) return s;
        const post = s.posts.find((p) => p.id === postId);
        const next = { ...s, posts: s.posts.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, { id: uid("c"), authorId: s.currentUserId!, content: censor(content), createdAt: Date.now() }] } : p)) };
        return post ? notify(next, post.authorId, "comment", s.currentUserId, postId) : next;
      }),
    repost: (postId) =>
      update((s) => {
        if (!s.currentUserId) return s;
        const original = s.posts.find((p) => p.id === postId);
        if (!original) return s;
        return { ...s, posts: [{ ...original, id: uid("p"), authorId: s.currentUserId, repostOf: original.repostOf ?? postId, createdAt: Date.now(), likedBy: [], comments: [] }, ...s.posts] };
      }),
    toggleFollow: (userId) =>
      update((s) => {
        if (!s.currentUserId || s.currentUserId === userId) return s;
        const existing = s.follows.find((f) => f.followerId === s.currentUserId && f.followingId === userId);
        const follows = existing ? s.follows.filter((f) => f !== existing) : [...s.follows, { followerId: s.currentUserId, followingId: userId }];
        return existing ? { ...s, follows } : notify({ ...s, follows }, userId, "follow", s.currentUserId);
      }),
    toggleBlock: (userId) =>
      update((s) => ({
        ...s,
        users: s.users.map((u) => (u.id === s.currentUserId ? { ...u, blocked: u.blocked.includes(userId) ? u.blocked.filter((id) => id !== userId) : [...u.blocked, userId] } : u)),
      })),
    reportPost: (postId) =>
      update((s) => s.currentUserId ? { ...s, posts: s.posts.map((p) => (p.id === postId ? { ...p, reportedBy: [...new Set([...p.reportedBy, s.currentUserId!])] } : p)) } : s),
    openConversation: (userId) => {
      if (!stateRef.current.currentUserId) return null;
      const existing = conversationFor(stateRef.current.conversations, stateRef.current.currentUserId, userId);
      if (existing) return existing.id;
      const id = uid("conv");
      update((s) => ({ ...s, conversations: [{ id, memberIds: [s.currentUserId!, userId], updatedAt: Date.now() }, ...s.conversations] }));
      return id;
    },
    sendMessage: (conversationId, content) =>
      update((s) => {
        if (!s.currentUserId) return s;
        const message: Message = { id: uid("msg"), conversationId, senderId: s.currentUserId, content: censor(content), createdAt: Date.now(), readBy: [s.currentUserId] };
        const convo = s.conversations.find((c) => c.id === conversationId);
        const other = convo?.memberIds.find((id) => id !== s.currentUserId);
        const next = {
          ...s,
          messages: [...s.messages, message],
          conversations: s.conversations.map((c) => (c.id === conversationId ? { ...c, updatedAt: Date.now() } : c)),
        };
        return other ? notify(next, other, "message", s.currentUserId, conversationId) : next;
      }, true),
    markRead: (conversationId) =>
      update((s) => s.currentUserId ? { ...s, messages: s.messages.map((m) => (m.conversationId === conversationId && !m.readBy.includes(s.currentUserId!) ? { ...m, readBy: [...m.readBy, s.currentUserId!] } : m)) } : s),
    setTyping: (conversationId) => {
      if (!me) return;
      channelRef.current?.postMessage({ type: "typing", conversationId, userId: me.id });
    },
    unreadFor: (conversationId) => unreadCount(stateRef.current.messages.filter((m) => m.conversationId === conversationId), stateRef.current.currentUserId ?? ""),
    markNotificationsRead: () => update((s) => ({ ...s, notifications: s.notifications.map((n) => (n.userId === s.currentUserId ? { ...n, read: true } : n)) })),
    updateProfile: (patch) => update((s) => ({ ...s, users: s.users.map((u) => (u.id === s.currentUserId ? { ...u, ...patch } : u)) })),
    deleteAccount: () =>
      update((s) => ({
        ...s,
        currentUserId: null,
        users: s.users.filter((u) => u.id !== s.currentUserId),
        posts: s.posts.filter((p) => p.authorId !== s.currentUserId),
        messages: s.messages.filter((m) => m.senderId !== s.currentUserId),
      })),
  }), [state, ready, me, typingPeers, onlineIds, update]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatter() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChatter must be used inside ChatterProvider");
  return ctx;
}
