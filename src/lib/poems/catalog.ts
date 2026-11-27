/**
 * Catálogo de poemas do Gift Flor.
 *
 * Como subir os seus:
 * 1. Copie o bloco de exemplo abaixo
 * 2. Preencha `id` (único, sem espaços), `title` e `body`
 * 3. Use `\n` para quebras de linha no corpo
 *
 * No planejador, cada dia pode fixar um poema ou usar aleatório
 * (sem repetir o mesmo poema nos outros dias da agenda).
 */

export type PoemEntry = {
  id: string;
  title: string;
  body: string;
  /** opcional — só para organização */
  tags?: string[];
};

export const POEMS: readonly PoemEntry[] = [
  // {
  //   id: "exemplo-amanhecer",
  //   title: "Amanhecer",
  //   body: "Linha um do poema\nLinha dois\nLinha três",
  //   tags: ["leve", "manhã"],
  // },
];

export function getPoem(id: string | null | undefined): PoemEntry | null {
  if (!id) return null;
  return POEMS.find((poem) => poem.id === id) ?? null;
}

export function listPoems(): readonly PoemEntry[] {
  return POEMS;
}
