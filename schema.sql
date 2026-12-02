-- Cole no Supabase: SQL Editor > New query > Run
create table if not exists user_data(user_id uuid primary key references auth.users on delete cascade, data jsonb not null, updated_at timestamptz default now());
create table if not exists ai_usage(user_id uuid references auth.users on delete cascade, month text, count int not null default 0, primary key(user_id, month));
create table if not exists plans(user_id uuid primary key references auth.users on delete cascade, plan text not null default 'free');
alter table user_data enable row level security;
alter table ai_usage enable row level security;
alter table plans enable row level security;
create policy "own select" on user_data for select using (auth.uid() = user_id);
create policy "own insert" on user_data for insert with check (auth.uid() = user_id);
create policy "own update" on user_data for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own delete" on user_data for delete using (auth.uid() = user_id);
-- ai_usage e plans ficam sem política: só a função de IA (service role) acessa.
