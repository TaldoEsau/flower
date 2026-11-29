import { NextResponse } from "next/server";
import { resolveDeliveries, validateScheduleDraft } from "@/lib/gifts/resolve";
import { saveSchedule } from "@/lib/gifts/store";
import { createGiftToken, createScheduleId } from "@/lib/gifts/token";
import type { CreateGiftScheduleInput, GiftDayDraft } from "@/lib/gifts/types";

export const instant = false;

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

  try {
    const email = body.email.trim().toLowerCase();
    const deliveries = resolveDeliveries(email, days, createGiftToken);
    const schedule = await saveSchedule({
      id: createScheduleId(),
      email,
      createdAt: new Date().toISOString(),
      deliveries,
    });

    // Resposta ao criador: sem devolver o conteúdo sensível completo das deliveries
    return NextResponse.json({
      schedule: {
        id: schedule.id,
        email: schedule.email,
        createdAt: schedule.createdAt,
        count: schedule.deliveries.length,
      },
      links: deliveries.map((delivery) => ({
        date: delivery.date,
        time: delivery.time,
        token: delivery.token,
        path: `/p/${delivery.token}`,
      })),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Falha ao salvar no banco.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
