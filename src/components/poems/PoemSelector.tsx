"use client";

import { useEffect, useState } from "react";
import { FAMOUS_POETRYDB_AUTHORS } from "@/data/famousAuthors";
import type { PoemItem, SelectedGiftPoem } from "@/types/poems";

const labelClass = "mb-1 block font-mono text-[10px] uppercase tracking-wide text-zinc-500";
const fieldClass =
  "w-full rounded-xl border border-transparent bg-white/5 px-2.5 py-2 font-mono text-xs text-zinc-100 outline-none hover:bg-white/10";
const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-xs text-zinc-100 hover:bg-white/10 aria-pressed:bg-rose-400 aria-pressed:text-zinc-950 disabled:opacity-40";

export function PoemSelector({
  onSelectPoem,
  selectedPoemId,
}: {
  onSelectPoem: (poem: SelectedGiftPoem) => void;
  selectedPoemId?: string;
}) {
  const [activeTab, setActiveTab] = useState<"poetrydb" | "brazilian_curated">("brazilian_curated");
  const [query, setQuery] = useState("");
  const [poems, setPoems] = useState<PoemItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activePoem, setActivePoem] = useState<PoemItem | null>(null);

  async function fetchPoems(source: "poetrydb" | "brazilian_curated", searchQuery: string) {
    setLoading(true);
    setError(null);
    setActivePoem(null);
    if (source === "poetrydb") setPoems([]);
    try {
      const params = new URLSearchParams({ source, q: searchQuery });
      const res = await fetch(`/api/poems?${params.toString()}`);
      if (!res.ok) throw new Error("Erro ao carregar poemas.");
      const data = (await res.json()) as { poems?: PoemItem[] };
      setPoems(data.poems || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
      setPoems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (activeTab === "brazilian_curated") {
      void fetchPoems("brazilian_curated", query);
    } else if (query.trim()) {
      void fetchPoems("poetrydb", query);
    } else {
      setPoems([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só troca de aba
  }, [activeTab]);

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    void fetchPoems(activeTab, query);
  }

  function handleSelectFamousAuthor(author: string) {
    setActiveTab("poetrydb");
    setQuery(author);
    void fetchPoems("poetrydb", author);
  }

  function handleConfirmAttach() {
    if (!activePoem) return;
    onSelectPoem(activePoem);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-transparent bg-white/5 p-3">
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          className={chip}
          aria-pressed={activeTab === "brazilian_curated"}
          onClick={() => {
            setActiveTab("brazilian_curated");
            setQuery("");
            setActivePoem(null);
          }}
        >
          Clássicos BR
        </button>
        <button
          type="button"
          className={chip}
          aria-pressed={activeTab === "poetrydb"}
          onClick={() => {
            setActiveTab("poetrydb");
            setQuery("");
            setActivePoem(null);
          }}
        >
          Poemas Clássicos
        </button>
      </div>

      {activeTab === "poetrydb" ? (
        <div>
          <p className={labelClass}>Autores conhecidos</p>
          <div className="flex max-h-24 flex-wrap gap-1 overflow-y-auto">
            {FAMOUS_POETRYDB_AUTHORS.map((author) => (
              <button
                key={author}
                type="button"
                disabled={loading}
                className={`${chip} h-7 px-2 text-[10px] ${
                  query.toLowerCase() === author.toLowerCase() ? "bg-rose-400 text-zinc-950" : "bg-black/30"
                }`}
                onClick={() => handleSelectFamousAuthor(author)}
              >
                {author}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSearchSubmit} className="flex gap-1.5">
        <input
          className={fieldClass}
          value={query}
          disabled={loading}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={
            activeTab === "poetrydb"
              ? "Autor em inglês (ex: Shakespeare)…"
              : "Filtrar autor ou título…"
          }
        />
        <button type="submit" disabled={loading} className={`${chip} shrink-0 bg-white/10`}>
          {loading && activeTab === "poetrydb" ? "Buscando…" : "Buscar"}
        </button>
      </form>

      {error ? <p className="font-mono text-[10px] text-rose-300">{error}</p> : null}

      <div className="grid gap-2">
        <div className="max-h-40 space-y-1 overflow-y-auto pr-1" aria-busy={loading}>
          {loading ? (
            <div className="flex items-center gap-2 rounded-xl bg-black/25 px-2.5 py-3">
              <span
                className="size-3.5 shrink-0 animate-spin rounded-full border-2 border-zinc-600 border-t-rose-300"
                aria-hidden="true"
              />
              <p className="font-mono text-[10px] text-zinc-400">
                {activeTab === "poetrydb"
                  ? `Buscando poemas${query.trim() ? ` de ${query.trim()}` : ""}…`
                  : "Carregando…"}
              </p>
            </div>
          ) : poems.length === 0 ? (
            <p className="font-mono text-[10px] text-zinc-500">
              {activeTab === "poetrydb"
                ? "Escolha um autor ou pesquise pelo nome."
                : "Nenhum poema encontrado."}
            </p>
          ) : (
            poems.map((poem) => (
              <button
                key={poem.id}
                type="button"
                onClick={() => setActivePoem(poem)}
                className={`w-full rounded-xl px-2.5 py-2 text-left font-mono transition ${
                  activePoem?.id === poem.id
                    ? "bg-rose-400/20 text-rose-100"
                    : "bg-black/25 text-zinc-200 hover:bg-white/10"
                }`}
              >
                <span className="block text-xs">{poem.title}</span>
                <span className="mt-0.5 block text-[10px] text-zinc-500">{poem.author}</span>
              </button>
            ))
          )}
        </div>

        <div className="rounded-xl bg-black/30 p-3">
          {activePoem ? (
            <div className="space-y-3">
              <div>
                <p className="font-mono text-xs text-zinc-100">{activePoem.title}</p>
                <p className="font-mono text-[10px] text-zinc-500">{activePoem.author}</p>
              </div>

              <div className="max-h-40 overflow-y-auto whitespace-pre-line font-serif text-sm italic leading-relaxed text-rose-100/90">
                {activePoem.lines.map((line, index) => (
                  <p key={`${activePoem.id}-${index}`} className={line === "" ? "h-3" : undefined}>
                    {line}
                  </p>
                ))}
              </div>

              <button
                type="button"
                className={`${chip} w-full justify-center bg-rose-400/90 text-zinc-950 hover:bg-rose-300`}
                onClick={handleConfirmAttach}
              >
                {selectedPoemId === activePoem.id ? "Poema anexado ✓" : "Anexar poema"}
              </button>
            </div>
          ) : (
            <p className="font-mono text-[10px] text-zinc-500">
              Selecione um poema para visualizar e anexar.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
