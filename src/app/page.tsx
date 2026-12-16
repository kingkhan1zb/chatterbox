"use client";

import { useState } from "react";
import Link from "next/link";
import { Image as ImageIcon, MessageCircle, Sparkles, Users } from "lucide-react";
import { useChatter } from "@/lib/store";
import { useI18n } from "@/lib/i18n/provider";
import { useToast } from "@/components/ui/toast";
import { AppShell } from "@/components/app-shell";
import { PostCard } from "@/components/post-card";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FeedSkeleton } from "@/components/ui/skeleton";
import { rankFeed } from "@/lib/social";
import { postSchema } from "@/lib/validation";

export default function HomePage() {
  const { me, posts, follows, ready, createPost } = useChatter();
  const { t } = useI18n();
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [showImage, setShowImage] = useState(false);
  const [tab, setTab] = useState<"for-you" | "following">("for-you");

  if (!ready) return <AppShell><div className="p-6"><FeedSkeleton /></div></AppShell>;

  if (!me) {
    return (
      <main className="grid min-h-screen place-items-center px-5">
        <div className="w-full max-w-lg text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-600 dark:text-sky-300"><Sparkles className="h-3 w-3" />Social + realtime chat</span>
          <h1 className="font-display mt-6 text-4xl font-bold sm:text-5xl">A feed and a chat that actually feel alive.</h1>
          <p className="mt-4 text-neutral-600 dark:text-neutral-300">Posts, follows, notifications, typing indicators, read receipts and presence - offline-friendly demo, Supabase-ready.</p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/login"><Button size="lg">Join ChatterBox</Button></Link>
            <Link href="/explore"><Button size="lg" variant="outline">Explore</Button></Link>
          </div>
          <div className="mt-8 flex items-center justify-center gap-3 text-xs text-neutral-400">
            <Users className="h-4 w-4" />4 demo people · <MessageCircle className="h-4 w-4" />2 conversations
          </div>
        </div>
      </main>
    );
  }

  const followingIds = follows.filter((f) => f.followerId === me.id).map((f) => f.followingId);
  const feed = tab === "following" ? posts.filter((p) => followingIds.includes(p.authorId)) : rankFeed(posts, followingIds);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = postSchema.safeParse({ content, image: image || undefined });
    if (!parsed.success) { toast(parsed.error.issues[0]?.message ?? "Invalid post", "error"); return; }
    createPost(parsed.data.content, parsed.data.image);
    setContent("");
    setImage("");
    setShowImage(false);
    toast("Posted", "success");
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[640px]">
        <div className="sticky top-14 z-20 flex border-b border-black/[.06] bg-[var(--bg)]/85 backdrop-blur-xl dark:border-white/[.06]">
          {(["for-you", "following"] as const).map((key) => (
            <button key={key} onClick={() => setTab(key)} className={`relative flex-1 py-3 text-sm transition ${tab === key ? "font-semibold" : "text-neutral-400 hover:text-neutral-600"}`}>
              {key === "for-you" ? t("feed.forYou") : t("feed.following")}
              {tab === key && <span className="absolute inset-x-10 bottom-0 h-0.5 rounded-full bg-[#0EA5E9]" />}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="border-b border-black/[.06] p-4 dark:border-white/[.06]">
          <div className="flex gap-3">
            <Avatar name={me.name} color={me.avatarColor} size={40} />
            <div className="min-w-0 flex-1">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value.slice(0, 500))}
                placeholder={t("composer.placeholder")}
                aria-label={t("composer.placeholder")}
                rows={2}
                className="w-full resize-none bg-transparent text-[15px] outline-none placeholder:text-neutral-400"
              />
              {showImage && <Input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://images.unsplash.com/…" className="mt-2 h-8 text-xs" aria-label={t("composer.image")} />}
              <div className="mt-2 flex items-center gap-1">
                <button type="button" onClick={() => setShowImage((v) => !v)} aria-label={t("composer.image")} className="rounded-full p-1.5 text-sky-500 hover:bg-sky-500/10"><ImageIcon className="h-4 w-4" /></button>
                <span className="font-mono text-[10px] text-neutral-400">{content.length}/500</span>
                <Button type="submit" size="sm" className="ms-auto" disabled={!content.trim()}>{t("composer.post")}</Button>
              </div>
            </div>
          </div>
        </form>

        {feed.map((p, i) => <PostCard key={p.id} postId={p.id} index={i} />)}
        {feed.length === 0 && <p className="p-10 text-center text-sm text-neutral-400">{t("feed.empty")}</p>}
      </div>
    </AppShell>
  );
}
