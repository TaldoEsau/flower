import { BOUQUET_PRESETS } from "@/lib/bouquet/presets";
import { compareDateTime, isValidTime, parseDateKey } from "@/lib/gifts/dates";
import type { GiftDayDraft, GiftDelivery } from "@/lib/gifts/types";
import { poemBodyFromSelection } from "@/lib/poems/display";

export const MAX_GIFT_DAYS = 3;

function shuffle<T>(items: readonly T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j]!, next[i]!];
  }
  return next;
}

function pickUniqueBouquet(
  used: Set<string>,
  preferredId: string | null,
  mode: "fixed" | "random",
) {
  const pool = BOUQUET_PRESETS;
  if (mode === "fixed" && preferredId) {
    const found = pool.find((item) => item.id === preferredId);
    if (found) {
      used.add(found.id);
      return found;
    }
  }

  const available = pool.filter((item) => !used.has(item.id));
  const source = available.length > 0 ? available : [...pool];
  const chosen = shuffle(source)[0]!;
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
  const usedBouquets = new Set<string>();
  const sorted = [...days].sort(compareDateTime);

  return sorted.map((day) => {
    const bouquet = pickUniqueBouquet(usedBouquets, day.bouquetId, day.bouquetMode);
    const giftPoem = day.selectedPoem;
    const poemBody = poemBodyFromSelection(giftPoem);
    const message = day.message.trim();

    return {
      token: makeToken(),
      date: day.date,
      time: day.time,
      email: email.trim().toLowerCase(),
      message,
      poemId: giftPoem?.id ?? null,
      poemTitle: giftPoem?.title ?? null,
      poemBody,
      giftPoem: giftPoem ?? null,
      bouquetId: bouquet.id,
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

  return null;
}
