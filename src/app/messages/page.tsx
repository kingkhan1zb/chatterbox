"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCheck, MessageCircle, Send } from "lucide-react";
import { useChatter } from "@/lib/store";
import { useI18n } from "@/lib/i18n/provider";
import { AppShell } from "@/components/app-shell";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sortConversations } from "@/lib/social";
import { clockTime, timeAgo } from "@/lib/utils";

export default function MessagesPage() {
  const { me, users, conversations, messages, typingPeers, onlineIds, sendMessage, markRead, setTyping, unreadFor } = useChatter();
  const { t, locale } = useI18n();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const lastTyped = useRef(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("c");
    const u = params.get("u");
    if (c) setActiveId(c);
    else if (u && me) {
      const conv = conversations.find((x) => x.memberIds.includes(me.id) && x.memberIds.includes(u));
      if (conv) setActiveId(conv.id);
    }
  }, [me, conversations]);

  const sorted = useMemo(() => sortConversations(conversations.filter((c) => me && c.memberIds.includes(me.id)), messages), [conversations, messages, me]);
  const active = sorted.find((c) => c.id === activeId) ?? null;
  const other = active && me ? users.find((u) => u.id === active.memberIds.find((id) => id !== me.id)) : null;
  const thread = messages.filter((m) => m.conversationId === activeId).sort((a, b) => a.createdAt - b.createdAt);
  const typing = typingPeers.some((p) => p.conversationId === activeId);

  useEffect(() => {
    if (activeId) markRead(activeId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, thread.length]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread.length, typing]);

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!activeId || !draft.trim()) return;
    sendMessage(activeId, draft.trim());
    setDraft("");
  }

  return (
    <AppShell wide>
      <div className="flex h-[calc(100vh-3.5rem-4rem)] min-h-[420px] md:h-[calc(100vh-3.5rem)]">
        <section className={`w-full shrink-0 border-e border-black/[.06] md:w-80 dark:border-white/[.06] ${activeId ? "hidden md:block" : ""}`}>
          <div className="flex items-center justify-between border-b border-black/[.06] p-4 dark:border-white/[.06]">
            <h1 className="font-display flex items-center gap-2 text-xl font-bold"><MessageCircle className="h-5 w-5 text-sky-500" />{t("msg.title")}</h1>
            <span className="font-mono text-[10px] text-neutral-400">{sorted.length}</span>
          </div>
          <ul className="overflow-y-auto">
            {sorted.map((c) => {
              const peer = users.find((u) => u.id === c.memberIds.find((id) => id !== me?.id));
              const last = messages.filter((m) => m.conversationId === c.id).sort((a, b) => b.createdAt - a.createdAt)[0];
              const unread = unreadFor(c.id);
              return (
                <li key={c.id}>
                  <button onClick={() => setActiveId(c.id)} className={`flex w-full items-center gap-3 border-b border-black/[.04] p-3.5 text-start transition hover:bg-black/[.02] dark:border-white/[.04] dark:hover:bg-white/[.04] ${activeId === c.id ? "bg-sky-500/[.05]" : ""}`}>
                    <Avatar name={peer?.name ?? "?"} color={peer?.avatarColor ?? "#0EA5E9"} size={40} online={onlineIds.includes(peer?.id ?? "")} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2"><span className="truncate text-sm font-semibold">{peer?.name}</span><span className="ms-auto font-mono text-[10px] text-neutral-400">{last ? timeAgo(last.createdAt, locale) : ""}</span></span>
                      <span className={`block truncate text-xs ${unread ? "font-medium text-[var(--text)]" : "text-neutral-400"}`}>{last?.content ?? "Say hi 👋"}</span>
                    </span>
                    {unread > 0 && <span className="animate-badge grid h-5 min-w-5 place-items-center rounded-full bg-[#0EA5E9] px-1 text-[10px] font-bold text-white">{unread}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={`min-w-0 flex-1 flex-col ${activeId ? "flex" : "hidden md:flex"}`}>
          {active && other ? (
            <>
              <div className="flex items-center gap-2 border-b border-black/[.06] p-3 dark:border-white/[.06]">
                <button onClick={() => setActiveId(null)} className="rounded-full p-1.5 hover:bg-black/5 md:hidden dark:hover:bg-white/10" aria-label={t("common.back")}><ArrowLeft className="h-4 w-4" /></button>
                <Avatar name={other.name} color={other.avatarColor} size={34} online={onlineIds.includes(other.id)} />
                <div>
                  <p className="text-sm font-semibold">{other.name}</p>
                  <p className="font-mono text-[10px] text-neutral-400">{onlineIds.includes(other.id) ? t("msg.online") : `@${other.username}`}</p>
                </div>
                <Link href={`/profile/${other.username}`} className="ms-auto text-xs text-sky-600 hover:underline dark:text-sky-400">{t("nav.profile")}</Link>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto p-4">
                {thread.map((m) => {
                  const mine = m.senderId === me?.id;
                  const read = other && m.readBy.includes(other.id);
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className={`animate-bubble max-w-[78%] rounded-2xl px-3.5 py-2 text-sm ${mine ? "rounded-ee-sm bg-[#0EA5E9] text-white" : "rounded-es-sm bg-black/[.05] dark:bg-white/[.08]"}`}>
                        <p className="whitespace-pre-wrap">{m.content}</p>
                        <p className={`mt-1 flex items-center justify-end gap-1 font-mono text-[9px] ${mine ? "text-white/70" : "text-neutral-400"}`}>
                          {clockTime(m.createdAt)}
                          {mine && (read ? <CheckCheck className="h-3 w-3" /> : <span>{t("msg.unread")}</span>)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {typing && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-1 rounded-2xl rounded-es-sm bg-black/[.05] px-3 py-2.5 dark:bg-white/[.08]" aria-label={t("msg.typing")}>
                      {[0, 1, 2].map((i) => <span key={i} className="typing-dot h-1.5 w-1.5 rounded-full bg-neutral-400" style={{ animationDelay: `${i * 150}ms` }} />)}
                    </div>
                  </div>
                )}
                <div ref={bottom} />
              </div>

              <form onSubmit={send} className="flex items-center gap-2 border-t border-black/[.06] p-3 dark:border-white/[.06]">
                <Input
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    if (Date.now() - lastTyped.current > 400 && activeId) { setTyping(activeId); lastTyped.current = Date.now(); }
                  }}
                  placeholder={t("msg.placeholder")}
                  aria-label={t("msg.placeholder")}
                  maxLength={1000}
                />
                <Button type="submit" size="icon" disabled={!draft.trim()} aria-label={t("common.send")}><Send className="h-4 w-4" /></Button>
              </form>
            </>
          ) : (
            <div className="grid flex-1 place-items-center px-6 text-center">
              <div><MessageCircle className="mx-auto h-10 w-10 text-neutral-300" /><p className="mt-3 text-sm text-neutral-400">{t("msg.empty")}</p></div>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
