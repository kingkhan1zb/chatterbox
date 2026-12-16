"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useChatter } from "@/lib/store";
import { useI18n } from "@/lib/i18n/provider";
import { AppShell } from "@/components/app-shell";
import { Avatar } from "@/components/avatar";
import { PostCard } from "@/components/post-card";
import { Input } from "@/components/ui/input";

export default function ExplorePage() {
  const { users, posts, me } = useChatter();
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const people = users.filter((u) => !q || `${u.name} ${u.username} ${u.bio}`.toLowerCase().includes(q));
  const found = posts.filter((p) => !q || p.content.toLowerCase().includes(q));

  return (
    <AppShell>
      <div className="mx-auto max-w-[640px]">
        <div className="border-b border-black/[.06] p-4 dark:border-white/[.06]">
          <h1 className="font-display text-xl font-bold">{t("explore.title")}</h1>
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("explore.search")} className="ps-9" aria-label={t("explore.search")} />
          </div>
        </div>

        <section className="border-b border-black/[.06] p-4 dark:border-white/[.06]">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{t("explore.people")}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {people.map((u) => (
              <li key={u.id}>
                <Link href={`/profile/${u.username}`} className="flex items-center gap-3 rounded-xl border border-black/[.06] p-3 transition hover:bg-black/[.02] dark:border-white/[.08] dark:hover:bg-white/[.04]">
                  <Avatar name={u.name} color={u.avatarColor} size={38} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{u.name}{u.id === me?.id && <span className="text-neutral-400"> · {t("common.you")}</span>}</span>
                    <span className="block truncate text-xs text-neutral-400">@{u.username}</span>
                  </span>
                </Link>
              </li>
            ))}
            {people.length === 0 && <li className="text-sm text-neutral-400">{t("explore.empty")}</li>}
          </ul>
        </section>

        <section>
          <h2 className="p-4 pb-0 text-xs font-semibold uppercase tracking-wide text-neutral-400">{t("explore.posts")}</h2>
          {found.map((p, i) => <PostCard key={p.id} postId={p.id} index={i} />)}
          {found.length === 0 && <p className="p-10 text-center text-sm text-neutral-400">{t("explore.empty")}</p>}
        </section>
      </div>
    </AppShell>
  );
}
