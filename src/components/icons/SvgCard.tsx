"use client";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { cx, LIBRARY_META } from "@/lib/tokens";
import type { IndexIcon } from "@/types/svg-hub";

interface Props {
  icon: IndexIcon;
  markup?: string;
}

export default function SvgCard({ icon, markup }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy(e: React.MouseEvent) {
    e.preventDefault();
    if (!markup) return;
    await navigator.clipboard.writeText(markup);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const libColor = LIBRARY_META[icon.library]?.color ?? "#7c3aed";

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      className="group relative"
    >
      <Link href={`/svg/${icon.library}/${icon.name}`}
        className={cx(
          "flex flex-col items-center gap-2 rounded-xl border border-[var(--line)]",
          "bg-[var(--surface-card)] px-2.5 py-3.5 transition-all duration-150",
          "hover:border-[var(--brand-border)] hover:bg-[var(--surface-card-hover)]",
          "hover:shadow-[0_4px_20px_var(--brand-glow)]"
        )}
      >
        <div className="flex size-8 items-center justify-center text-[var(--content-secondary)] group-hover:text-[var(--brand-light)]">
          {markup ? (
            <div
              className="size-6 [&_svg]:h-full [&_svg]:w-full [&_svg]:stroke-current"
              dangerouslySetInnerHTML={{ __html: markup }}
            />
          ) : (
            <div className="size-6 animate-pulse rounded bg-[var(--surface-muted)]" />
          )}
        </div>

        <span className="w-full truncate text-center text-[10px] text-[var(--content-muted)] group-hover:text-[var(--content-secondary)]">
          {icon.name}
        </span>

        <span className="size-1 rounded-full opacity-60" style={{ background: libColor }} />
      </Link>

      {markup && (
        <button
          onClick={handleCopy}
          className={cx(
            "absolute right-1.5 top-1.5 rounded-md border px-1.5 py-0.5 text-[9px] font-medium",
            "opacity-0 transition-all group-hover:opacity-100",
            copied
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
              : "border-[var(--line-strong)] bg-[var(--surface-raised)] text-[var(--content-muted)] hover:text-[var(--content)]"
          )}
        >
          {copied ? "✓" : "SVG"}
        </button>
      )}
    </motion.div>
  );
}
