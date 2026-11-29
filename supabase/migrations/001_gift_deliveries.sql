-- Gift Flor: entregas com payload criptografado (AES-256-GCM no app).
-- No banco ficam só ciphertext + metadados necessários ao cron (data/hora).
-- Rode no SQL Editor do Supabase (ou via npm run db:setup com SUPABASE_SECRET_KEY + DATABASE_URL).

create table if not exists public.gift_deliveries (
  token text primary key,
  schedule_id text not null,
  deliver_date date not null,
  deliver_time text not null
    check (deliver_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  bouquet_id text not null,
  -- email, mensagem, poema, música, etc. (JSON selado)
  sealed text not null,
  iv text not null,
  sent_at timestamptz,
  resend_id text,
  last_error text,
  created_at timestamptz not null default now()
);

create index if not exists gift_deliveries_due_idx
  on public.gift_deliveries (deliver_date, deliver_time)
  where sent_at is null;

create index if not exists gift_deliveries_schedule_idx
  on public.gift_deliveries (schedule_id);

alter table public.gift_deliveries enable row level security;

-- Sem policies para anon/authenticated: só a service/secret key (bypass RLS) acessa.
drop policy if exists "deny_all_select" on public.gift_deliveries;
drop policy if exists "deny_all_write" on public.gift_deliveries;

revoke all on table public.gift_deliveries from anon, authenticated;
grant all on table public.gift_deliveries to service_role;
