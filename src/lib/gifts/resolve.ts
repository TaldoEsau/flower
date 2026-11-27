import { BOUQUET_PRESETS } from "@/lib/bouquet/presets";
import { compareDateTime, isValidTime, parseDateKey } from "@/lib/gifts/dates";
import type { GiftDayDraft, GiftDelivery } from "@/lib/gifts/types";
import { getPoem, listPoems } from "@/lib/poems/catalog";

export const MAX_GIFT_DAYS = 3;

function shuffle<T>(items: readonly T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j]!, next[i]!];
  }
  return next;
}

function pickUnique<T extends { id: string }>(
  pool: readonly T[],
  used: Set<string>,
  preferredId: string | null,
  mode: "fixed" | "random",
): T | null {
  if (mode === "fixed" && preferredId) {
    const found = pool.find((item) => item.id === preferredId);
    if (found) {
      used.add(found.id);
      return found;
    }
  }

  const available = pool.filter((item) => !used.has(item.id));
  if (available.length === 0) {
    if (pool.length === 0) return null;
    const chosen = shuffle([...pool])[0]!;
    used.add(chosen.id);
    return chosen;
  }
  const chosen = shuffle(available)[0]!;
  used.add(chosen.id);
  return chosen;
}

export function buildDisplayText(poemBody: string, message: string): string {
  const poem = poemBody.trim();
  const note = message.trim();
  if (poem && note) return `${poem}\n\n${note}`;
  return poem || note;
}

export function resolveDeliveries(
  email: string,
  days: GiftDayDraft[],
  makeToken: () => string,
): GiftDelivery[] {
  const poems = listPoems();
  const bouquets = BOUQUET_PRESETS;
  const usedPoems = new Set<string>();
  const usedBouquets = new Set<string>();

  const sorted = [...days].sort(compareDateTime);

  return sorted.map((day) => {
    const poem =
      day.poemMode === "fixed" && day.poemId
        ? getPoem(day.poemId)
        : pickUnique(poems, usedPoems, day.poemId, day.poemMode);

    if (poem) usedPoems.add(poem.id);

    const bouquet = pickUnique(bouquets, usedBouquets, day.bouquetId, day.bouquetMode);
    const bouquetId = bouquet?.id ?? bouquets[0]!.id;
    const poemBody = poem?.body ?? "";
    const message = day.message.trim();

    return {
      token: makeToken(),
      date: day.date,
      time: day.time,
      email: email.trim().toLowerCase(),
      message,
      poemId: poem?.id ?? null,
      poemTitle: poem?.title ?? null,
      poemBody,
      bouquetId,
      musicUrl: day.musicUrl.trim(),
      displayText: buildDisplayText(poemBody, message),
    };
  });
}

export function validateScheduleDraft(email: string, days: GiftDayDraft[]): string | null {
  const trimmed = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return "Informe um e-mail válido.";
  }
  if (days.length === 0) {
    return "Escolha pelo menos um dia no calendário.";
  }
  if (days.length > MAX_GIFT_DAYS) {
    return `No máximo ${MAX_GIFT_DAYS} dias por agenda.`;
  }

  const seen = new Set<string>();
  for (const day of days) {
    if (!parseDateKey(day.date)) {
      return "Há uma data inválida na agenda.";
    }
    if (!isValidTime(day.time)) {
      return `Data ${day.date}: informe um horário válido (HH:MM).`;
    }
    if (seen.has(day.date)) {
      return "Há datas repetidas na agenda.";
    }
    seen.add(day.date);

    if (day.bouquetMode === "fixed" && !day.bouquetId) {
      return `Data ${day.date}: escolha um buquê ou use aleatório.`;
    }
  }

  const poems = listPoems();
  if (poems.length > 0) {
    for (const day of days) {
      if (day.poemMode === "fixed" && !day.poemId) {
        return `Data ${day.date}: escolha um poema ou use aleatório.`;
      }
    }
    const fixedPoemIds = new Set(
      days.filter((d) => d.poemMode === "fixed" && d.poemId).map((d) => d.poemId!),
    );
    const randomPoemDays = days.filter((d) => d.poemMode === "random").length;
    const freePoems = Math.max(0, poems.length - fixedPoemIds.size);
    if (randomPoemDays > freePoems) {
      return `Poemas insuficientes no catálogo para ${randomPoemDays} dia(s) aleatório(s) sem repetir. Adicione mais em src/lib/poems/catalog.ts.`;
    }
  }

  return null;
}
