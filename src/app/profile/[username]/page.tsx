"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Calendar, Lock, MessageCircle, ShieldBan } from "lucide-react";
import { useChatter } from "@/lib/store";
import { useI18n } from "@/lib/i18n/provider";
import { useToast } from "@/components/ui/toast";
import { AppShell } from "@/components/app-shell";
import { Avatar } from "@/components/avatar";
import { PostCard } from "@/components/post-card";
import { Button } from "@/components/ui/button";
import { canViewProfile, isBlocked, profileStats } from "@/lib/social";
import { formatCount } from "@/lib/social";
import { timeAgo } from "@/lib/utils";

export default function ProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const { me, users, posts, follows, toggleFollow, toggleBlock, openConversation } = useChatter();
  const { t, locale } = useI18n();
  const { toast } = useToast();
  const user = users.find((u) => u.username === params.username);

  if (!user) {
    return <AppShell><div className="grid min-h-[50vh] place-items-center text-sm text-neutral-400">User not found.</div></AppShell>;
  }

  const isMe = me?.id === user.id;
  const following = follows.some((f) => f.followerId === me?.id && f.followingId === user.id);
  const followers = follows.filter((f) => f.followingId === user.id).length;
  const followingCount = follows.filter((f) => f.followerId === user.id).length;
  const stats = profileStats(posts.filter((p) => p.authorId === user.id), followers, followingCount);
  const visible = canViewProfile(me?.id ?? null, user, follows) && !isBlocked(me, user);
  const mine = posts.filter((p) => p.authorId === user.id).sort((a, b) => b.createdAt - a.createdAt);

  return (
    <AppShell>
      <div className="mx-auto max-w-[640px]">
        <div className="h-36 w-full bg-gradient-to-br from-sky-400/50 via-violet-400/40 to-pink-400/40" />
        <div className="px-4">
          <div className="-mt-10 flex items-end justify-between">
            <Avatar name={user.name} color={user.avatarColor} size={78} className="border-4 border-[var(--bg)]" />
            <div className="flex gap-2 pb-1">
              {isMe ? (
                <Link href="/settings"><Button variant="outline" size="sm">{t("profile.edit")}</Button></Link>
              ) : (
                <>
                  <Button variant="outline" size="sm" onClick={() => { const id = openConversation(user.id); if (id) router.push(`/messages?c=${id}`); }}><MessageCircle className="h-3.5 w-3.5" />{t("profile.message")}</Button>
                  <Button size="sm" onClick={() => { toggleFollow(user.id); toast(following ? "Unfollowed" : `Following ${user.name}`, "success"); }}>{following ? t("profile.following") : t("profile.follow")}</Button>
                </>
              )}
            </div>
          </div>

          <h1 className="font-display mt-3 text-xl font-bold">{user.name}</h1>
          <p className="font-mono text-xs text-neutral-400">@{user.username}</p>
          <p className="mt-3 text-sm">{user.bio || "No bio yet."}</p>
          <p className="mt-2 flex items-center gap-3 text-xs text-neutral-400">
            <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />Joined {timeAgo(user.createdAt, locale)}</span>
            {user.private && <span className="flex items-center gap-1"><Lock className="h-3.5 w-3.5" />private</span>}
          </p>
          <div className="mt-4 flex gap-5 text-sm">
            <span><b>{formatCount(stats.posts)}</b> <span className="text-neutral-400">{t("profile.posts")}</span></span>
            <span><b>{formatCount(stats.followers)}</b> <span className="text-neutral-400">{t("profile.followers")}</span></span>
            <span><b>{formatCount(stats.following)}</b> <span className="text-neutral-400">{t("profile.following")}</span></span>
            <span><b>{formatCount(stats.likes)}</b> <span className="text-neutral-400">{t("profile.likes")}</span></span>
          </div>
          {!isMe && (
            <button onClick={() => toggleBlock(user.id)} className="mt-4 flex items-center gap-1.5 text-xs text-neutral-400 hover:text-red-500">
              <ShieldBan className="h-3.5 w-3.5" />{me?.blocked.includes(user.id) ? t("profile.unblock") : t("profile.block")}
            </button>
          )}
        </div>

        <div className="mt-6 border-t border-black/[.06] dark:border-white/[.06]">
          {!visible ? (
            <div className="grid place-items-center py-16 text-center">
              <Lock className="h-8 w-8 text-neutral-300" />
              <p className="mt-3 text-sm font-medium">{t("profile.private")}</p>
              <p className="mt-1 text-xs text-neutral-400">{t("profile.privateHint")}</p>
            </div>
          ) : mine.length === 0 ? (
            <p className="py-16 text-center text-sm text-neutral-400">No posts yet.</p>
          ) : (
            mine.map((p, i) => <PostCard key={p.id} postId={p.id} index={i} />)
          )}
        </div>
      </div>
    </AppShell>
  );
}
