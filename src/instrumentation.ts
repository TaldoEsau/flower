/**
 * Em desenvolvimento, o vercel.json cron não executa.
 * Este dispatcher local checa a cada minuto e envia presentes vencidos.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const enabled =
    process.env.ENABLE_LOCAL_CRON === "true" || process.env.NODE_ENV === "development";

  if (!enabled) return;
  if (process.env.ENABLE_LOCAL_CRON === "false") return;

  const { dispatchDueGiftEmails } = await import("@/lib/email/dispatch");

  const tick = async (): Promise<void> => {
    try {
      const result = await dispatchDueGiftEmails();
      if (result.sent.length > 0 || result.failed.length > 0) {
        console.log("[gift-cron]", {
          checked: result.checked,
          sent: result.sent.length,
          failed: result.failed.length,
        });
      }
    } catch (err) {
      console.error("[gift-cron] falhou:", err instanceof Error ? err.message : err);
    }
  };

  console.log("[gift-cron] dispatcher local ativo (intervalo 60s)");
  setTimeout(() => {
    void tick();
    setInterval(() => void tick(), 60_000);
  }, 3_000);
}
