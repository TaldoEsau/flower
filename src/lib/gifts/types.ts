import type { SelectedGiftPoem } from "@/types/poems";

export type SelectionMode = "fixed" | "random";

/** Configuração de uma data, antes de resolver aleatórios. */
export type GiftDayDraft = {
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM (24h) */
  time: string;
  message: string;
  selectedPoem: SelectedGiftPoem | null;
  bouquetMode: SelectionMode;
  bouquetId: string | null;
  musicUrl: string;
};

export type GiftScheduleDraft = {
  email: string;
  days: GiftDayDraft[];
};

/** Presente já resolvido (poema/buquê fixos), pronto para o link. */
export type GiftDelivery = {
  token: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM */
  time: string;
  email: string;
  message: string;
  poemId: string | null;
  poemTitle: string | null;
  poemBody: string;
  giftPoem: SelectedGiftPoem | null;
  bouquetId: string;
  musicUrl: string;
  displayText: string;
  /** ISO quando o e-mail foi enviado com sucesso */
  sentAt?: string | null;
  /** ID da mensagem retornado pelo provedor de e-mail */
  emailMessageId?: string | null;
  /** último erro de envio, se houver */
  lastError?: string | null;
};

export type GiftSchedule = {
  id: string;
  email: string;
  createdAt: string;
  deliveries: GiftDelivery[];
};

export type CreateGiftScheduleInput = {
  email: string;
  days: GiftDayDraft[];
};
