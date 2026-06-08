import type { IndexIcon, SearchParams, SearchResult } from "@/types/svg-hub";

export function searchIcons(icons: IndexIcon[], params: SearchParams): SearchResult {
  const { q, library, category, style, page = 1, limit = 48 } = params;

  let results = icons;
  if (library)  results = results.filter((i) => i.library === library);
  if (category) results = results.filter((i) => i.categories.includes(category));
  if (style)    results = results.filter((i) => i.style === style);

  if (q && q.trim()) {
    const query = q.trim().toLowerCase();
    results = results
      .map((icon) => ({ icon, score: scoreIcon(icon, query) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.icon);
  }

  const total = results.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;

  return { icons: results.slice(start, start + limit), total, page: safePage, totalPages };
}

export function scoreIcon(icon: IndexIcon, query: string): number {
  const name = icon.name.toLowerCase();
  if (name === query) return 10;
  if (name.startsWith(query)) return 7;
  if (icon.tags.some((t) => t.toLowerCase() === query)) return 4;
  if (name.includes(query)) return 3;
  if (icon.tags.some((t) => t.toLowerCase().includes(query))) return 2;
  if (levenshtein(name, query) <= 2 && query.length >= 4) return 2;
  return 0;
}

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
  return dp[m][n];
}
