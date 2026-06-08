"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, useCallback, Suspense } from "react";
import SearchBar from "@/components/search/SearchBar";
import FilterBar from "@/components/filters/FilterBar";
import LibraryFilter from "@/components/filters/LibraryFilter";
import SvgGrid from "@/components/icons/SvgGrid";
import type { SearchResult } from "@/types/svg-hub";
import type { LibraryId, IconStyle } from "@/lib/tokens";

function SearchContent() {
  const sp = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState(sp.get("q") ?? "");
  const [library, setLibrary] = useState<LibraryId | undefined>();
  const [style, setStyle] = useState<IconStyle | undefined>();
  const [result, setResult] = useState<SearchResult>({ icons: [], total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(false);

  const doSearch = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query)   params.set("q", query);
      if (library) params.set("library", library);
      if (style)   params.set("style", style);
      params.set("limit", "96");
      const res = await fetch(`/api/search?${params}`);
      setResult(await res.json());
    } finally {
      setLoading(false);
    }
  }, [query, library, style]);

  useEffect(() => { doSearch(); }, [doSearch]);

  function handleQuery(v: string) {
    setQuery(v);
    router.replace(`/search?q=${encodeURIComponent(v)}`, { scroll: false });
  }

  return (
    <div className="px-6 py-10">
      <div className="mb-6 max-w-xl">
        <SearchBar value={query} onChange={handleQuery} autoFocus />
      </div>
      <div className="mb-4 flex flex-col gap-3">
        <LibraryFilter selected={library} onChange={setLibrary} />
        <FilterBar style={style} total={result.total} onStyleChange={setStyle} />
      </div>
      {loading ? (
        <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))" }}>
          {Array.from({ length: 48 }).map((_, i) => (
            <div key={i} className="h-[90px] animate-pulse rounded-xl bg-[var(--surface-card)]" />
          ))}
        </div>
      ) : (
        <SvgGrid icons={result.icons} />
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="px-6 py-10 text-[var(--content-muted)]">Carregando...</div>}>
      <SearchContent />
    </Suspense>
  );
}
