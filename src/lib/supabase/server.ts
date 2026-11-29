import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type GiftDeliveryRow = {
  token: string;
  schedule_id: string;
  deliver_date: string;
  deliver_time: string;
  bouquet_id: string;
  sealed: string;
  iv: string;
  sent_at: string | null;
  resend_id: string | null;
  last_error: string | null;
  created_at: string;
};

function supabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL não configurada.");
  return url;
}

/** Chave secreta do servidor (bypass RLS). Nunca use no client. */
function supabaseSecretKey(): string {
  const secret =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!secret) {
    throw new Error(
      "SUPABASE_SECRET_KEY (ou SUPABASE_SERVICE_ROLE_KEY) não configurada. Pegue em Supabase → Project Settings → API.",
    );
  }
  return secret;
}

export function getSupabaseAdmin(): SupabaseClient {
  return createClient(supabaseUrl(), supabaseSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
