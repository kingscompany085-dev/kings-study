-- Rode depois dos outros dois (SQL Editor > New query > Run)
alter table plans add column if not exists bonus int not null default 0;
create table if not exists deck_catalog(slug text primary key, title text not null, description text, price numeric not null default 0, total int not null default 0, active boolean not null default true);
create table if not exists deck_cards(slug text primary key references deck_catalog on delete cascade, cards jsonb not null);
create table if not exists user_decks(user_id uuid references auth.users on delete cascade, slug text references deck_catalog on delete cascade, primary key(user_id, slug));
alter table deck_catalog enable row level security;
alter table deck_cards enable row level security;
alter table user_decks enable row level security;
create policy "catalogo para logados" on deck_catalog for select to authenticated using (active);
-- deck_cards e user_decks ficam sem política: só as funções do servidor acessam.
