"use client";
import { cx, type IconStyle } from "@/lib/tokens";

const STYLES: { id: IconStyle | "all"; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "outline", label: "Outline" },
  { id: "filled", label: "Filled" },
  { id: "color", label: "Colorido" },
  { id: "duotone", label: "Duotone" },
];

interface Props {
  style?: IconStyle;
  total: number;
  onStyleChange: (s: IconStyle | undefined) => void;
}

export default function FilterBar({ style, total, onStyleChange }: Props) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {STYLES.map(({ id, label }) => {
        const active = id === "all" ? !style : style === id;
        return (
          <button key={id} onClick={() => onStyleChange(id === "all" ? undefined : id as IconStyle)}
            className={cx(
              "rounded-lg border px-2.5 py-1 text-[12px] transition-all",
              active
                ? "border-[var(--brand-border)] bg-[var(--brand-soft)] text-[var(--brand-light)]"
                : "border-[var(--line)] text-[var(--content-muted)] hover:border-[var(--line-strong)]"
            )}
          >{label}</button>
        );
      })}
      <span className="ml-auto text-[12px] text-[var(--content-muted)]">
        {total.toLocaleString("pt-BR")} resultados
      </span>
    </div>
  );
}
