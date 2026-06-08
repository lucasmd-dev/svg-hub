// SERVER-ONLY — uses fs. Do not import in client components.
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import type { SvgIcon, IndexIcon, Library } from "@/types/svg-hub";

const DATA = join(process.cwd(), "public", "data");

let _index: IndexIcon[] | null = null;
let _libraries: Library[] | null = null;

export function getIndex(): IndexIcon[] {
  if (!_index) _index = JSON.parse(readFileSync(join(DATA, "index.json"), "utf-8"));
  return _index!;
}

export function getLibraries(): Library[] {
  if (!_libraries) _libraries = JSON.parse(readFileSync(join(DATA, "libraries.json"), "utf-8"));
  return _libraries!;
}

export function getLibraryById(id: string): Library | null {
  return getLibraries().find((l) => l.id === id) ?? null;
}

export function getIconById(id: string): SvgIcon | null {
  const slashIdx = id.indexOf("/");
  const library = id.slice(0, slashIdx);
  const name = id.slice(slashIdx + 1);
  const path = join(DATA, "svg", library, `${name}.json`);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf-8"));
}

export function getSimilarIcons(icon: SvgIcon, limit = 8): IndexIcon[] {
  const index = getIndex();
  return index
    .filter((i) => i.id !== icon.id && i.library === icon.library)
    .filter((i) => i.tags.some((t) => icon.tags.includes(t)))
    .slice(0, limit);
}
