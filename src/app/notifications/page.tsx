"use client";

import Link from "next/link";
import { Bell, CheckCheck, Heart, MessageCircle, MessageSquare, UserPlus } from "lucide-react";
import { useChatter } from "@/lib/store";
import { useI18n } from "@/lib/i18n/provider";
import { AppShell } from "@/components/app-shell";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { timeAgo } from "@/lib/utils";

export default function NotificationsPage() {
  const { me, users, notifications, markNotificationsRead } = useChatter();
  const { t, locale } = useI18n();
  const mine = notifications.filter((n) => n.userId === me?.id);
  const icon = { like: <Heart className="h-4 w-4 text-rose-500" />, comment: <MessageCircle className="h-4 w-4 text-sky-500" />, follow: <UserPlus className="h-4 w-4 text-emerald-500" />, message: <MessageSquare className="h-4 w-4 text-violet-500" /> };
  const label = { like: t("notif.like"), comment: t("notif.comment"), follow: t("notif.follow"), message: t("notif.message") };

  return (
    <AppShell>
      <div className="mx-auto max-w-[640px]">
        <div className="flex items-center justify-between border-b border-black/[.06] p-4 dark:border-white/[.06]">
          <h1 className="font-display flex items-center gap-2 text-xl font-bold"><Bell className="h-5 w-5 text-sky-500" />{t("notif.title")}</h1>
          <Button variant="ghost" size="sm" onClick={markNotificationsRead}><CheckCheck className="h-4 w-4" />{t("notif.read")}</Button>
        </div>
        <ul>
          {mine.map((n, i) => {
            const actor = users.find((u) => u.id === n.actorId);
            return (
              <li key={n.id} className={`animate-fade-up flex items-center gap-3 border-b border-black/[.05] p-4 dark:border-white/[.05] ${n.read ? "" : "bg-sky-500/[.04]"}`} style={{ animationDelay: `${i * 30}ms` }}>
                <div className="relative">
                  <Avatar name={actor?.name ?? "?"} color={actor?.avatarColor ?? "#0EA5E9"} size={38} />
                  <span className="absolute -bottom-1 -end-1 grid h-5 w-5 place-items-center rounded-full bg-[var(--bg)]">{icon[n.kind]}</span>
                </div>
                <p className="min-w-0 flex-1 text-sm">
                  <Link href={`/profile/${actor?.username ?? ""}`} className="font-semibold hover:underline">{actor?.name}</Link>{" "}
                  {n.kind === "message" && n.target ? <Link href={`/messages?c=${n.target}`} className="hover:underline">{label[n.kind]}</Link> : label[n.kind]}
                  <span className="ms-2 font-mono text-[10px] text-neutral-400">{timeAgo(n.createdAt, locale)}</span>
                </p>
                {!n.read && <span className="h-2 w-2 rounded-full bg-sky-500" />}
              </li>
            );
          })}
          {mine.length === 0 && <li className="p-12 text-center text-sm text-neutral-400">{t("notif.empty")}</li>}
        </ul>
      </div>
    </AppShell>
  );
}
