import Link from "next/link";
import { getIndex } from "@/lib/icon-service";
import { CATEGORIES } from "@/lib/tokens";

export const revalidate = 86400;

export default function BrowsePage() {
  const index = getIndex();
  const counts = Object.fromEntries(
    CATEGORIES.map((cat) => [cat, index.filter((i) => i.categories.includes(cat)).length])
  );

  return (
    <div className="px-6 py-10">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-[var(--content)]">Categorias</h1>
      <p className="mb-10 text-[var(--content-secondary)]">Navegue por SVGs organizados por tema.</p>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {CATEGORIES.map((cat) => (
          <Link key={cat} href={`/browse/${encodeURIComponent(cat)}`}
            className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--surface-card)] px-5 py-4 transition-all hover:border-[var(--brand-border)] hover:bg-[var(--surface-card-hover)]">
            <span className="font-medium text-[var(--content)]">{cat}</span>
            <span className="text-[13px] text-[var(--content-muted)]">{(counts[cat] ?? 0).toLocaleString("pt-BR")}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
