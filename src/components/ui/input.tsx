import { cn } from "@/lib/utils";

const base =
  "w-full rounded-xl border border-black/10 bg-white/70 px-3.5 py-2.5 text-sm outline-none transition " +
  "placeholder:text-neutral-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 " +
  "dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-neutral-500";

export function Input({ className, ...props }: React.ComponentPropsWithRef<"input">) {
  return <input className={cn(base, className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentPropsWithRef<"textarea">) {
  return <textarea className={cn(base, "min-h-24 resize-y", className)} {...props} />;
}

export function Select({ className, ...props }: React.ComponentPropsWithRef<"select">) {
  return <select className={cn(base, "appearance-none", className)} {...props} />;
}

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-sm font-medium", className)} {...props} />;
}
