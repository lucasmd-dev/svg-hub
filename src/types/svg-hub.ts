import type { LibraryId, IconStyle } from "@/lib/tokens";

/** Full icon data — stored in public/data/svg/[lib]/[name].json */
export interface SvgIcon {
  id: string;           // "heroicons/home-outline"
  name: string;         // "home-outline"
  library: LibraryId;
  style: IconStyle;
  categories: string[];
  tags: string[];
  markup: string;       // full <svg> string
  width: number;
  height: number;
  license: string;
  version: string;
}

/** Lightweight entry in the master index — no markup */
export interface IndexIcon {
  id: string;
  name: string;
  library: LibraryId;
  style: IconStyle;
  categories: string[];
  tags: string[];
  width: number;
  height: number;
}

/** Library metadata — stored in public/data/libraries.json */
export interface Library {
  id: LibraryId;
  name: string;
  description: string;
  iconCount: number;
  license: string;
  url: string;
  color: string;
  npmPackage: string;
}

export interface SearchParams {
  q?: string;
  library?: LibraryId;
  category?: string;
  style?: IconStyle;
  page?: number;
  limit?: number;
}

export interface SearchResult {
  icons: IndexIcon[];
  total: number;
  page: number;
  totalPages: number;
}
