-- Rode depois do schema.sql (SQL Editor > New query > Run)
alter table plans add column if not exists pro_until timestamptz;
create table if not exists mp_payments(payment_id text primary key, user_id uuid, created_at timestamptz default now());
alter table mp_payments enable row level security;
-- sem políticas: só as funções do servidor (service role) acessam.
