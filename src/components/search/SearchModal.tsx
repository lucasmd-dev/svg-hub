"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cx, LIBRARY_META } from "@/lib/tokens";
import type { IndexIcon } from "@/types/svg-hub";

interface Props {
  open: boolean;
  onClose: () => void;
}

function useDebounce<T>(value: T, ms: number): T {
  const [dv, setDv] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDv(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return dv;
}

export default function SearchModal({ open, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<IndexIcon[]>([]);
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const dq = useDebounce(query, 200);

  useEffect(() => {
    if (!dq.trim()) { setResults([]); return; }
    fetch(`/api/search?q=${encodeURIComponent(dq)}&limit=8`)
      .then((r) => r.json())
      .then((data) => { setResults(data.icons ?? []); setSelected(0); })
      .catch(() => {});
  }, [dq]);

  useEffect(() => {
    if (open) { setQuery(""); setResults([]); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  const navigate = useCallback((icon?: IndexIcon) => {
    onClose();
    if (icon) router.push(`/svg/${icon.library}/${icon.name}`);
    else if (query) router.push(`/search?q=${encodeURIComponent(query)}`);
  }, [onClose, router, query]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") onClose();
    if (e.key === "ArrowDown") { e.preventDefault(); setSelected((s) => Math.min(s + 1, results.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSelected((s) => Math.max(s - 1, 0)); }
    if (e.key === "Enter") { e.preventDefault(); navigate(results[selected]); }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.15 }}
            className="fixed left-1/2 top-[20vh] z-50 w-full max-w-lg -translate-x-1/2 overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[var(--surface-raised)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--line)] px-4">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--content-muted)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Buscar qualquer SVG..."
                className="h-14 flex-1 bg-transparent text-[15px] text-[var(--content)] placeholder:text-[var(--content-muted)] outline-none"
              />
              <kbd className="rounded border border-[var(--line)] px-1.5 py-0.5 text-[10px] text-[var(--content-muted)]">ESC</kbd>
            </div>

            {results.length > 0 && (
              <ul className="max-h-72 overflow-y-auto py-2">
                {results.map((icon, i) => (
                  <li key={icon.id}>
                    <button
                      onClick={() => navigate(icon)}
                      className={cx(
                        "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-all",
                        i === selected ? "bg-[var(--brand-soft)]" : "hover:bg-[var(--surface-card)]"
                      )}
                    >
                      <span className="size-1.5 rounded-full" style={{ background: LIBRARY_META[icon.library]?.color }} />
                      <span className="flex-1 text-[13px] text-[var(--content)]">{icon.name}</span>
                      <span className="text-[11px] text-[var(--content-muted)]">{LIBRARY_META[icon.library]?.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex items-center justify-between border-t border-[var(--line)] px-4 py-2">
              <span className="text-[11px] text-[var(--content-muted)]">↑↓ navegar · ↵ abrir</span>
              {query && (
                <button onClick={() => navigate()} className="text-[11px] text-[var(--brand-light)] hover:underline">
                  Ver todos os resultados →
                </button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
