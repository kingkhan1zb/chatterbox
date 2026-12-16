"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Moon, Sun, Trash2 } from "lucide-react";
import { useChatter } from "@/lib/store";
import { useI18n } from "@/lib/i18n/provider";
import { useTheme } from "@/lib/theme";
import { useToast } from "@/components/ui/toast";
import { AppShell } from "@/components/app-shell";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { profileSchema } from "@/lib/validation";

export default function SettingsPage() {
  const { me, updateProfile, deleteAccount } = useChatter();
  const { t } = useI18n();
  const { theme, toggle } = useTheme();
  const { toast } = useToast();
  const router = useRouter();
  const [name, setName] = useState(me?.name ?? "");
  const [username, setUsername] = useState(me?.username ?? "");
  const [bio, setBio] = useState(me?.bio ?? "");
  const [isPrivate, setIsPrivate] = useState(me?.private ?? false);
  const [confirm, setConfirm] = useState("");

  if (!me) return null;

  function save(e: React.FormEvent) {
    e.preventDefault();
    const parsed = profileSchema.safeParse({ name, username, bio });
    if (!parsed.success) { toast(parsed.error.issues[0]?.message ?? "Invalid profile", "error"); return; }
    updateProfile({ ...parsed.data, private: isPrivate });
    toast("Profile updated", "success");
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[620px] px-4 py-6">
        <h1 className="font-display text-2xl font-bold">{t("settings.title")}</h1>

        <Card className="mt-5">
          <div className="flex items-center gap-3">
            <Avatar name={me.name} color={me.avatarColor} size={52} />
            <div><p className="font-semibold">{me.name}</p><p className="font-mono text-xs text-neutral-400">@{me.username}</p></div>
          </div>
          <form onSubmit={save} className="mt-6 space-y-4">
            <h2 className="text-sm font-semibold">{t("settings.profile")}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label htmlFor="st-name">{t("settings.name")}</Label><Input id="st-name" value={name} onChange={(e) => setName(e.target.value)} /></div>
              <div><Label htmlFor="st-username">{t("settings.username")}</Label><Input id="st-username" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} /></div>
            </div>
            <div><Label htmlFor="st-bio">{t("settings.bio")}</Label><Textarea id="st-bio" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={160} className="min-h-20" /></div>
            <label className="flex items-center gap-2.5 text-sm">
              <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} className="accent-sky-500" />
              {t("settings.private")}
            </label>
            <Button type="submit">{t("settings.save")}</Button>
          </form>
        </Card>

        <Card className="mt-4">
          <h2 className="text-sm font-semibold">{t("settings.theme")}</h2>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-sm capitalize">{theme}</span>
            <Button variant="outline" size="sm" onClick={toggle}>
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {theme === "dark" ? t("settings.light") : t("settings.dark")}
            </Button>
          </div>
        </Card>

        <Card className="mt-4 border-red-500/20">
          <h2 className="text-sm font-semibold text-red-600 dark:text-red-400">{t("settings.danger")}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Input value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={t("settings.deleteConfirm")} className="max-w-xs" aria-label={t("settings.deleteConfirm")} />
            <Button
              variant="danger"
              disabled={confirm !== "DELETE"}
              onClick={() => {
                deleteAccount();
                setConfirm("");
                toast("Account deleted", "info");
                router.replace("/login");
              }}
            >
              <Trash2 className="h-4 w-4" />{t("settings.delete")}
            </Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <section className={`rounded-2xl border border-black/[.08] bg-[var(--surface)] p-5 dark:border-white/[.08] ${className}`}>{children}</section>;
}
