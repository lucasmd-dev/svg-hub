"use client";
import { cx, CATEGORIES } from "@/lib/tokens";

interface Props {
  selected?: string;
  onChange: (cat: string | undefined) => void;
}

export default function CategoryNav({ selected, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((cat) => (
        <button key={cat} onClick={() => onChange(selected === cat ? undefined : cat)}
          className={cx(
            "rounded-lg border px-3 py-1.5 text-[13px] transition-all",
            selected === cat
              ? "border-[var(--brand-border)] bg-[var(--brand-soft)] text-[var(--brand-light)]"
              : "border-[var(--line)] bg-[var(--surface-card)] text-[var(--content-secondary)] hover:border-[var(--line-strong)] hover:bg-[var(--surface-card-hover)]"
          )}
        >{cat}</button>
      ))}
    </div>
  );
}
