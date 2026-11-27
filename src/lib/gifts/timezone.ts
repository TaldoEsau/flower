const DEFAULT_TZ = "America/Sao_Paulo";

export function giftTimezone(): string {
  return process.env.GIFT_TIMEZONE?.trim() || DEFAULT_TZ;
}

/** Relógio “agora” no fuso da agenda (YYYY-MM-DD + HH:MM). */
export function nowPartsInTimezone(timeZone = giftTimezone(), at = new Date()): {
  date: string;
  time: string;
} {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);

  const get = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
}

export function isDeliveryDue(
  delivery: { date: string; time: string; sentAt?: string | null },
  now = nowPartsInTimezone(),
): boolean {
  if (delivery.sentAt) return false;
  return `${delivery.date}T${delivery.time}` <= `${now.date}T${now.time}`;
}
