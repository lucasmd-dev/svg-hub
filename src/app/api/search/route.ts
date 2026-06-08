import { type NextRequest, NextResponse } from "next/server";
import { getIndex } from "@/lib/icon-service";
import { searchIcons } from "@/lib/search";
import { translatePtBr } from "@/lib/pt-br-search";
import type { SearchParams } from "@/types/svg-hub";
import type { LibraryId, IconStyle } from "@/lib/tokens";

export const runtime = "nodejs";
export const revalidate = 3600;

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;

  const rawQ = sp.get("q") || undefined;
  const translatedQ = rawQ ? translatePtBr(rawQ)[1] ?? rawQ : undefined;

  const params: SearchParams = {
    q:        translatedQ,
    library:  (sp.get("library") || undefined) as LibraryId | undefined,
    category: sp.get("category") || undefined,
    style:    (sp.get("style")   || undefined) as IconStyle | undefined,
    page:     Number(sp.get("page")  ?? 1),
    limit:    Number(sp.get("limit") ?? 48),
  };

  const index = getIndex();
  const result = searchIcons(index, params);

  return NextResponse.json(result, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
