"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import SearchBar from "@/components/search/SearchBar";
import CategoryNav from "@/components/filters/CategoryNav";
import LibraryFilter from "@/components/filters/LibraryFilter";
import FilterBar from "@/components/filters/FilterBar";
import SvgGrid from "@/components/icons/SvgGrid";
import { type LibraryId, type IconStyle } from "@/lib/tokens";
import type { IndexIcon, SearchResult } from "@/types/svg-hub";

function useDebounce<T>(value: T, ms: number): T {
  const [dv, setDv] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDv(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return dv;
}

const STATS = [
  { value: "30k+", label: "SVGs" },
  { value: "12", label: "Bibliotecas" },
  { value: "20+", label: "Categorias" },
  { value: "100%", label: "Gratuito" },
];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [library, setLibrary] = useState<LibraryId | undefined>();
  const [category, setCategory] = useState<string | undefined>();
  const [style, setStyle] = useState<IconStyle | undefined>();
  const [result, setResult] = useState<SearchResult>({ icons: [], total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const dq = useDebounce(query, 300);

  const fetchIcons = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (dq)       params.set("q", dq);
      if (library)  params.set("library", library);
      if (category) params.set("category", category);
      if (style)    params.set("style", style);
      params.set("limit", "96");
      const res = await fetch(`/api/search?${params}`);
      const data: SearchResult = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  }, [dq, library, category, style]);

  useEffect(() => { fetchIcons(); }, [fetchIcons]);

  function handleSearch(v: string) {
    setQuery(v);
    if (v.length > 2) router.replace(`/?q=${encodeURIComponent(v)}`, { scroll: false });
  }

  return (
    <div className="px-6 pb-16">
      {/* Hero */}
      <section className="relative flex flex-col items-center gap-5 overflow-hidden py-16 text-center">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 size-[600px] rounded-full bg-[var(--brand)] opacity-[0.06] blur-[80px]" />

        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-border)] bg-[var(--brand-soft)] px-3 py-1 text-[11px] text-[var(--brand-light)]">
            <span className="hub-pulse size-1.5 rounded-full bg-[var(--brand)]" />
            19.000+ SVGs indexados e crescendo
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.08 }}
          className="max-w-2xl text-5xl font-bold tracking-tight text-[var(--content)]"
          style={{ lineHeight: 1.1 }}
        >
          Encontre qualquer{" "}
          <span className="bg-gradient-to-r from-[var(--brand-bright)] to-[var(--brand-light)] bg-clip-text text-transparent">
            SVG imaginável
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.16 }}
          className="max-w-md text-[15px] text-[var(--content-secondary)]"
        >
          O maior agregador de ícones e ilustrações SVG. Busca unificada em 8 bibliotecas.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.24 }}
          className="w-full max-w-xl"
        >
          <SearchBar value={query} onChange={handleSearch} size="lg" autoFocus />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.32 }}
          className="flex items-center gap-6"
        >
          {STATS.map(({ value, label }, i) => (
            <div key={label} className={`flex flex-col items-center${i > 0 ? " border-l border-[var(--line)] pl-6" : ""}`}>
              <span className="text-xl font-bold tracking-tight text-[var(--content)]">{value}</span>
              <span className="text-[11px] text-[var(--content-muted)]">{label}</span>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Categories */}
      <section className="mb-6">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Categorias</p>
        <CategoryNav selected={category} onChange={setCategory} />
      </section>

      {/* Library filter */}
      <section className="mb-4">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Bibliotecas</p>
        <LibraryFilter selected={library} onChange={setLibrary} />
      </section>

      {/* Filter bar */}
      <div className="mb-5">
        <FilterBar style={style} total={result.total} onStyleChange={setStyle} />
      </div>

      {/* Grid */}
      {loading && result.icons.length === 0 ? (
        <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))" }}>
          {Array.from({ length: 96 }).map((_, i) => (
            <div key={i} className="h-[90px] animate-pulse rounded-xl bg-[var(--surface-card)]" />
          ))}
        </div>
      ) : (
        <SvgGrid icons={result.icons as IndexIcon[]} />
      )}
    </div>
  );
}
