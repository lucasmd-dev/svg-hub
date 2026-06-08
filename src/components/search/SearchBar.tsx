"use client";
import { cx } from "@/lib/tokens";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onModalOpen?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  size?: "sm" | "lg";
}

export default function SearchBar({
  value,
  onChange,
  onModalOpen,
  placeholder = "Buscar ícones, logos, ilustrações...",
  autoFocus,
  size = "sm",
}: Props) {
  return (
    <div className={cx(
      "flex w-full items-center gap-3 rounded-xl border border-[var(--line-strong)] bg-[var(--surface-input)] px-4 transition-all",
      "focus-within:border-[var(--brand-border)] focus-within:shadow-[0_0_0_3px_var(--brand-glow)]",
      size === "lg" ? "h-14" : "h-10"
    )}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--content-muted)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="flex-1 bg-transparent text-[15px] text-[var(--content)] placeholder:text-[var(--content-muted)] outline-none"
        onFocus={onModalOpen}
      />
      {value && (
        <button onClick={() => onChange("")} className="text-[var(--content-muted)] hover:text-[var(--content)]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      )}
      {onModalOpen && !value && (
        <kbd className="rounded border border-[var(--line)] px-1.5 py-0.5 text-[10px] text-[var(--content-muted)]">⌘K</kbd>
      )}
    </div>
  );
}
