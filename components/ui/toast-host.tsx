"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

type ToastContextValue = {
  toast: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      toast: (message: string) => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("where2run:toast", { detail: message }));
        }
      },
    };
  }
  return context;
}

export function ToastHost({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [message, setMessage] = useState<string | null>(null);

  const toast = useCallback((next: string) => {
    setMessage(next);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  useEffect(() => {
    function onToast(event: Event) {
      const detail = (event as CustomEvent<string>).detail;
      if (typeof detail === "string" && detail.trim()) setMessage(detail.trim());
    }
    window.addEventListener("where2run:toast", onToast);
    return () => window.removeEventListener("where2run:toast", onToast);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [message]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message ? (
        <div
          role="status"
          className={cn(
            "pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-4",
            "bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-6",
            className,
          )}
        >
          <p className="pointer-events-auto max-w-sm rounded-full border border-amber-500/40 bg-stone-900 px-4 py-2.5 text-center text-sm text-stone-50 shadow-lg">
            {message}
          </p>
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}
