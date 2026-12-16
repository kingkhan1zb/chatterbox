import { initials, cn } from "@/lib/utils";

export function Avatar({ name, color, size = 40, online, className }: { name: string; color: string; size?: number; online?: boolean; className?: string }) {
  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center rounded-full font-bold text-white", className)} style={{ width: size, height: size, background: color, fontSize: size * 0.34 }} aria-hidden>
      {initials(name)}
      {online && <span className="absolute -bottom-0.5 -end-0.5 h-3 w-3 rounded-full border-2 border-[var(--bg)] bg-emerald-500" />}
    </span>
  );
}
