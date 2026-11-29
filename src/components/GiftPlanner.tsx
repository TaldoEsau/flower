"use client";

import { useEffect, useMemo, useState } from "react";
import { DayCalendar } from "@/components/DayCalendar";
import { BOUQUET_PRESETS } from "@/lib/bouquet/presets";
import { formatDateLabel } from "@/lib/gifts/dates";
import { MAX_GIFT_DAYS } from "@/lib/gifts/resolve";
import type { GiftDayDraft, SelectionMode } from "@/lib/gifts/types";
import { listPoems } from "@/lib/poems/catalog";

type SavedSchedule = {
  id: string;
  email: string;
  createdAt: string;
  count?: number;
};

const DRAFT_KEY = "gift-flor-schedule-draft-v2";
/** Horário fixo do envio (cron diário). O usuário só escolhe o dia. */
const DEFAULT_TIME = "22:14";

const shell =
  "rounded-2xl border border-transparent bg-background p-3 shadow-border [-webkit-tap-highlight-color:transparent]";

const labelClass = "mb-1 block font-mono text-[10px] uppercase tracking-wide text-zinc-500";

const fieldClass =
  "w-full rounded-xl border border-transparent bg-white/5 px-2.5 py-2 font-mono text-xs text-zinc-100 outline-none hover:bg-white/10";

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-xs text-zinc-100 hover:bg-white/10 aria-pressed:bg-rose-400 aria-pressed:text-zinc-950 disabled:opacity-40 [-webkit-tap-highlight-color:transparent]";

function emptyDay(date: string): GiftDayDraft {
  return {
    date,
    time: DEFAULT_TIME,
    message: "",
    poemMode: "random",
    poemId: null,
    bouquetMode: "random",
    bouquetId: null,
    musicUrl: "",
  };
}

function normalizeDraftDays(raw: unknown): GiftDayDraft[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const day = item as Partial<GiftDayDraft> & { dayOfMonth?: number };
      if (typeof day.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day.date)) {
        return {
          ...emptyDay(day.date),
          ...day,
          date: day.date,
          time: typeof day.time === "string" && day.time ? day.time : DEFAULT_TIME,
        } satisfies GiftDayDraft;
      }
      return null;
    })
    .filter((day): day is GiftDayDraft => day != null)
    .slice(0, MAX_GIFT_DAYS);
}

function loadDraft(): { email: string; days: GiftDayDraft[] } {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return { email: "", days: [] };
    const parsed = JSON.parse(raw) as { email?: string; days?: unknown };
    return {
      email: typeof parsed.email === "string" ? parsed.email : "",
      days: normalizeDraftDays(parsed.days),
    };
  } catch {
    return { email: "", days: [] };
  }
}

