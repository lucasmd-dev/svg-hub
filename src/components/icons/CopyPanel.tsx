"use client";
import { useState } from "react";
import { cx } from "@/lib/tokens";
import { svgInline, toJsx, toReact, toVue, toSvelte } from "@/lib/clipboard";

interface Props {
  markup: string;
  name: string;
}

type Format = "svg" | "jsx" | "react" | "vue" | "svelte";

const FORMATS: { id: Format; label: string }[] = [
  { id: "svg",    label: "SVG inline" },
  { id: "jsx",    label: "JSX" },
  { id: "react",  label: "React Component" },
  { id: "vue",    label: "Vue Component" },
  { id: "svelte", label: "Svelte Component" },
];

function getSnippet(format: Format, markup: string, name: string): string {
  switch (format) {
    case "svg":    return svgInline(markup);
    case "jsx":    return toJsx(markup);
    case "react":  return toReact(markup, name);
    case "vue":    return toVue(markup);
    case "svelte": return toSvelte(markup);
  }
}

export default function CopyPanel({ markup, name }: Props) {
  const [copied, setCopied] = useState<Format | null>(null);

  async function copy(format: Format) {
    await navigator.clipboard.writeText(getSnippet(format, markup, name));
    setCopied(format);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Copiar como</p>
      {FORMATS.map(({ id, label }) => (
        <button key={id} onClick={() => copy(id)}
          className={cx(
            "flex items-center justify-between rounded-xl border px-4 py-3 text-left text-[13px] transition-all",
            id === "svg" && copied !== "svg"
              ? "border-[var(--brand-border)] bg-[var(--brand-soft)] text-[var(--brand-light)]"
              : "border-[var(--line)] bg-[var(--surface-card)] text-[var(--content-secondary)] hover:border-[var(--brand-border)] hover:bg-[var(--surface-card-hover)]",
            copied === id && "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
          )}
        >
          {copied === id ? "✓ Copiado!" : label}
          {copied !== id && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-40"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
          )}
        </button>
      ))}

      <div className="rounded-xl border border-[var(--line)] bg-black/30 p-4 font-mono text-[11px] leading-relaxed overflow-x-auto">
        <code className="text-[var(--content-muted)] whitespace-pre-wrap break-all">
          {markup.slice(0, 200)}{markup.length > 200 ? "…" : ""}
        </code>
      </div>
    </div>
  );
}
