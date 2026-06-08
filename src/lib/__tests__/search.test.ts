import { describe, it, expect } from "vitest";
import { searchIcons, scoreIcon } from "../search";
import type { IndexIcon } from "@/types/svg-hub";

const icons: IndexIcon[] = [
  { id: "heroicons/home", name: "home", library: "heroicons", style: "outline",
    categories: ["Interface"], tags: ["home", "house", "navigation"], width: 24, height: 24 },
  { id: "heroicons/user", name: "user", library: "heroicons", style: "outline",
    categories: ["Pessoas"], tags: ["user", "person", "account"], width: 24, height: 24 },
  { id: "lucide/home", name: "home", library: "lucide", style: "outline",
    categories: ["Interface"], tags: ["home", "house"], width: 24, height: 24 },
  { id: "lucide/star", name: "star", library: "lucide", style: "outline",
    categories: ["Interface"], tags: ["star", "favorite", "bookmark"], width: 24, height: 24 },
  { id: "simple-icons/github", name: "github", library: "simple-icons", style: "color",
    categories: ["Logos"], tags: ["github", "git", "code"], width: 24, height: 24 },
];

describe("searchIcons", () => {
  it("returns all icons when no filters applied", () => {
    const result = searchIcons(icons, {});
    expect(result.total).toBe(5);
    expect(result.page).toBe(1);
  });

  it("filters by library", () => {
    const result = searchIcons(icons, { library: "heroicons" });
    expect(result.total).toBe(2);
    expect(result.icons.every((i) => i.library === "heroicons")).toBe(true);
  });

  it("filters by category", () => {
    const result = searchIcons(icons, { category: "Pessoas" });
    expect(result.total).toBe(1);
    expect(result.icons[0].name).toBe("user");
  });

  it("filters by style", () => {
    const result = searchIcons(icons, { style: "color" });
    expect(result.total).toBe(1);
    expect(result.icons[0].id).toBe("simple-icons/github");
  });

  it("ranks exact name match highest", () => {
    const result = searchIcons(icons, { q: "home" });
    expect(result.icons[0].name).toBe("home");
  });

  it("finds icon by tag match", () => {
    const result = searchIcons(icons, { q: "person" });
    expect(result.icons.some((i) => i.name === "user")).toBe(true);
  });

  it("paginates correctly", () => {
    const result = searchIcons(icons, { page: 1, limit: 2 });
    expect(result.icons).toHaveLength(2);
    expect(result.totalPages).toBe(3);
  });

  it("returns correct page 2", () => {
    const result = searchIcons(icons, { page: 2, limit: 2 });
    expect(result.page).toBe(2);
    expect(result.icons).toHaveLength(2);
  });

  it("combines library + query filter", () => {
    const result = searchIcons(icons, { library: "lucide", q: "home" });
    expect(result.total).toBe(1);
    expect(result.icons[0].id).toBe("lucide/home");
  });
});

describe("scoreIcon", () => {
  it("scores exact name match as 10", () => {
    expect(scoreIcon(icons[0], "home")).toBe(10);
  });

  it("scores prefix match as 7", () => {
    expect(scoreIcon(icons[0], "hom")).toBe(7);
  });

  it("scores tag match as 4", () => {
    expect(scoreIcon(icons[1], "person")).toBe(4);
  });

  it("scores partial name match as 3", () => {
    expect(scoreIcon(icons[3], "tar")).toBe(3);
  });

  it("scores 0 for no match", () => {
    expect(scoreIcon(icons[0], "zzz")).toBe(0);
  });
});
