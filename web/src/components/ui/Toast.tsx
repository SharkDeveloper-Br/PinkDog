"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// Toast brutal (ref: staff-referencia.html). Uso: const { toast, show } = useToast();
export function useToast(duration = 3200) {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback(
    (text: string) => {
      setMsg(text);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setMsg(null), duration);
    },
    [duration]
  );

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const toast = msg ? (
    <div
      role="status"
      className="fixed bottom-6 right-6 left-6 sm:left-auto border-2 border-ink bg-paper px-4 py-3 shadow-brutal-lg font-mono text-xs z-[60] flex items-center gap-3"
    >
      <span className="w-3 h-3 bg-pink-pop shrink-0" />
      <span className="font-bold">{msg}</span>
    </div>
  ) : null;

  return { toast, show };
}
