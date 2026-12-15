import { Resend } from "resend";
import { formatDateLabel } from "@/lib/gifts/dates";
import type { GiftDelivery } from "@/lib/gifts/types";

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Variável ${name} não configurada.`);
  return value;
}

export function getAppBaseUrl(): string {
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`;
  }
  const explicit = process.env.APP_URL?.trim() || process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

export function giftLink(token: string): string {
  return `${getAppBaseUrl()}/p/${token}`;
}

function buildHtml(delivery: GiftDelivery, link: string): string {
  const when = formatDateLabel(delivery.date);
  return `
  <div style="font-family:Georgia,serif;background:#0b0a10;color:#f6f1ea;padding:32px 20px;">
    <div style="max-width:480px;margin:0 auto;">
      <p style="letter-spacing:0.12em;text-transform:uppercase;font-size:11px;color:#fb7185;margin:0 0 12px;">Gift Flor</p>
      <h1 style="font-size:28px;font-weight:normal;margin:0 0 16px;color:#f6f1ea;">Há um presente esperando por você</h1>
      <p style="font-size:16px;line-height:1.5;color:#d4d0c8;margin:0 0 24px;">
        Presente do dia ${when}. Toque no botão abaixo para ver o buquê.
      </p>
      <p style="margin:0 0 28px;">
        <a href="${link}" style="display:inline-block;background:#fb7185;color:#18181b;text-decoration:none;padding:12px 20px;border-radius:999px;font-family:ui-monospace,monospace;font-size:13px;">
          Abrir presente
        </a>
      </p>
      <p style="font-size:12px;color:#71717a;word-break:break-all;margin:0;">
        Ou copie o link: ${link}
      </p>
    </div>
  </div>
  `.trim();
}

function buildText(delivery: GiftDelivery, link: string): string {
  const when = formatDateLabel(delivery.date);
  return `Gift Flor\n\nHá um presente esperando por você (dia ${when}).\n\nAbrir: ${link}\n`;
}

export async function sendGiftEmail(delivery: GiftDelivery): Promise<{ id: string }> {
  const apiKey = requireEnv("RESEND_API_KEY");
  const from = process.env.RESEND_FROM?.trim() || "Gift Flor <onboarding@resend.dev>";
  const resend = new Resend(apiKey);
  const link = giftLink(delivery.token);

  const { data, error } = await resend.emails.send({
    from,
    to: [delivery.email],
    subject: "Seu presente Gift Flor chegou 💐",
    html: buildHtml(delivery, link),
    text: buildText(delivery, link),
  }, {
    idempotencyKey: `gift-flor/${delivery.token}`,
  });

  if (error || !data?.id) {
    throw new Error(error?.message || "Resend não retornou id do e-mail.");
  }

  return { id: data.id };
}
