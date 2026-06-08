export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export type LibraryId =
  | "simple-icons"
  | "heroicons"
  | "lucide"
  | "tabler"
  | "feather"
  | "bootstrap"
  | "remix"
  | "boxicons";

export const LIBRARY_META: Record<LibraryId, { name: string; color: string; url: string }> = {
  "simple-icons": { name: "Simple Icons", color: "#F97316", url: "https://simpleicons.org" },
  heroicons:      { name: "Heroicons",    color: "#3B82F6", url: "https://heroicons.com" },
  lucide:         { name: "Lucide",       color: "#10B981", url: "https://lucide.dev" },
  tabler:         { name: "Tabler Icons", color: "#F59E0B", url: "https://tabler.io/icons" },
  feather:        { name: "Feather",      color: "#6366F1", url: "https://feathericons.com" },
  bootstrap:      { name: "Bootstrap Icons", color: "#06B6D4", url: "https://icons.getbootstrap.com" },
  remix:          { name: "Remix Icons",  color: "#8B5CF6", url: "https://remixicon.com" },
  boxicons:       { name: "Boxicons",     color: "#14B8A6", url: "https://boxicons.com" },
};

export const ALL_LIBRARY_IDS = Object.keys(LIBRARY_META) as LibraryId[];

export const CATEGORIES = [
  "Interface", "Logos", "Tecnologia", "Pessoas", "Transporte",
  "Negócios", "Natureza", "Gaming", "IA", "Financeiro",
  "Arte", "Comida", "Saúde", "Educação", "Comunicação",
  "Mídia", "Segurança", "Clima", "Esporte", "Outro",
] as const;

export type Category = typeof CATEGORIES[number];

export type IconStyle = "outline" | "filled" | "duotone" | "color" | "mono";
