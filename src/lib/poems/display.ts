import type { SelectedGiftPoem } from "@/types/poems";

export function poemBodyFromSelection(poem: SelectedGiftPoem | null | undefined): string {
  if (!poem) return "";
  return [`${poem.title}`, `— ${poem.author}`, "", ...poem.lines].join("\n");
}
