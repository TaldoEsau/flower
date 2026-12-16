import { sealJson, unsealJson } from "@/lib/crypto/seal";
import { getSupabaseAdmin, type GiftDeliveryRow } from "@/lib/supabase/server";
import { nowPartsInTimezone } from "@/lib/gifts/timezone";
import type { GiftDelivery, GiftSchedule } from "@/lib/gifts/types";
import type { SelectedGiftPoem } from "@/types/poems";

/** Campos sensíveis — nunca em plaintext no banco. */
export type DeliverySecrets = {
  email: string;
  message: string;
  poemId: string | null;
  poemTitle: string | null;
  poemBody: string;
  giftPoem: SelectedGiftPoem | null;
  musicUrl: string;
  displayText: string;
};

function rowToDelivery(row: GiftDeliveryRow): GiftDelivery {
  const secrets = unsealJson<DeliverySecrets>(row.sealed, row.iv);
  return {
    token: row.token,
    date: row.deliver_date,
    time: row.deliver_time.slice(0, 5),
    bouquetId: row.bouquet_id,
    email: secrets.email,
    message: secrets.message,
    poemId: secrets.poemId,
    poemTitle: secrets.poemTitle,
    poemBody: secrets.poemBody,
    giftPoem: secrets.giftPoem ?? null,
    musicUrl: secrets.musicUrl,
    displayText: secrets.displayText,
    sentAt: row.sent_at,
    emailMessageId: row.resend_id,
    lastError: row.last_error,
  };
}

function deliveryToRow(delivery: GiftDelivery, scheduleId: string): GiftDeliveryRow {
  const { sealed, iv } = sealJson<DeliverySecrets>({
    email: delivery.email,
    message: delivery.message,
    poemId: delivery.poemId,
    poemTitle: delivery.poemTitle,
    poemBody: delivery.poemBody,
    giftPoem: delivery.giftPoem ?? null,
    musicUrl: delivery.musicUrl,
    displayText: delivery.displayText,
  });

  return {
    token: delivery.token,
    schedule_id: scheduleId,
    deliver_date: delivery.date,
    deliver_time: delivery.time,
    bouquet_id: delivery.bouquetId,
    sealed,
    iv,
    sent_at: delivery.sentAt ?? null,
    resend_id: delivery.emailMessageId ?? null,
    last_error: delivery.lastError ?? null,
    created_at: new Date().toISOString(),
  };
}

export async function saveSchedule(schedule: GiftSchedule): Promise<GiftSchedule> {
  const supabase = getSupabaseAdmin();
  const rows = schedule.deliveries.map((delivery) =>
    deliveryToRow(
      {
        ...delivery,
        sentAt: delivery.sentAt ?? null,
        emailMessageId: delivery.emailMessageId ?? null,
        lastError: delivery.lastError ?? null,
      },
      schedule.id,
    ),
  );

  const { error } = await supabase.from("gift_deliveries").insert(rows);
  if (error) {
    throw new Error(`Supabase insert falhou: ${error.message}`);
  }

  return {
    ...schedule,
    deliveries: schedule.deliveries.map((delivery) => ({
      ...delivery,
      sentAt: delivery.sentAt ?? null,
      emailMessageId: delivery.emailMessageId ?? null,
      lastError: delivery.lastError ?? null,
    })),
  };
}

export async function getDelivery(token: string): Promise<GiftDelivery | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("gift_deliveries")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  if (error) throw new Error(`Supabase get falhou: ${error.message}`);
  if (!data) return null;
  return rowToDelivery(data as GiftDeliveryRow);
}

export async function listDueDeliveries(): Promise<GiftDelivery[]> {
  const supabase = getSupabaseAdmin();
  const now = nowPartsInTimezone();

  const { data, error } = await supabase
    .from("gift_deliveries")
    .select("*")
    .is("sent_at", null)
    .lte("deliver_date", now.date);

  if (error) throw new Error(`Supabase list due falhou: ${error.message}`);

  const rows = (data ?? []) as GiftDeliveryRow[];
  return rows
    .filter((row) => {
      const time = row.deliver_time.slice(0, 5);
      if (row.deliver_date < now.date) return true;
      return `${row.deliver_date}T${time}` <= `${now.date}T${now.time}`;
    })
    .map(rowToDelivery);
}

export async function markDeliverySent(
  token: string,
  patch: { sentAt: string; messageId: string },
): Promise<GiftDelivery | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("gift_deliveries")
    .update({
      sent_at: patch.sentAt,
      resend_id: patch.messageId,
      last_error: null,
    })
    .eq("token", token)
    .select("*")
    .maybeSingle();

  if (error) throw new Error(`Supabase mark sent falhou: ${error.message}`);
  if (!data) return null;
  return rowToDelivery(data as GiftDeliveryRow);
}

export async function markDeliveryError(token: string, lastError: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("gift_deliveries")
    .update({ last_error: lastError })
    .eq("token", token);

  if (error) throw new Error(`Supabase mark error falhou: ${error.message}`);
}
