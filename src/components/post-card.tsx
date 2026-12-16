"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, MessageCircle, MoreHorizontal, Repeat2, Trash2, Flag } from "lucide-react";
import { useChatter } from "@/lib/store";
import { useI18n } from "@/lib/i18n/provider";
import { useToast } from "./ui/toast";
import { Avatar } from "./avatar";
import { formatCount } from "@/lib/social";
import { cn, timeAgo } from "@/lib/utils";
import { Input } from "./ui/input";

export function PostCard({ postId, index = 0 }: { postId: string; index?: number }) {
  const { posts, users, me, toggleLike, addComment, repost, deletePost, reportPost } = useChatter();
  const { t, locale } = useI18n();
  const { toast } = useToast();
  const post = posts.find((p) => p.id === postId);
  const [commentOpen, setCommentOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [menu, setMenu] = useState(false);
  const [burst, setBurst] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  if (!post) return null;
  const author = users.find((u) => u.id === post.authorId);
  if (!author) return null;
  const liked = me ? post.likedBy.includes(me.id) : false;

  function like() {
    toggleLike(post!.id);
    if (!liked) setBurst((n) => n + 1);
  }

  return (
    <article className="animate-fade-up relative border-b border-black/[.06] p-4 dark:border-white/[.06]" style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}>
      {post.repostOf && <p className="mb-2 flex items-center gap-1.5 text-[11px] text-neutral-400"><Repeat2 className="h-3 w-3" />Reposted</p>}
      <div className="flex gap-3">
        <Link href={`/profile/${author.username}`}><Avatar name={author.name} color={author.avatarColor} size={42} /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-sm">
            <Link href={`/profile/${author.username}`} className="font-semibold hover:underline">{author.name}</Link>
            <span className="truncate text-neutral-400">@{author.username}</span>
            <span className="text-neutral-300">·</span>
            <span className="shrink-0 font-mono text-[11px] text-neutral-400">{timeAgo(post.createdAt, locale)}</span>
            <div className="relative ms-auto">
              <button onClick={() => setMenu((m) => !m)} aria-label="Post menu" className="rounded-full p-1 text-neutral-400 hover:bg-black/5 dark:hover:bg-white/10"><MoreHorizontal className="h-4 w-4" /></button>
              {menu && (
                <div className="animate-pop absolute end-0 top-full z-20 mt-1 w-40 rounded-xl border border-black/10 bg-white p-1 text-sm shadow-xl dark:border-white/10 dark:bg-[#0B1220]">
                  {me?.id === post.authorId ? (
                    <button onClick={() => { deletePost(post.id); toast("Post deleted", "info"); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-red-500 hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" />{t("post.delete")}</button>
                  ) : (
                    <button onClick={() => { reportPost(post.id); setMenu(false); toast("Reported. Thanks for keeping it safe.", "success"); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-black/5 dark:hover:bg-white/10"><Flag className="h-3.5 w-3.5" />{t("post.report")}</button>
                  )}
                </div>
              )}
            </div>
          </div>

          <p className="mt-1 whitespace-pre-wrap text-[15px] leading-relaxed">{post.content}</p>

          {post.image && (
            <button onClick={() => setLightbox(true)} className="mt-3 block w-full overflow-hidden rounded-2xl" aria-label="Open image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.image} alt="Post attachment" loading="lazy" className="animate-blur-up max-h-96 w-full object-cover" />
            </button>
          )}
          {!post.image && post.gradient && (
            <div
              onDoubleClick={like}
              className="mt-3 aspect-[16/7] w-full cursor-pointer rounded-2xl transition-all duration-300 hover:brightness-105"
              style={{ background: `linear-gradient(135deg, ${post.gradient[0]}, ${post.gradient[1]})` }}
              role="img"
              aria-label="Decorative post image"
            />
          )}

          <div className="mt-3 flex items-center gap-1 text-neutral-500">
            <button onClick={() => setCommentOpen((v) => !v)} aria-label={t("post.comment")} className="flex items-center gap-1.5 rounded-full px-2 py-1 text-xs hover:bg-sky-500/10 hover:text-sky-600">
              <MessageCircle className="h-4 w-4" />{post.comments.length || ""}
            </button>
            <button onClick={() => { repost(post.id); toast("Reposted", "success"); }} aria-label={t("post.repost")} className="flex items-center gap-1.5 rounded-full px-2 py-1 text-xs hover:bg-emerald-500/10 hover:text-emerald-600">
              <Repeat2 className="h-4 w-4" />
            </button>
            <button onClick={like} aria-label={t("post.like")} aria-pressed={liked} className={cn("relative flex items-center gap-1.5 rounded-full px-2 py-1 text-xs transition hover:bg-rose-500/10 hover:text-rose-500", liked && "text-rose-500")}>
              <Heart key={burst} className={cn("h-4 w-4", liked && "fill-current", burst > 0 && liked && "animate-heart")} />
              <span>{post.likedBy.length || ""}</span>
              {burst > 0 && liked && <span key={`f-${burst}`} className="heart-float pointer-events-none absolute left-1/2 top-1/2 text-rose-500"><Heart className="h-5 w-5 fill-current" /></span>}
            </button>
            <span className="ms-auto font-mono text-[10px] text-neutral-300">{formatCount(post.likedBy.length + post.comments.length)} engagement</span>
          </div>

          {commentOpen && (
            <div className="mt-3 space-y-3 border-t border-black/[.05] pt-3 dark:border-white/[.05]">
              {post.comments.map((c) => {
                const ca = users.find((u) => u.id === c.authorId);
                return (
                  <div key={c.id} className="flex gap-2 text-sm">
                    <Avatar name={ca?.name ?? "?"} color={ca?.avatarColor ?? "#0EA5E9"} size={26} />
                    <div className="min-w-0 flex-1 rounded-xl bg-black/[.03] px-3 py-2 dark:bg-white/[.04]">
                      <p className="text-xs font-semibold">{ca?.name} <span className="font-mono font-normal text-neutral-400">@{ca?.username} · {timeAgo(c.createdAt, locale)}</span></p>
                      <p className="mt-0.5">{c.content}</p>
                    </div>
                  </div>
                );
              })}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!comment.trim()) return;
                  addComment(post.id, comment.trim());
                  setComment("");
                }}
                className="flex gap-2"
              >
                <Input value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t("post.commentPlaceholder")} maxLength={300} className="h-9 text-xs" aria-label={t("post.commentPlaceholder")} />
                <button type="submit" disabled={!comment.trim()} className="rounded-full bg-[#0EA5E9] px-4 text-xs font-medium text-white disabled:opacity-50">{t("common.send")}</button>
              </form>
            </div>
          )}
        </div>
      </div>

      {lightbox && post.image && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4" onClick={() => setLightbox(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.image} alt="Post attachment enlarged" className="max-h-[90vh] max-w-full rounded-2xl" />
        </div>
      )}
    </article>
  );
}
