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
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-[12px] text-[var(--content-muted)]">
        <Link href="/" className="transition-colors hover:text-[var(--content)]">Início</Link>
        <span>/</span>
        <Link href={`/library/${icon.library}`} className="transition-colors hover:text-[var(--content)]">
          {libMeta?.name ?? icon.library}
        </Link>
        <span>/</span>
        <span className="text-[var(--content-secondary)]">{icon.name}</span>
      </nav>

      <div className="mx-auto grid max-w-6xl gap-0 lg:grid-cols-[1fr_380px]">
        {/* Left: editor + similar */}
        <div className="flex flex-col gap-10 border-[var(--line)] pb-10 pr-0 lg:border-r lg:pr-10">
          <SvgPreview markup={icon.markup} name={icon.name} iconStyle={icon.style} />

          {similar.length > 0 && (
            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Similares</p>
              <SvgGrid icons={similar as IndexIcon[]} />
            </div>
          )}
        </div>

        {/* Right: meta + code + actions */}
        <div className="flex flex-col gap-6 pl-0 pt-8 lg:pl-8 lg:pt-0">
          {/* Title row */}
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-[var(--content)]">{icon.name}</h1>
            <FavoriteButton id={icon.id} />
          </div>

          {/* Meta badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="flex items-center gap-1.5 rounded-full border border-[var(--brand-border)] bg-[var(--brand-soft)] px-3 py-1 text-[12px] text-[var(--brand-light)]"
              style={{ borderColor: `${libMeta?.color ?? "var(--brand)"}40`, background: `${libMeta?.color ?? "var(--brand)"}18`, color: libMeta?.color ?? "var(--brand-light)" }}
            >
              <span className="size-1.5 rounded-full" style={{ background: libMeta?.color ?? "var(--brand)" }} />
              {libMeta?.name ?? icon.library}
            </span>
            <span className="rounded-full border border-[var(--line)] bg-[var(--surface-card)] px-3 py-1 text-[11px] text-[var(--content-muted)]">
              {icon.style}
            </span>
            {lib && (
              <span className="rounded-full border border-[var(--line)] bg-[var(--surface-card)] px-3 py-1 text-[11px] text-[var(--content-muted)]">
                {lib.license}
              </span>
            )}
          </div>

          {/* Categories */}
          {icon.categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {icon.categories.map((cat) => (
                <Link key={cat} href={`/browse/${encodeURIComponent(cat)}`}
                  className="rounded-lg border border-[var(--line)] bg-[var(--surface-card)] px-2.5 py-1 text-[11px] text-[var(--content-muted)] transition-all hover:border-[var(--brand-border)] hover:text-[var(--brand-light)]">
                  {cat}
                </Link>
              ))}
            </div>
          )}

          {/* Tags */}
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-[var(--content-muted)]">Tags</p>
            <div className="flex flex-wrap gap-1.5">
              {icon.tags.slice(0, 16).map((tag) => (
                <Link key={tag} href={`/search?q=${encodeURIComponent(tag)}`}
                  className="rounded-md border border-[var(--line)] bg-[var(--surface-card)] px-2 py-0.5 text-[10px] text-[var(--content-muted)] transition-all hover:border-[var(--line-strong)] hover:text-[var(--content)]">
                  {tag}
                </Link>
              ))}
            </div>
          </div>

          <div className="h-px bg-[var(--line)]" />

          {/* Code copy panel */}
          <CopyPanel markup={icon.markup} name={icon.name} />

          <div className="h-px bg-[var(--line)]" />

          {/* License + source link */}
          {lib && (
            <div className="flex items-center justify-between text-[11px] text-[var(--content-muted)]">
              <span>{lib.license} License</span>
              <a href={lib.url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1 transition-colors hover:text-[var(--content)] hover:underline">
                {lib.name}
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
