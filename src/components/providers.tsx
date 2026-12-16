"use client";

import { ThemeProvider } from "@/lib/theme";
import { LocaleProvider } from "@/lib/i18n/provider";
import { ChatterProvider } from "@/lib/store";
import { ToastProvider } from "./ui/toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <ToastProvider>
          <ChatterProvider>{children}</ChatterProvider>
        </ToastProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
