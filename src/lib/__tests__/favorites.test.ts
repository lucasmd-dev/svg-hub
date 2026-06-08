import { describe, it, expect, beforeEach, vi } from "vitest";

const store: Record<string, string> = {};
vi.stubGlobal("localStorage", {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; },
  clear: () => { for (const k of Object.keys(store)) delete store[k]; },
});

import { addFavorite, removeFavorite, isFavorite, getFavorites } from "../favorites";

beforeEach(() => localStorage.clear());

describe("favorites", () => {
  it("adds a favorite and finds it", () => {
    addFavorite("heroicons/home");
    expect(isFavorite("heroicons/home")).toBe(true);
  });

  it("returns false for non-favorited icon", () => {
    expect(isFavorite("heroicons/home")).toBe(false);
  });

  it("removes a favorite", () => {
    addFavorite("heroicons/home");
    removeFavorite("heroicons/home");
    expect(isFavorite("heroicons/home")).toBe(false);
  });

  it("getFavorites returns all ids", () => {
    addFavorite("heroicons/home");
    addFavorite("lucide/star");
    const favs = getFavorites();
    expect(favs).toContain("heroicons/home");
    expect(favs).toContain("lucide/star");
  });

  it("does not duplicate on double add", () => {
    addFavorite("heroicons/home");
    addFavorite("heroicons/home");
    expect(getFavorites().filter((id) => id === "heroicons/home")).toHaveLength(1);
  });

  it("getFavorites returns empty array initially", () => {
    expect(getFavorites()).toEqual([]);
  });
});
