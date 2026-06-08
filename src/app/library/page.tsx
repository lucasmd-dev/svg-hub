import Link from "next/link";
import { getLibraries } from "@/lib/icon-service";

export const revalidate = 86400;

export default function LibrariesPage() {
  const libs = getLibraries();
  return (
    <div className="px-6 py-10">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-[var(--content)]">Bibliotecas</h1>
      <p className="mb-10 text-[var(--content-secondary)]">{libs.length} coleções de ícones indexadas.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {libs.map((lib) => (
          <Link key={lib.id} href={`/library/${lib.id}`}
            className="flex flex-col gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-card)] p-5 transition-all hover:border-[var(--brand-border)] hover:bg-[var(--surface-card-hover)]">
            <div className="flex items-center gap-3">
              <span className="size-3 rounded-full" style={{ background: lib.color }} />
              <h2 className="font-semibold text-[var(--content)]">{lib.name}</h2>
            </div>
            <p className="text-[13px] text-[var(--content-secondary)]">{lib.description}</p>
            <div className="flex items-center justify-between text-[12px] text-[var(--content-muted)]">
              <span>{lib.iconCount.toLocaleString("pt-BR")} ícones</span>
              <span>{lib.license}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
