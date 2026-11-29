import { NextResponse } from "next/server";
import { BRAZILIAN_LOVE_POEMS } from "@/data/brazilianLovePoems";
import { searchPoemsByAuthor } from "@/lib/poetryDbClient";

export const instant = false;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const source = searchParams.get("source") || "poetrydb";
  const query = (searchParams.get("q") || "").trim();

  if (source === "brazilian_curated") {
    const filtered = query
      ? BRAZILIAN_LOVE_POEMS.filter(
          (poem) =>
            poem.author.toLowerCase().includes(query.toLowerCase()) ||
            poem.title.toLowerCase().includes(query.toLowerCase()),
        )
      : BRAZILIAN_LOVE_POEMS;

    return NextResponse.json({ poems: filtered });
  }

  if (!query) {
    return NextResponse.json({ poems: [] });
  }

  const poems = await searchPoemsByAuthor(query);
  return NextResponse.json({ poems });
}
