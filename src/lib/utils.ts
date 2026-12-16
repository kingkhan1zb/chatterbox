import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function initials(name: string) {
  return name.split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}

export function timeAgo(ts: number, locale = "en") {
  const diff = Date.now() - ts;
  const minutes = Math.round(diff / 60_000);
  const rtf = new Intl.RelativeTimeFormat(locale === "ur" ? "ur" : "en", { numeric: "auto" });
  if (Math.abs(minutes) < 60) return rtf.format(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(-hours, "hour");
  return rtf.format(-Math.round(hours / 24), "day");
}

export function clockTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export const AVATAR_COLORS = ["#0EA5E9", "#F97316", "#8B5CF6", "#EC4899", "#10B981", "#F59E0B"];

export const POST_GRADIENTS: Array<[string, string]> = [
  ["#38BDF8", "#6366F1"],
  ["#FB923C", "#F43F5E"],
  ["#34D399", "#0EA5E9"],
  ["#F472B6", "#8B5CF6"],
];
