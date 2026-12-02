-- Modelo para publicar um baralho SEU. Troque slug, título, descrição, preço e cartões.
-- price = 0 deixa o baralho gratuito; price > 0 exige compra.
-- Use apenas conteúdo escrito por você (não copie apostilas, provas ou material de terceiros).
insert into deck_catalog(slug, title, description, price, total)
values ('exemplo', 'Baralho de exemplo', 'Troque pelo seu conteúdo autoral', 0, 2)
on conflict (slug) do update set title=excluded.title, description=excluded.description, price=excluded.price, total=excluded.total;
insert into deck_cards(slug, cards)
values ('exemplo', '[{"f":"Pergunta 1","b":"Resposta 1"},{"f":"Pergunta 2","b":"Resposta 2"}]')
on conflict (slug) do update set cards=excluded.cards;
