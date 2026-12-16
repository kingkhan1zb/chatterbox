"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Compass, Home, Languages, LogOut, MessageCircle, Moon, Search, Settings, Sun, User } from "lucide-react";
import { useChatter } from "@/lib/store";
import { useI18n } from "@/lib/i18n/provider";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";

export function AppShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  const { me, users, follows, notifications, messages, conversations, ready } = useChatter();
  const { t, locale, setLocale } = useI18n();
  const { theme, toggle } = useTheme();
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (ready && !me) router.replace("/login");
  }, [ready, me, router]);

  const unreadNotifs = notifications.filter((n) => n.userId === me?.id && !n.read).length;
  const unreadMsgs = messages.filter((m) => m.senderId !== me?.id && !m.readBy.includes(me?.id ?? "") && conversations.some((c) => c.id === m.conversationId && c.memberIds.includes(me?.id ?? ""))).length;
  const suggestions = users.filter((u) => u.id !== me?.id && !follows.some((f) => f.followerId === me?.id && f.followingId === u.id)).slice(0, 3);

  const links = [
    { href: "/", label: t("nav.home"), icon: <Home className="h-5 w-5" /> },
    { href: "/explore", label: t("nav.explore"), icon: <Compass className="h-5 w-5" /> },
    { href: "/notifications", label: t("nav.notifications"), icon: <Bell className="h-5 w-5" />, badge: unreadNotifs },
    { href: "/messages", label: t("nav.messages"), icon: <MessageCircle className="h-5 w-5" />, badge: unreadMsgs },
    { href: me ? `/profile/${me.username}` : "/login", label: t("nav.profile"), icon: <User className="h-5 w-5" /> },
    { href: "/settings", label: t("nav.settings"), icon: <Settings className="h-5 w-5" /> },
  ];

  return (
    <div className="mx-auto flex min-h-screen max-w-[1240px]">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-e border-black/[.06] p-4 md:flex dark:border-white/[.06]">
        <Link href="/" className="font-display flex items-center gap-2 px-2 text-xl font-bold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#0EA5E9] text-white">C</span>
          ChatterBox
        </Link>
        <nav className="mt-7 space-y-1">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn("relative flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm transition hover:bg-black/5 dark:hover:bg-white/10", path === l.href ? "bg-sky-500/10 font-semibold text-sky-600 dark:text-sky-300" : "text-neutral-600 dark:text-neutral-300")}>
              {l.icon}{l.label}
              {Boolean(l.badge) && <span className="animate-badge ms-auto grid h-5 min-w-5 place-items-center rounded-full bg-[#0EA5E9] px-1 text-[10px] font-bold text-white">{l.badge}</span>}
            </Link>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl border border-black/[.06] p-3 dark:border-white/[.08]">
          {me && (
            <Link href={`/profile/${me.username}`} className="flex items-center gap-2.5">
              <Avatar name={me.name} color={me.avatarColor} size={36} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{me.name}</span>
                <span className="block truncate text-xs text-neutral-400">@{me.username}</span>
              </span>
            </Link>
          )}
          <button onClick={() => { router.push("/login"); }} className="mt-3 flex w-full items-center gap-2 text-xs text-neutral-500 hover:text-red-500"><LogOut className="h-3.5 w-3.5" />{t("common.logout")}</button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-black/[.06] bg-[var(--bg)]/85 px-4 backdrop-blur-xl dark:border-white/[.06]">
          <Link href="/" className="font-display text-lg font-bold md:hidden">ChatterBox</Link>
          <Link href="/explore" className="relative hidden max-w-xs flex-1 sm:block">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <span className="block rounded-full border border-black/10 py-2 pe-3 ps-9 text-sm text-neutral-400 dark:border-white/10">{t("explore.search")}</span>
          </Link>
          <div className="ms-auto flex items-center gap-1">
            <button onClick={() => setLocale(locale === "en" ? "ur" : "en")} className="inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-xs text-neutral-500 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10" aria-label="Switch language">
              <Languages className="h-4 w-4" />{locale === "en" ? "UR" : "EN"}
            </button>
            <button onClick={toggle} className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10" aria-label="Toggle theme">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <div className={cn("flex", wide ? "" : "")}>
          <main className="min-w-0 flex-1 pb-20 md:pb-8">{children}</main>
          <aside className="sticky top-14 hidden h-fit w-72 shrink-0 space-y-4 p-4 xl:block">
            <div className="rounded-2xl border border-black/[.06] p-4 dark:border-white/[.08]">
              <h2 className="text-sm font-semibold">Who to follow</h2>
              <ul className="mt-3 space-y-3">
                {suggestions.map((u) => (
                  <li key={u.id} className="flex items-center gap-2.5">
                    <Avatar name={u.name} color={u.avatarColor} size={34} />
                    <Link href={`/profile/${u.username}`} className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{u.name}</span>
                      <span className="block truncate text-xs text-neutral-400">@{u.username}</span>
                    </Link>
                    <FollowMini userId={u.id} />
                  </li>
                ))}
                {suggestions.length === 0 && <li className="text-xs text-neutral-400">You follow everyone already.</li>}
              </ul>
            </div>
            <p className="px-2 font-mono text-[10px] text-neutral-400">ChatterBox v1.0 · realtime via BroadcastChannel · Supabase-ready</p>
          </aside>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-black/[.06] bg-[var(--bg)]/95 py-2 backdrop-blur-xl md:hidden dark:border-white/[.06]" aria-label="Mobile">
        {links.slice(0, 5).map((l) => (
          <Link key={l.href} href={l.href} className={cn("relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px]", path === l.href ? "text-sky-500" : "text-neutral-400")}>
            {l.icon}{l.label}
            {Boolean(l.badge) && <span className="absolute end-1 top-0 h-2 w-2 rounded-full bg-sky-500" />}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function FollowMini({ userId }: { userId: string }) {
  const { toggleFollow } = useChatter();
  return (
    <button onClick={() => toggleFollow(userId)} className="rounded-full border border-sky-500/40 px-2.5 py-1 text-[11px] font-medium text-sky-600 hover:bg-sky-500/10 dark:text-sky-300">
      Follow
    </button>
  );
}
