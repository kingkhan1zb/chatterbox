import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
};

export function Button({ className, variant = "primary", size = "md", ...props }: Props) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2",
        "disabled:pointer-events-none disabled:opacity-50 active:scale-[.98]",
        {
          primary: "bg-[#0EA5E9] text-white shadow-[0_8px_24px_rgba(14,165,233,.28)] hover:brightness-110",
          ghost: "text-neutral-600 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10",
          outline: "border border-black/10 bg-white/70 text-neutral-900 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10",
          danger: "bg-red-500/10 text-red-600 hover:bg-red-500/20 dark:text-red-400",
        }[variant],
        { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", lg: "h-11 px-5 text-sm", icon: "h-9 w-9" }[size],
        className,
      )}
      {...props}
    />
  );
}
