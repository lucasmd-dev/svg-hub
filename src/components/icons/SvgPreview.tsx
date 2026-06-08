"use client";
import { useState } from "react";
import { cx } from "@/lib/tokens";

const COLORS = [
  { label: "Brand", value: "#a78bfa" },
  { label: "White", value: "#f8fafc" },
  { label: "Gray", value: "#64748b" },
  { label: "Orange", value: "#f97316" },
  { label: "Green", value: "#10b981" },
  { label: "Red", value: "#f43f5e" },
  { label: "Blue", value: "#0ea5e9" },
];

interface Props {
  markup: string;
  name: string;
}

export default function SvgPreview({ markup, name }: Props) {
  const [size, setSize] = useState(96);
  const [color, setColor] = useState(COLORS[0].value);
  const [bg, setBg] = useState<"dark" | "light" | "grid">("dark");

  const styledMarkup = markup
    .replace(/stroke="(?!none)[^"]*"/g, `stroke="${color}"`)
    .replace(/fill="(?!none)[^"]*"/g, `fill="${color}"`)
    .replace(/ width="[^"]*"/, ` width="${size}"`)
    .replace(/ height="[^"]*"/, ` height="${size}"`);

  const bgClass =
    bg === "dark" ? "bg-[var(--surface)]" :
    bg === "light" ? "bg-white" :
    "bg-[repeating-linear-gradient(45deg,rgba(255,255,255,0.04)_0,rgba(255,255,255,0.04)_1px,transparent_0,transparent_50%)] bg-[length:16px_16px]";

  return (
    <div className="flex flex-col gap-5">
      <div className={cx("relative flex h-64 items-center justify-center rounded-2xl border border-[var(--line)]", bgClass)}
        aria-label={`Preview of ${name}`}
      >
        <div className="pointer-events-none absolute inset-0 rounded-2xl" style={{ background: `radial-gradient(ellipse at 50% 40%, ${color}18 0%, transparent 60%)` }} />
        <div dangerouslySetInnerHTML={{ __html: styledMarkup }} />
        <div className="absolute bottom-3 left-3 text-[11px] text-[var(--content-muted)]">{size} × {size}</div>
        <div className="absolute bottom-3 right-3 flex gap-1.5">
          {(["dark", "light", "grid"] as const).map((b) => (
            <button key={b} onClick={() => setBg(b)}
              className={cx("size-7 rounded-lg border text-[10px] transition-all",
                bg === b ? "border-[var(--brand-border)] bg-[var(--brand-soft)] text-[var(--brand-light)]" : "border-[var(--line)] text-[var(--content-muted)] hover:border-[var(--line-strong)]"
              )}>
              {b === "dark" ? "◐" : b === "light" ? "☀" : "⊞"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="w-10 text-right text-[11px] text-[var(--content-muted)]">16px</span>
        <input type="range" min={16} max={256} step={8} value={size}
          onChange={(e) => setSize(Number(e.target.value))}
          className="flex-1 accent-[var(--brand)]" />
        <span className="w-12 text-[11px] text-[var(--content-muted)]">256px</span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[12px] text-[var(--content-muted)]">Cor</span>
        {COLORS.map(({ label, value }) => (
          <button key={value} title={label} onClick={() => setColor(value)}
            className={cx("size-6 rounded-md transition-all hover:scale-110",
              color === value && "ring-2 ring-white ring-offset-2 ring-offset-[var(--surface)]"
            )}
            style={{ background: value }}
          />
        ))}
      </div>
    </div>
  );
}
