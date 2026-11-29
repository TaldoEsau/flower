import type { PoemItem, PoetryDbRawResponse } from "@/types/poems";

const POETRYDB_BASE_URL = "https://poetrydb.org";

function slugifyId(author: string, title: string, index: number): string {
  return `pdb-${author}-${title}-${index}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function searchPoemsByAuthor(author: string): Promise<PoemItem[]> {
  const trimmed = author.trim();
  if (!trimmed) return [];

  const encodedAuthor = encodeURIComponent(trimmed);
  const url = `${POETRYDB_BASE_URL}/author/${encodedAuthor}`;

  const response = await fetch(url, {
    next: { revalidate: 3600 },
  });

  if (!response.ok) return [];

  const data: PoetryDbRawResponse[] | { status: number; reason: string } = await response.json();
  if (!Array.isArray(data)) return [];

  return data.map((item, idx) => ({
    id: slugifyId(item.author, item.title, idx),
    source: "poetrydb" as const,
    language: "en" as const,
    title: item.title,
    author: item.author,
    lines: item.lines,
  }));
}
