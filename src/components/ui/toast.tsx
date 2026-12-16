"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { CheckCircle2, Info, XCircle } from "lucide-react";

type Toast = { id: number; message: string; kind: "success" | "error" | "info" };
type Ctx = { toast: (message: string, kind?: Toast["kind"]) => void };
const ToastContext = createContext<Ctx>({ toast: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const toast = useCallback((message: string, kind: Toast["kind"] = "info") => {
    const id = Date.now() + Math.random();
    setItems((all) => [...all, { id, message, kind }]);
    setTimeout(() => setItems((all) => all.filter((t) => t.id !== id)), 4000);
  }, []);
  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 end-4 z-[60] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className="animate-toast-in pointer-events-auto flex items-start gap-3 rounded-xl border border-black/10 bg-white p-3.5 text-sm shadow-xl dark:border-white/10 dark:bg-[#0B1220]">
            {t.kind === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" /> : t.kind === "error" ? <XCircle className="h-4 w-4 shrink-0 text-red-500" /> : <Info className="h-4 w-4 shrink-0 text-sky-500" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
