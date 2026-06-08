const KEY = "svghub_favorites";

function load(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

function save(ids: string[]): void {
  localStorage.setItem(KEY, JSON.stringify(ids));
}

export function getFavorites(): string[] {
  return load();
}

export function isFavorite(id: string): boolean {
  return load().includes(id);
}

export function addFavorite(id: string): void {
  const current = load();
  if (!current.includes(id)) save([...current, id]);
}

export function removeFavorite(id: string): void {
  save(load().filter((fav) => fav !== id));
}
