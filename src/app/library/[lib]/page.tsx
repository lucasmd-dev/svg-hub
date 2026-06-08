import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getLibraryById, getIndex } from "@/lib/icon-service";
import { ALL_LIBRARY_IDS } from "@/lib/tokens";
import SvgGrid from "@/components/icons/SvgGrid";
import type { IndexIcon } from "@/types/svg-hub";

export const revalidate = 86400;

export async function generateStaticParams() {
  return ALL_LIBRARY_IDS.map((lib) => ({ lib }));
}

interface Props {
  params: Promise<{ lib: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lib } = await params;
  const library = getLibraryById(lib);
  if (!library) return {};
  return {
    title: `${library.name} — SVG Hub`,
    description: library.description,
  };
}

export default async function LibraryPage({ params }: Props) {
  const { lib } = await params;
  const library = getLibraryById(lib);
  if (!library) notFound();

  const index = getIndex();
  const icons = index.filter((i) => i.library === lib) as IndexIcon[];

  return (
    <div className="px-6 py-10">
      <nav className="mb-8 flex items-center gap-2 text-[12px] text-[var(--content-muted)]">
        <Link href="/library" className="hover:text-[var(--content)]">Bibliotecas</Link>
        <span>/</span>
        <span className="text-[var(--content-secondary)]">{library.name}</span>
      </nav>

      <div className="mb-10 flex items-start gap-4">
        <span className="mt-1.5 size-4 rounded-full" style={{ background: library.color }} />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--content)]">{library.name}</h1>
          <p className="mt-2 text-[var(--content-secondary)]">{library.description}</p>
          <div className="mt-3 flex gap-4 text-[13px] text-[var(--content-muted)]">
            <span>{icons.length.toLocaleString("pt-BR")} ícones</span>
            <span>{library.license}</span>
            <a href={library.url} target="_blank" rel="noopener noreferrer" className="text-[var(--brand-light)] hover:underline">{library.url}</a>
          </div>
        </div>
      </div>

      <SvgGrid icons={icons} />
    </div>
  );
}
