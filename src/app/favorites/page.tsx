"use client";
import { useEffect, useState } from "react";
import { getFavorites } from "@/lib/favorites";
import SvgGrid from "@/components/icons/SvgGrid";
import type { IndexIcon } from "@/types/svg-hub";

export default function FavoritesPage() {
  const [icons, setIcons] = useState<IndexIcon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const ids = getFavorites();
      if (!ids.length) { setLoading(false); return; }
      const results = await Promise.all(
        ids.map(async (id) => {
          const [lib, ...rest] = id.split("/");
          const name = rest.join("/");
          const res = await fetch(`/api/search?q=${encodeURIComponent(name)}&library=${lib}&limit=1`);
          const data = await res.json();
          return data.icons?.[0] ?? null;
        })
      );
      setIcons(results.filter(Boolean) as IndexIcon[]);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="px-6 py-10">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-[var(--content)]">Favoritos</h1>
      <p className="mb-8 text-[var(--content-secondary)]">
        {loading ? "Carregando..." : `${icons.length} ícone${icons.length !== 1 ? "s" : ""} salvo${icons.length !== 1 ? "s" : ""}.`}
      </p>
      {loading ? (
        <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))" }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-[90px] animate-pulse rounded-xl bg-[var(--surface-card)]" />
          ))}
        </div>
      ) : icons.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-24 text-[var(--content-muted)]">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          <p className="text-sm">Nenhum favorito ainda. Clique em Favoritar na página de qualquer ícone.</p>
        </div>
      ) : (
        <SvgGrid icons={icons} />
      )}
    </div>
  );
}
