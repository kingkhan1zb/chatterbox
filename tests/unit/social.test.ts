import { describe, expect, it } from "vitest";
import {
  canViewProfile,
  censor,
  containsProfanity,
  conversationFor,
  formatCount,
  isBlocked,
  mentionSearch,
  profileStats,
  rankFeed,
  sortConversations,
  unreadCount,
} from "@/lib/social";
import type { Conversation, Message, Post, User } from "@/lib/types";

const post = (id: string, patch: Partial<Post> = {}): Post => ({
  id, authorId: "u1", content: "hello", createdAt: 1000, likedBy: [], comments: [], reportedBy: [], ...patch,
});
const user = (id: string, patch: Partial<User> = {}): User => ({
  id, name: `User ${id}`, username: id, bio: "", avatarColor: "#000", private: false, createdAt: 0, blocked: [], ...patch,
});

describe("moderation", () => {
  it("masks profanity but keeps the first letter", () => {
    expect(censor("this is shit")).toBe("this is s***");
    expect(censor("Hello World")).toBe("Hello World");
  });

  it("detects profanity case-insensitively", () => {
    expect(containsProfanity("What the FUCK")).toBe(true);
    expect(containsProfanity("friendly ducks")).toBe(false);
  });

  it("treats blocks in both directions", () => {
    const a = user("a", { blocked: ["b"] });
    const b = user("b");
    expect(isBlocked(a, b)).toBe(true);
    expect(isBlocked(b, a)).toBe(true);
    expect(isBlocked(a, user("c"))).toBe(false);
    expect(isBlocked(null, b)).toBe(false);
  });

  it("respects private profiles", () => {
    const target = user("t", { private: true });
    expect(canViewProfile("v", target, [])).toBe(false);
    expect(canViewProfile("t", target, [])).toBe(true);
    expect(canViewProfile("v", target, [{ followerId: "v", followingId: "t" }])).toBe(true);
    expect(canViewProfile(null, user("p"), [])).toBe(true);
  });
});

describe("feed ranking", () => {
  it("prefers engaged and followed posts, and dedupes reposts", () => {
    const now = 10_000_000;
    const posts = [
      post("old", { authorId: "u1", createdAt: now - 100 * 3_600_000 }),
      post("engaged", { authorId: "u2", createdAt: now - 1 * 3_600_000, likedBy: ["a", "b", "c"] }),
      post("repost", { authorId: "u2", repostOf: "engaged", createdAt: now - 10_000 }),
      post("followed", { authorId: "u1", createdAt: now - 2 * 3_600_000 }),
    ];
    const ranked = rankFeed(posts, ["u1"], now).map((p) => p.id);
    expect(ranked[0]).toBe("followed");
    expect(ranked).toContain("engaged");
    expect(ranked).not.toContain("repost");
  });
});

describe("profiles", () => {
  it("computes stats excluding reposts", () => {
    const posts = [post("a", { likedBy: ["x", "y"] }), post("b", { likedBy: ["z"] }), post("r", { repostOf: "a" })];
    expect(profileStats(posts, 10, 4)).toEqual({ posts: 2, followers: 10, following: 4, likes: 3 });
  });

  it("extracts mentions", () => {
    expect(mentionSearch("hey @Sara_K and @ali")).toEqual(["sara_k", "ali"]);
  });

  it("formats counts", () => {
    expect(formatCount(999)).toBe("999");
    expect(formatCount(1500)).toBe("1.5K");
    expect(formatCount(2_300_000)).toBe("2.3M");
  });
});

describe("chat", () => {
  const conv = (id: string, members: string[], updatedAt = 0): Conversation => ({ id, memberIds: members, updatedAt });
  const msg = (id: string, convId: string, sender: string, readBy: string[], createdAt = 0): Message => ({ id, conversationId: convId, senderId: sender, content: "hi", createdAt, readBy });

  it("finds a 1:1 conversation", () => {
    const conversations = [conv("c1", ["a", "b"]), conv("c2", ["a", "c"])];
    expect(conversationFor(conversations, "a", "c")?.id).toBe("c2");
    expect(conversationFor(conversations, "a", "z")).toBeUndefined();
  });

  it("counts unread messages", () => {
    const messages = [msg("1", "c1", "b", ["b"]), msg("2", "c1", "b", ["b"]), msg("3", "c1", "a", ["a"]), msg("4", "c1", "b", ["a", "b"])];
    expect(unreadCount(messages, "a")).toBe(2);
    expect(unreadCount(messages, "b")).toBe(1);
  });

  it("sorts conversations by latest message", () => {
    const conversations = [conv("old", ["a", "b"], 1), conv("new", ["a", "c"], 5), conv("mid", ["a", "d"], 3)];
    const messages = [msg("m", "mid", "a", [], 999)];
    expect(sortConversations(conversations, messages).map((c) => c.id)).toEqual(["mid", "new", "old"]);
  });
});
