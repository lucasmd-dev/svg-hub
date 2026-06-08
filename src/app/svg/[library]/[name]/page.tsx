import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getIconById, getSimilarIcons, getLibraryById } from "@/lib/icon-service";
import { LIBRARY_META } from "@/lib/tokens";
import SvgPreview from "@/components/icons/SvgPreview";
import CopyPanel from "@/components/icons/CopyPanel";
import FavoriteButton from "@/components/icons/FavoriteButton";
import SvgGrid from "@/components/icons/SvgGrid";
import type { IndexIcon } from "@/types/svg-hub";

export const revalidate = 86400;

interface Props {
  params: Promise<{ library: string; name: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { library, name } = await params;
  const icon = getIconById(`${library}/${name}`);
  if (!icon) return {};
  const libName = LIBRARY_META[icon.library]?.name ?? icon.library;
  return {
    title: `${icon.name} — ${libName} | SVG Hub`,
    description: `Download e cópia do ícone "${icon.name}" da biblioteca ${libName}. Tags: ${icon.tags.slice(0, 6).join(", ")}.`,
    openGraph: {
      images: [`/api/og?id=${encodeURIComponent(icon.id)}`],
    },
  };
}

export default async function SvgDetailPage({ params }: Props) {
  const { library, name } = await params;
  const icon = getIconById(`${library}/${name}`);
  if (!icon) notFound();

  const similar = getSimilarIcons(icon, 8);
  const libMeta = LIBRARY_META[icon.library];
  const lib = getLibraryById(icon.library);

  return (
    <div className="min-h-screen px-6 py-8">
      <nav className="mb-8 flex items-center gap-2 text-[12px] text-[var(--content-muted)]">
        <Link href="/" className="hover:text-[var(--content)]">Início</Link>
        <span>/</span>
        <Link href={`/library/${icon.library}`} className="hover:text-[var(--content)]">{libMeta?.name ?? icon.library}</Link>
        <span>/</span>
        <span className="text-[var(--content-secondary)]">{icon.name}</span>
      </nav>

      <div className="mx-auto grid max-w-5xl gap-0 lg:grid-cols-[1fr_360px]">
        {/* Left: preview + similar */}
        <div className="flex flex-col gap-8 border-[var(--line)] pb-8 pr-0 lg:border-r lg:pr-8">
          <SvgPreview markup={icon.markup} name={icon.name} />

          {similar.length > 0 && (
            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Similares</p>
              <SvgGrid icons={similar as IndexIcon[]} />
            </div>
          )}
        </div>

        {/* Right: info + copy */}
        <div className="flex flex-col gap-6 pl-0 pt-8 lg:pl-8 lg:pt-0">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--content)]">{icon.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full border border-[var(--brand-border)] bg-[var(--brand-soft)] px-3 py-1 text-[12px] text-[var(--brand-light)]">
                <span className="size-1.5 rounded-full bg-[var(--brand)]" />
                {libMeta?.name ?? icon.library}
              </span>
              <span className="rounded-full border border-[var(--line)] bg-[var(--surface-card)] px-3 py-1 text-[11px] text-[var(--content-muted)]">{icon.style}</span>
              {lib && <span className="rounded-full border border-[var(--line)] bg-[var(--surface-card)] px-3 py-1 text-[11px] text-[var(--content-muted)]">{lib.license}</span>}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Tags</p>
            <div className="flex flex-wrap gap-2">
              {icon.tags.map((tag) => (
                <Link key={tag} href={`/search?q=${tag}`}
                  className="rounded-lg border border-[var(--line)] bg-[var(--surface-card)] px-2.5 py-1 text-[11px] text-[var(--content-muted)] transition-all hover:border-[var(--line-strong)] hover:text-[var(--content)]">
                  {tag}
                </Link>
              ))}
            </div>
          </div>

          <div className="h-px bg-[var(--line)]" />
          <CopyPanel markup={icon.markup} name={icon.name} />
          <div className="h-px bg-[var(--line)]" />

          <div className="flex gap-2">
            <a href={`data:image/svg+xml,${encodeURIComponent(icon.markup)}`} download={`${icon.name}.svg`}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[var(--brand-bright)] to-[var(--brand)] py-3 text-[14px] font-semibold text-white shadow-[0_4px_20px_var(--brand-glow)] transition-all hover:shadow-[0_6px_28px_var(--brand-glow-strong)]">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              Download SVG
            </a>
            <FavoriteButton id={icon.id} />
          </div>

          {lib && (
            <p className="text-center text-[11px] text-[var(--content-muted)]">
              {lib.license} License ·{" "}
              <a href={lib.url} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--content)] hover:underline">{lib.name}</a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
