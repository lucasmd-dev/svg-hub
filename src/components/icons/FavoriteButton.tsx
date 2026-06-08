"use client";
import { useState, useEffect } from "react";
import { addFavorite, removeFavorite, isFavorite } from "@/lib/favorites";
import { cx } from "@/lib/tokens";

export default function FavoriteButton({ id }: { id: string }) {
  const [fav, setFav] = useState(false);
  useEffect(() => setFav(isFavorite(id)), [id]);

  function toggle() {
    if (fav) { removeFavorite(id); setFav(false); }
    else { addFavorite(id); setFav(true); }
  }

  return (
    <button onClick={toggle}
      className={cx(
        "hub-focus flex items-center gap-2 rounded-xl border px-4 py-3 text-[13px] font-medium transition-all",
        fav
          ? "border-rose-500/40 bg-rose-500/10 text-rose-400"
          : "border-[var(--line)] bg-[var(--surface-card)] text-[var(--content-secondary)] hover:border-[var(--line-strong)]"
      )}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill={fav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
      {fav ? "Favoritado" : "Favoritar"}
    </button>
  );
}
