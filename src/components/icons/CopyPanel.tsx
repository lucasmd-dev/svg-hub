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
  { id: "svg",    label: "SVG" },
  { id: "jsx",    label: "JSX" },
  { id: "react",  label: "React" },
  { id: "vue",    label: "Vue" },
  { id: "svelte", label: "Svelte" },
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

function highlight(code: string): string {
  const esc = code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return esc
    // JS keywords
    .replace(
      /\b(import|export|default|const|let|return|from|function|type|interface)\b/g,
      '<span style="color:#c084fc">$1</span>'
    )
    // XML tag names after &lt; or &lt;/
    .replace(
      /(&lt;\/?)([\w:.-]+)/g,
      '$1<span style="color:#818cf8">$2</span>'
    )
    // Attribute names (word=")
    .replace(
      / ([\w:.-]+)=(?=")/g,
      ' <span style="color:#93c5fd">$1</span>='
    )
    // Quoted string values
    .replace(
      /"([^"]*)"/g,
      '"<span style="color:#86efac">$1</span>"'
    );
}

export default function CopyPanel({ markup, name }: Props) {
  const [format, setFormat] = useState<Format>("svg");
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const snippet = getSnippet(format, markup, name);

  async function copy() {
    await navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1500);
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Código</p>

      {/* Format tabs */}
      <div className="flex gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface-input)] p-1">
        {FORMATS.map(({ id, label }) => (
          <button key={id} onClick={() => setFormat(id)}
            className={cx(
              "flex-1 rounded-lg py-1.5 text-[11px] font-medium transition-all",
              format === id
                ? "bg-[var(--brand)] text-white shadow-sm"
                : "text-[var(--content-muted)] hover:text-[var(--content-secondary)]"
            )}>
            {label}
          </button>
        ))}
      </div>

      {/* Syntax-highlighted code block */}
      <div className="relative">
        <div className="max-h-56 overflow-auto rounded-xl border border-[var(--line)] bg-black/50 p-4 pb-2 pr-16">
          <pre className="font-mono text-[10.5px] leading-relaxed">
            <code dangerouslySetInnerHTML={{ __html: highlight(snippet) }} />
          </pre>
        </div>
        <button onClick={copy}
          className={cx(
            "absolute right-2.5 top-2.5 rounded-lg border px-2.5 py-1 text-[10px] font-medium transition-all",
            copied
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
              : "border-[var(--line)] bg-[var(--surface-overlay)] text-[var(--content-muted)] hover:border-[var(--line-strong)] hover:text-[var(--content)]"
          )}>
          {copied ? "✓" : "Copiar"}
        </button>
      </div>

      {/* Copy link */}
      <button onClick={copyLink}
        className={cx(
          "flex items-center justify-center gap-2 rounded-xl border py-2.5 text-[12px] transition-all",
          copiedLink
            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
            : "border-[var(--line)] bg-[var(--surface-card)] text-[var(--content-secondary)] hover:border-[var(--line-strong)] hover:text-[var(--content)]"
        )}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
        {copiedLink ? "✓ Link copiado!" : "Copiar link"}
      </button>
    </div>
  );
}
