import type { Conversation, Message, Post, User } from "./types";

const PROFANITY = ["damn", "shit", "fuck", "bitch", "asshole", "gandu", "harami", "kutta"];

/** Masks profanity while keeping the first letter. */
export function censor(text: string): string {
  return text
    .split(/(\s+)/)
    .map((word) => {
      const clean = word.toLowerCase().replace(/[^a-z]/g, "");
      if (!PROFANITY.some((bad) => clean === bad || clean.startsWith(`${bad}s`))) return word;
      return `${word[0] ?? ""}${"*".repeat(Math.max(1, word.length - 1))}`;
    })
    .join("");
}

export function containsProfanity(text: string): boolean {
  const words = text.toLowerCase().split(/\s+/).map((w) => w.replace(/[^a-z]/g, ""));
  return words.some((w) => PROFANITY.includes(w));
}

/** Feed ranking: recency with engagement boost, reposts deduplicated. */
export function rankFeed(posts: Post[], followingIds: string[], now = Date.now()): Post[] {
  // Keep one entry per original post, preferring the most engaged copy.
  const roots = new Map<string, Post>();
  for (const p of posts) {
    const root = p.repostOf ?? p.id;
    const existing = roots.get(root);
    if (!existing || p.likedBy.length > existing.likedBy.length) roots.set(root, p);
  }
  return [...roots.values()]
    .map((p) => {
      const ageHours = (now - p.createdAt) / 3_600_000;
      const engagement = p.likedBy.length * 2 + p.comments.length * 3;
      const follows = followingIds.includes(p.authorId) ? 15 : 0;
      return { post: p, score: engagement + follows - ageHours * 0.5 };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.post);
}

export function profileStats(posts: Post[], followers: number, following: number) {
  const authored = posts.filter((p) => !p.repostOf);
  return {
    posts: authored.length,
    followers,
    following,
    likes: authored.reduce((n, p) => n + p.likedBy.length, 0),
  };
}

export function conversationFor(conversations: Conversation[], me: string, other: string): Conversation | undefined {
  return conversations.find((c) => c.memberIds.length === 2 && c.memberIds.includes(me) && c.memberIds.includes(other));
}

export function unreadCount(messages: Message[], me: string): number {
  return messages.filter((m) => m.senderId !== me && !m.readBy.includes(me)).length;
}

export function sortConversations(conversations: Conversation[], messages: Message[]): Conversation[] {
  return [...conversations].sort((a, b) => {
    const lastA = Math.max(a.updatedAt, ...messages.filter((m) => m.conversationId === a.id).map((m) => m.createdAt), 0);
    const lastB = Math.max(b.updatedAt, ...messages.filter((m) => m.conversationId === b.id).map((m) => m.createdAt), 0);
    return lastB - lastA;
  });
}

export function canViewProfile(viewer: string | null, target: User, follows: Array<{ followerId: string; followingId: string }>): boolean {
  if (!target.private) return true;
  if (!viewer) return false;
  if (viewer === target.id) return true;
  return follows.some((f) => f.followerId === viewer && f.followingId === target.id);
}

export function isBlocked(a: User | null, b: User | null): boolean {
  if (!a || !b) return false;
  return a.blocked.includes(b.id) || b.blocked.includes(a.id);
}

export function mentionSearch(text: string): string[] {
  return Array.from(text.matchAll(/@([a-z0-9_]+)/gi)).map((m) => m[1]!.toLowerCase());
}

export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
