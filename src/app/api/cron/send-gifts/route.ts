import { NextResponse } from "next/server";
import { dispatchDueGiftEmails } from "@/lib/email/dispatch";
import { isSesConfigured } from "@/lib/email/ses";
import { giftTimezone, nowPartsInTimezone } from "@/lib/gifts/timezone";

export const instant = false;

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    // em dev sem secret, libera; em produção exige CRON_SECRET
    return process.env.NODE_ENV !== "production";
  }
  const header = request.headers.get("authorization") || "";
  return header === `Bearer ${secret}`;
}

async function run(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  if (!isSesConfigured()) {
    return NextResponse.json(
      { error: "Credenciais do Amazon SES não configuradas." },
      { status: 503 },
    );
  }

  const result = await dispatchDueGiftEmails();
  return NextResponse.json({
    ok: true,
    timezone: giftTimezone(),
    now: nowPartsInTimezone(),
    ...result,
  });
}

export async function GET(request: Request) {
  return run(request);
}

export async function POST(request: Request) {
  return run(request);
}
