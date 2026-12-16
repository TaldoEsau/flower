import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { formatDateLabel } from "@/lib/gifts/dates";
import type { GiftDelivery } from "@/lib/gifts/types";

type SesClientConfig = {
  region: string;
};

let client: SESv2Client | undefined;

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Variável ${name} não configurada.`);
  return value;
}

export function isSesConfigured(): boolean {
  return [
    "AWS_ACCESS_KEY_ID",
    "AWS_SECRET_ACCESS_KEY",
    "SES_REGION",
    "SES_FROM_EMAIL",
  ].every((name) => Boolean(process.env[name]?.trim()));
}

function getSesClient(): SESv2Client {
  if (!client) {
    const config: SesClientConfig = { region: requireEnv("SES_REGION") };
    client = new SESv2Client(config);
  }
  return client;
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

function buildHtml(link: string): string {
  return `
  <div style="font-family:Georgia,serif;background:#0b0a10;color:#f6f1ea;padding:32px 20px;">
    <div style="max-width:480px;margin:0 auto;">
      <p style="letter-spacing:0.12em;text-transform:uppercase;font-size:11px;color:#fb7185;margin:0 0 12px;">Gift</p>
      <h1 style="font-size:28px;font-weight:normal;margin:0 0 16px;color:#f6f1ea;">Há um presente esperando por você</h1>
      <p style="font-size:16px;line-height:1.5;color:#d4d0c8;margin:0 0 24px;">
         Toque no botão abaixo para ver.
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

export async function sendGiftEmail(
  delivery: GiftDelivery,
): Promise<{ messageId: string }> {
  const from = requireEnv("SES_FROM_EMAIL");
  const emailPattern = /^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/;
  if (!emailPattern.test(from)) {
    throw new Error("SES_FROM_EMAIL deve ser um endereço de e-mail verificado no SES.");
  }
  if (!emailPattern.test(delivery.email)) {
    throw new Error("O endereço de destino do presente é inválido.");
  }

  const response = await getSesClient().send(
    new SendEmailCommand({
      FromEmailAddress: `Gift Flor <${from}>`,
      Destination: { ToAddresses: [delivery.email] },
      Content: {
        Simple: {
          Subject: {
            Data: "Seu presente Gift Flor chegou",
            Charset: "UTF-8",
          },
          Body: {
            Text: {
              Data: buildText(delivery, giftLink(delivery.token)),
              Charset: "UTF-8",
            },
            Html: {
              Data: buildHtml(giftLink(delivery.token)),
              Charset: "UTF-8",
            },
          },
        },
      },
    }),
  );

  if (!response.MessageId) {
    throw new Error("O Amazon SES não retornou o ID da mensagem.");
  }

  return { messageId: response.MessageId };
}
