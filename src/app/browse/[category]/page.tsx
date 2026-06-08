import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getIndex } from "@/lib/icon-service";
import { CATEGORIES } from "@/lib/tokens";
import SvgGrid from "@/components/icons/SvgGrid";
import type { IndexIcon } from "@/types/svg-hub";

export const revalidate = 86400;

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ category: encodeURIComponent(cat) }));
}

interface Props {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const cat = decodeURIComponent(category);
  return {
    title: `${cat} — SVG Hub`,
    description: `Navegue por ícones SVG na categoria ${cat}.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const cat = decodeURIComponent(category);
  if (!CATEGORIES.includes(cat as typeof CATEGORIES[number])) notFound();

  const index = getIndex();
  const icons = index.filter((i) => i.categories.includes(cat)) as IndexIcon[];

  return (
    <div className="px-6 py-10">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-[var(--content)]">{cat}</h1>
      <p className="mb-8 text-[var(--content-secondary)]">{icons.length.toLocaleString("pt-BR")} ícones</p>
      <SvgGrid icons={icons} />
    </div>
  );
}
