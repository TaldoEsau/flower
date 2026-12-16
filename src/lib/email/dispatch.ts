import { sendGiftEmail } from "@/lib/email/ses";
import { listDueDeliveries, markDeliveryError, markDeliverySent } from "@/lib/gifts/store";
import type { GiftDelivery } from "@/lib/gifts/types";

export type DispatchResult = {
  checked: number;
  sent: Array<{ token: string; email: string; messageId: string }>;
  failed: Array<{ token: string; email: string; error: string }>;
  skipped: number;
};

export async function dispatchDueGiftEmails(
  deliveries?: GiftDelivery[],
): Promise<DispatchResult> {
  const due = deliveries ?? (await listDueDeliveries());
  const result: DispatchResult = {
    checked: due.length,
    sent: [],
    failed: [],
    skipped: 0,
  };

  for (const delivery of due) {
    if (delivery.sentAt) {
      result.skipped += 1;
      continue;
    }
    try {
      const { messageId } = await sendGiftEmail(delivery);
      await markDeliverySent(delivery.token, {
        sentAt: new Date().toISOString(),
        messageId,
      });
      result.sent.push({
        token: delivery.token,
        email: delivery.email,
        messageId,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Falha ao enviar.";
      await markDeliveryError(delivery.token, message);
      result.failed.push({
        token: delivery.token,
        email: delivery.email,
        error: message,
      });
    }
  }

  return result;
}
