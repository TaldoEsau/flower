import { NextResponse } from "next/server";
import { resolveDeliveries, validateScheduleDraft } from "@/lib/gifts/resolve";
import { saveSchedule } from "@/lib/gifts/store";
import { createGiftToken, createScheduleId } from "@/lib/gifts/token";
import type { CreateGiftScheduleInput, GiftDayDraft } from "@/lib/gifts/types";

export async function POST(request: Request) {
  let body: CreateGiftScheduleInput;
  try {
    body = (await request.json()) as CreateGiftScheduleInput;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const days = Array.isArray(body.days) ? (body.days as GiftDayDraft[]) : [];
  const error = validateScheduleDraft(body.email ?? "", days);
  if (error) {
    return NextResponse.json({ error }, { status: 400 });
  }

  const deliveries = resolveDeliveries(body.email, days, createGiftToken);
  const schedule = await saveSchedule({
    id: createScheduleId(),
    email: body.email.trim().toLowerCase(),
    createdAt: new Date().toISOString(),
    deliveries,
  });

  return NextResponse.json({
    schedule,
    links: deliveries.map((delivery) => ({
      date: delivery.date,
      time: delivery.time,
      token: delivery.token,
      path: `/p/${delivery.token}`,
    })),
  });
}
