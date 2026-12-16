"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquareText } from "lucide-react";
import { useChatter } from "@/lib/store";
import { useI18n } from "@/lib/i18n/provider";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authSchema } from "@/lib/validation";

export default function LoginPage() {
  const { login, demoLogin } = useChatter();
  const { t } = useI18n();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = authSchema.safeParse({ name, email });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Invalid input"); return; }
    login(name.trim(), email.trim());
    await fetch("/api/auth/demo-session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: name.trim(), email: email.trim() }) });
    router.push("/");
  }

  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-sm rounded-2xl border border-black/[.08] bg-[var(--surface)] p-7">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#0EA5E9] text-white"><MessageSquareText className="h-5 w-5" /></div>
        <h1 className="font-display mt-5 text-2xl font-bold">{t("auth.title")}</h1>
        <p className="mt-1.5 text-sm text-neutral-500">{t("auth.sub")}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><Label htmlFor="au-name">{t("auth.name")}</Label><Input id="au-name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} /></div>
          <div><Label htmlFor="au-email">{t("auth.email")}</Label><Input id="au-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full">{t("auth.submit")}</Button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-neutral-400"><span className="h-px flex-1 bg-black/10 dark:bg-white/10" />or<span className="h-px flex-1 bg-black/10 dark:bg-white/10" /></div>
        <Button variant="outline" className="w-full" onClick={async () => { demoLogin(); await fetch("/api/auth/demo-session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Demo User", email: "demo@chatterbox.dev" }) }); router.push("/"); }}>
          {t("auth.demo")}
        </Button>
        <p className="mt-4 text-center font-mono text-[11px] text-neutral-400">demo@chatterbox.dev</p>
      </div>
    </main>
  );
}
