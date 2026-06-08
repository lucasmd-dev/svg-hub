"use client";
import { motion } from "framer-motion";
import SvgCard from "./SvgCard";
import type { IndexIcon } from "@/types/svg-hub";

interface Props {
  icons: IndexIcon[];
  markups?: Record<string, string>;
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.012 } },
};

const item = {
  hidden: { opacity: 0, y: 6 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.18 } },
};

export default function SvgGrid({ icons, markups = {} }: Props) {
  if (icons.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-[var(--content-muted)]">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <p className="text-sm">Nenhum resultado encontrado.</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-2.5"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))" }}
    >
      {icons.map((icon) => (
        <motion.div key={icon.id} variants={item}>
          <SvgCard icon={icon} markup={markups[icon.id]} />
        </motion.div>
      ))}
    </motion.div>
  );
}
