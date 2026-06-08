"use client";
import { cx, LIBRARY_META, ALL_LIBRARY_IDS, type LibraryId } from "@/lib/tokens";

interface Props {
  selected?: LibraryId;
  onChange: (lib: LibraryId | undefined) => void;
}

export default function LibraryFilter({ selected, onChange }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      <button
        onClick={() => onChange(undefined)}
        className={cx(
          "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] transition-all",
          !selected
            ? "border-[var(--brand-border)] bg-[var(--brand-soft)] text-[var(--brand-light)]"
            : "border-[var(--line)] bg-[var(--surface-card)] text-[var(--content-muted)] hover:border-[var(--line-strong)]"
        )}
      >
        <span className="size-1.5 rounded-full bg-[var(--brand)]" />
        Todas
      </button>
      {ALL_LIBRARY_IDS.map((id) => {
        const meta = LIBRARY_META[id];
        const active = selected === id;
        return (
          <button key={id} onClick={() => onChange(active ? undefined : id)}
            className={cx(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] transition-all",
              active
                ? "border-[var(--brand-border)] bg-[var(--brand-soft)] text-[var(--brand-light)]"
                : "border-[var(--line)] bg-[var(--surface-card)] text-[var(--content-muted)] hover:border-[var(--line-strong)]"
            )}
          >
            <span className="size-1.5 rounded-full" style={{ background: meta.color }} />
            {meta.name}
          </button>
        );
      })}
    </div>
  );
}
