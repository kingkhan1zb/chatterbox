export type User = { id: string; name: string; username: string; bio: string; avatarColor: string; private: boolean; createdAt: number; blocked: string[] };
export type Post = { id: string; authorId: string; content: string; image?: string; gradient?: [string, string]; createdAt: number; likedBy: string[]; repostOf?: string; comments: Comment[]; reportedBy: string[] };
export type Comment = { id: string; authorId: string; content: string; createdAt: number };
export type Follow = { followerId: string; followingId: string };
export type Message = { id: string; conversationId: string; senderId: string; content: string; createdAt: number; readBy: string[] };
export type Conversation = { id: string; memberIds: string[]; updatedAt: number };
export type Notification = { id: string; userId: string; kind: "like" | "comment" | "follow" | "message"; actorId: string; target?: string; read: boolean; createdAt: number };
