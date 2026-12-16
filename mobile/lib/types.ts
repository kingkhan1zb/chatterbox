export type Profile = { id: string; name: string; username: string; bio: string; avatar_color: string; is_private: boolean };
export type Post = { id: string; author_id: string; content: string; image: string | null; created_at: string; likes: number; comments: number };
export type Message = { id: string; conversation_id: string; sender_id: string; content: string; created_at: string; read_by: string[] };
export type Conversation = { id: string; member_ids: string[]; updated_at: string };