export function GiftPlanner({
  onPreview,
}: {
  onPreview?: (day: GiftDayDraft) => void;
}) {
  const poems = useMemo(() => listPoems(), []);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [days, setDays] = useState<GiftDayDraft[]>([]);
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const [viewYear, setViewYear] = useState<number | null>(null);
  const [viewMonth, setViewMonth] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    schedule: SavedSchedule;
    links: Array<{ date: string; time: string; token: string; path: string }>;
  } | null>(null);

  useEffect(() => {
    const draft = loadDraft();
    setEmail(draft.email);
    setDays(draft.days);
    setActiveDate(draft.days[0]?.date ?? null);

    let year: number;
    let monthIndex: number;
    if (draft.days[0]?.date) {
      const [y, m] = draft.days[0].date.split("-").map(Number);
      year = y || new Date().getFullYear();
      monthIndex = m ? m - 1 : new Date().getMonth();
    } else {
      const now = new Date();
      year = now.getFullYear();
      monthIndex = now.getMonth();
    }
    setViewYear(year);
    setViewMonth(monthIndex);
    setReady(true);
  }, []);

  const persist = (nextEmail: string, nextDays: GiftDayDraft[]) => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ email: nextEmail, days: nextDays }));
    } catch {
      // ignore
    }
  };

  const toggleDate = (dateKey: string) => {
    setResult(null);
    setError(null);
    const exists = days.some((d) => d.date === dateKey);
    if (!exists && days.length >= MAX_GIFT_DAYS) {
      setError(`No máximo ${MAX_GIFT_DAYS} dias.`);
      return;
    }
    const next = exists
      ? days.filter((d) => d.date !== dateKey)
      : [...days, emptyDay(dateKey)].sort((a, b) => a.date.localeCompare(b.date));
    setDays(next);
    persist(email, next);
    if (!exists) setActiveDate(dateKey);
    else if (activeDate === dateKey) setActiveDate(next[0]?.date ?? null);
  };

  const patchDay = (date: string, patch: Partial<GiftDayDraft>) => {
    setResult(null);
    setDays((current) => {
      const next = current.map((day) => (day.date === date ? { ...day, ...patch } : day));
      persist(email, next);
      return next;
    });
  };

  const setAllMode = (field: "poemMode" | "bouquetMode", mode: SelectionMode) => {
    setResult(null);
    setDays((current) => {
      const next = current.map((day) => ({
        ...day,
        [field]: mode,
        ...(field === "poemMode" && mode === "random" ? { poemId: null } : {}),
        ...(field === "bouquetMode" && mode === "random" ? { bouquetId: null } : {}),
      }));
      persist(email, next);
      return next;
    });
  };

  const save = async () => {
    if (!email.trim()) {
      setError("Informe o e-mail que vai receber o presente.");
      return;
    }
    if (days.length === 0) {
      setError("Selecione pelo menos um dia no calendário.");
      return;
    }

    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const payloadDays = days.map((day) => ({
        ...day,
        time: DEFAULT_TIME,
        ...(poems.length === 0 ? { poemMode: "fixed" as const, poemId: null } : {}),
      }));

      const response = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, days: payloadDays }),
      });
      const data = (await response.json()) as {
        error?: string;
        schedule?: SavedSchedule;
        links?: Array<{ date: string; time: string; token: string; path: string }>;
      };
      if (!response.ok || !data.schedule || !data.links) {
        setError(data.error ?? "Não foi possível salvar a agenda.");
        return;
      }
      setResult({ schedule: data.schedule, links: data.links });
    } catch {
      setError("Falha de rede ao salvar a agenda.");
    } finally {
      setBusy(false);
    }
  };

  const selected = days.find((d) => d.date === activeDate) ?? null;
  const selectedKeys = days.map((d) => d.date);

  return (
    <div className={shell}>
      <p className={labelClass}>Agenda do presente</p>
      <p className="mb-3 font-mono text-[10px] leading-relaxed text-zinc-500">
        E-mail + até {MAX_GIFT_DAYS} dias no calendário. Em cada data: texto, poema, buquê e música. O
        e-mail sai às 22:09.
      </p>

      <label className={labelClass} htmlFor="gift-email">
        E-mail que recebe o link
      </label>
      <input
        id="gift-email"
        type="email"
        className={fieldClass}
        value={email}
        placeholder="teste@gmail.com"
        onChange={(event) => {
          const next = event.target.value;
          setEmail(next);
          persist(next, days);
          setResult(null);
        }}
      />

      <p className={`${labelClass} mt-3`}>Calendário</p>
      {ready && viewYear != null && viewMonth != null ? (
        <DayCalendar
          year={viewYear}
          monthIndex={viewMonth}
          selectedDates={selectedKeys}
          maxSelected={MAX_GIFT_DAYS}
          onMonthChange={(year, monthIndex) => {
            setViewYear(year);
            setViewMonth(monthIndex);
          }}
          onToggleDate={toggleDate}
        />
      ) : (
        <p className="font-mono text-[10px] text-zinc-500">Carregando calendário…</p>
      )}
      <p className="mt-1 font-mono text-[10px] text-zinc-500">
        {days.length === 0
          ? "Nenhuma data selecionada"
          : `${days.length}/${MAX_GIFT_DAYS} data(s) · toque de novo para remover`}
      </p>

      {days.length > 0 ? (
        <div className="mt-3 space-y-2">
          <div className="flex flex-wrap gap-1">
            <button type="button" className={chip} onClick={() => setAllMode("bouquetMode", "random")}>
              Buquês aleatórios
            </button>
            <button
              type="button"
              className={chip}
              disabled={poems.length === 0}
              onClick={() => setAllMode("poemMode", "random")}
            >
              Poemas aleatórios
            </button>
          </div>

          <div className="flex gap-1 overflow-x-auto pb-1">
            {days.map((day) => (
              <button
                key={day.date}
                type="button"
                aria-pressed={activeDate === day.date}
                className={`${chip} shrink-0 ${activeDate === day.date ? "bg-rose-400 text-zinc-950" : "bg-white/5"}`}
                onClick={() => {
                  setActiveDate(day.date);
                  onPreview?.(day);
                }}
              >
                {formatDateLabel(day.date)}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {selected ? (
        <div className="mt-3 space-y-3 border-t border-white/10 pt-3">
          <p className="font-mono text-[11px] text-rose-200">
            Presente — {formatDateLabel(selected.date)}
          </p>

          <div>
            <label className={labelClass} htmlFor={`msg-${selected.date}`}>
              Texto deste presente
            </label>
            <textarea
              id={`msg-${selected.date}`}
              className={`${fieldClass} min-h-24 resize-y`}
              value={selected.message}
              maxLength={420}
              placeholder="Mensagem que aparece com o buquê…"
              onChange={(event) => patchDay(selected.date, { message: event.target.value })}
            />
          </div>

          <div>
            <p className={labelClass}>Poema</p>
            {poems.length === 0 ? (
              <p className="font-mono text-[10px] leading-relaxed text-amber-200/90">
                Catálogo vazio. Inclua poemas em <code className="text-amber-100">src/lib/poems/catalog.ts</code>.
              </p>
            ) : (
              <>
                <div className="mb-2 flex gap-1">
                  <button
                    type="button"
                    className={chip}
                    aria-pressed={selected.poemMode === "random"}
                    onClick={() => patchDay(selected.date, { poemMode: "random", poemId: null })}
                  >
                    Aleatório
                  </button>
                  <button
                    type="button"
                    className={chip}
                    aria-pressed={selected.poemMode === "fixed"}
                    onClick={() =>
                      patchDay(selected.date, {
                        poemMode: "fixed",
                        poemId: selected.poemId ?? poems[0]?.id ?? null,
                      })
                    }
                  >
                    Escolher
                  </button>
                </div>
                {selected.poemMode === "fixed" ? (
                  <select
                    className={fieldClass}
                    value={selected.poemId ?? ""}
                    onChange={(event) =>
                      patchDay(selected.date, {
                        poemMode: "fixed",
                        poemId: event.target.value || null,
                      })
                    }
                  >
                    <option value="">Selecione…</option>
                    {poems.map((poem) => (
                      <option key={poem.id} value={poem.id}>
                        {poem.title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="font-mono text-[10px] text-zinc-500">
                    Um poema diferente a cada dia (sem repetir).
                  </p>
                )}
              </>
            )}
          </div>

          <div>
            <p className={labelClass}>Buquê</p>
            <div className="mb-2 flex gap-1">
              <button
                type="button"
                className={chip}
                aria-pressed={selected.bouquetMode === "random"}
                onClick={() => patchDay(selected.date, { bouquetMode: "random", bouquetId: null })}
              >
                Aleatório
              </button>
              <button
                type="button"
                className={chip}
                aria-pressed={selected.bouquetMode === "fixed"}
                onClick={() =>
                  patchDay(selected.date, {
                    bouquetMode: "fixed",
                    bouquetId: selected.bouquetId ?? BOUQUET_PRESETS[0]?.id ?? null,
                  })
                }
              >
                Escolher
              </button>
            </div>
            {selected.bouquetMode === "fixed" ? (
              <select
                className={fieldClass}
                value={selected.bouquetId ?? ""}
                onChange={(event) => {
                  const bouquetId = event.target.value || null;
                  patchDay(selected.date, { bouquetMode: "fixed", bouquetId });
                  if (bouquetId && onPreview) {
                    onPreview({ ...selected, bouquetMode: "fixed", bouquetId });
                  }
                }}
              >
                {BOUQUET_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.title}
                  </option>
                ))}
              </select>
            ) : (
              <p className="font-mono text-[10px] text-zinc-500">
                Um estilo diferente a cada dia (sem repetir enquanto houver presets).
              </p>
            )}
          </div>

          <div>
            <label className={labelClass} htmlFor={`music-${selected.date}`}>
              Música (YouTube ou Spotify)
            </label>
            <input
              id={`music-${selected.date}`}
              className={fieldClass}
              value={selected.musicUrl}
              placeholder="https://youtu.be/... ou open.spotify.com/..."
              onChange={(event) => patchDay(selected.date, { musicUrl: event.target.value })}
            />
          </div>

          {onPreview ? (
            <button type="button" className={`${chip} bg-white/5`} onClick={() => onPreview(selected)}>
              Pré-visualizar este dia
            </button>
          ) : null}
        </div>
      ) : null}

      <button
        type="button"
        className="mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full bg-rose-400 px-4 font-mono text-xs font-medium text-zinc-950 hover:bg-rose-300 disabled:cursor-wait disabled:opacity-70"
        disabled={busy}
        onClick={() => void save()}
      >
        {busy ? "Cadastrando…" : "Cadastrar agenda"}
      </button>

      {error ? <p className="mt-2 font-mono text-[10px] text-rose-300">{error}</p> : null}

      {result ? (
        <div className="mt-3 space-y-2 rounded-xl bg-white/5 p-3">
          <p className="font-mono text-[10px] uppercase tracking-wide text-zinc-400">
            Links para {result.schedule.email}
          </p>
          <p className="font-mono text-[10px] leading-relaxed text-zinc-500">
            Salvo criptografado no Supabase. No dia/horário, o cron envia o e-mail (em dev, a cada
            ~1 min; na Vercel, conforme vercel.json).
          </p>
          <ul className="space-y-1.5">
            {result.links.map((link) => (
              <li key={link.token} className="font-mono text-[11px] text-zinc-200">
                {formatDateLabel(link.date)}:{" "}
                <a
                  className="text-rose-300 underline underline-offset-2"
                  href={link.path}
                  target="_blank"
                  rel="noreferrer"
                >
                  {link.path}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
