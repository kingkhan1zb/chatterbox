import { z } from "zod";

export const postSchema = z.object({
  content: z.string().trim().min(1, "Write something first").max(500),
  image: z.string().max(1000).optional(),
});

export const commentSchema = z.object({ content: z.string().trim().min(1).max(300) });

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(60),
  username: z.string().trim().regex(/^[a-z0-9_]{3,20}$/, "3-20 lowercase letters, numbers or _"),
  bio: z.string().max(160),
});

export const messageSchema = z.object({ content: z.string().trim().min(1).max(1000) });

export const authSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.email(),
});
