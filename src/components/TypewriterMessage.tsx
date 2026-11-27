"use client";

import { useEffect, useRef, useState } from "react";

export function TypewriterMessage({
  text,
  restartKey = 0,
  cps = 26,
}: {
  text: string;
  restartKey?: number | string;
  /** caracteres por segundo */
  cps?: number;
}) {
  const [visible, setVisible] = useState(0);
  const clean = text.replace(/\r\n/g, "\n");
  const cleanRef = useRef(clean);
  const scrollRef = useRef<HTMLDivElement>(null);
  cleanRef.current = clean;

  useEffect(() => {
    setVisible(0);
  }, [restartKey]);

  useEffect(() => {
    const intervalMs = Math.max(16, Math.round(1000 / cps));
    const id = window.setInterval(() => {
      const target = cleanRef.current.length;
      setVisible((count) => (count >= target ? count : count + 1));
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [cps, restartKey]);

  useEffect(() => {
    setVisible((count) => Math.min(count, clean.length));
  }, [clean.length]);

  // acompanha o texto enquanto escreve; o usuário ainda pode rolar manualmente
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
    if (nearBottom || visible < 8) {
      el.scrollTop = el.scrollHeight;
    }
  }, [visible]);

  if (!clean.trim()) return null;

  const shown = clean.slice(0, Math.min(visible, clean.length));
  const done = visible >= clean.length;

  return (
    <div className="absolute inset-y-0 right-0 z-20 flex w-[min(42%,22rem)] items-stretch px-3 py-6 sm:px-5 md:w-[min(38%,24rem)] md:py-8">
      <div
        ref={scrollRef}
        className="typewriter-scroll max-h-full w-full overflow-x-hidden overflow-y-auto overscroll-contain pr-1"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <p
          className="whitespace-pre-wrap py-2 text-left text-[1.35rem] italic leading-snug text-rose-100/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:text-[1.55rem] md:text-[1.75rem]"
          style={{
            fontFamily: "var(--font-letter), 'Cormorant Garamond', ui-serif, Georgia, serif",
            fontWeight: 500,
          }}
          aria-live="polite"
        >
          {shown}
          <span
            className={`ml-0.5 inline-block w-[0.08em] translate-y-[0.05em] bg-rose-200/90 ${
              done ? "animate-pulse opacity-35" : "animate-pulse opacity-90"
            }`}
            style={{ height: "0.95em" }}
            aria-hidden="true"
          />
        </p>
      </div>
    </div>
  );
}
