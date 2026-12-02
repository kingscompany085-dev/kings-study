# Configuração do backend (Supabase, plano gratuito)

1. Crie uma conta em supabase.com e um projeto novo (região São Paulo, se disponível).
2. SQL Editor > New query > cole o conteúdo de `schema.sql` > Run.
3. Edge Functions > Deploy a new function (pelo editor do painel) > nome exato: `ai` > cole o conteúdo de `functions/ai/index.ts` > Deploy.
4. Edge Functions > Secrets > adicione `GEMINI_API_KEY` (sua chave do Google AI Studio). Opcionais: `AI_MODEL` (padrão gemini-3.8-flash), `LIMIT_FREE` (padrão 10), `LIMIT_PRO` (padrão 300).
5. Authentication > URL Configuration > Site URL: https://kingscompany085-dev.github.io/kings-study/
6. Project Settings > API: copie a "Project URL" e a chave "anon public" para `pwa/config.js`.
7. Edite `pwa/legal.html`: troque todos os campos [entre colchetes] e revise com um advogado.
8. Suba os arquivos da pasta `pwa` no GitHub (substituindo os antigos, incluindo config.js e legal.html).

Dar plano pago a alguém (até ligar a cobrança automática): Table Editor > `plans` > Insert row com o user_id da pessoa e plan = `pro`.

---
# Cobrança com Mercado Pago (Pix e cartão)

1. Rode `schema_pagamentos.sql` no SQL Editor do Supabase.
2. Substitua a função `ai` pelo novo `functions/ai/index.ts` (agora respeita a validade do plano e informa os preços).
3. Crie uma conta no Mercado Pago, entre em mercadopago.com.br/developers, crie uma aplicação e copie o **Access Token de produção**. Para testar antes, use as credenciais e os usuários de teste da mesma tela.
4. Em Edge Functions > Secrets, adicione:
   - `MP_ACCESS_TOKEN` (o token acima)
   - `SITE_URL` = https://kingscompany085-dev.github.io/kings-study/
   - Opcionais, em reais: `PRICE_MONTH` (padrão 19.9), `PRICE_PASS30` (padrão 24.9), `PRICE_YEAR` (padrão 189.9)
5. Publique duas funções novas: `checkout` (com Verify JWT ligado) e `mp-webhook` (com Verify JWT **desligado**), colando os arquivos de `functions/`.
6. No painel do Mercado Pago, em Webhooks (Notificações), cadastre a URL `https://SEU-PROJETO.supabase.co/functions/v1/mp-webhook` e marque os eventos de **Pagamentos** e de **Assinaturas** (assinatura, pagamento recorrente de assinatura).
7. Suba o app atualizado (`pwa`) no GitHub.
8. Teste o fluxo completo com usuários de teste antes de aceitar dinheiro real.

Como funciona: ao pagar, o Mercado Pago avisa o `mp-webhook`, que consulta o pagamento direto na API do Mercado Pago (não confia no aviso recebido) e libera o plano `pro` com data de validade. Pagamentos de 30 dias e 1 ano somam tempo e não são contados duas vezes. Se a assinatura mensal parar de renovar, o acesso vence sozinho após alguns dias de tolerância.

---
# Créditos avulsos de IA e loja de baralhos

1. Rode `schema_loja.sql` no SQL Editor.
2. Substitua as funções `ai`, `checkout` e `mp-webhook` pelas versões novas (mantenha o Verify JWT como estava: `mp-webhook` desligado, as outras ligado) e publique a função nova `deck` (Verify JWT ligado).
3. Opcional, em Secrets: `PRICE_CREDITS` (padrão 14.9, para 50 gerações).
4. Para publicar um baralho seu, edite o `deck_exemplo.sql` (slug, título, descrição, preço e cartões) e rode no SQL Editor. Preço 0 = gratuito; acima de 0 = pago. Use só conteúdo escrito por você.
5. Suba a pasta `pwa` atualizada no GitHub.

Como funciona: ao acabar a cota mensal, a IA passa a descontar dos créditos avulsos, que não vencem. Ao comprar um baralho, o Mercado Pago avisa o `mp-webhook`, que libera o baralho na conta; a pessoa toca em Adicionar à minha revisão e os cartões entram no app dela.

---
# Anúncios (opcional)

Edite `pwa/ads.js`. Deixe vazio para não mostrar anúncios.

- **Patrocinador direto (mais simples):** preencha `sponsor.text` e `sponsor.url` (precisa começar com https://). Sem cookies de terceiros e sem aprovação. Bom para afiliados e parcerias.
- **Google AdSense:** crie a conta, cadastre o site e espere a aprovação do Google; depois cole o ID `ca-pub-...` em `adsense.client` e o ID do bloco em `adsense.slot`. O AdSense costuma exigir domínio próprio e conteúdo próprio nas páginas, então um endereço github.io pode ser recusado. Confira as regras antes.
- O anúncio aparece no fim da página, no canto inferior direito (`position: "right"`) ou esquerdo (`"left"`). Não aparece nas telas de revisão e de foco (`hideOn`) e nunca para usuários Pro.
- Marque links de patrocinadores como publicidade e evite divulgar produtos de investimento sem checar as regras da CVM.

---
# Baralhos do Enem na Loja

Rode `decks_enem.sql` no SQL Editor (depois do `schema_loja.sql`). Os 6 baralhos aparecem na aba Loja: o de Ecologia é gratuito (isca) e os outros custam R$ 9,90. Para mudar preço, edite o número no arquivo antes de rodar ou rode depois: `update deck_catalog set price = 14.90 where slug = 'enem-historia-brasil';`

---
# Cobrança com Stripe (substitui a seção do Mercado Pago acima; ignore aquela)

1. Crie a conta em stripe.com/br. No Brasil, pessoa física pode abrir com CPF (CNPJ é opcional), e a conta bancária precisa estar no mesmo CPF ou CNPJ.
2. No painel da Stripe, em Configurações > Métodos de pagamento, ative **Cartões** e **Pix**. O Pix pode depender de aprovação da Stripe.
3. Ative o **Portal do cliente** (Configurações > Billing > Portal do cliente), para a pessoa cancelar a assinatura pelo app.
4. Em Desenvolvedores > Chaves de API, copie a **chave secreta** (use a de teste primeiro).
5. No Supabase, em Edge Functions > Secrets, cadastre: `STRIPE_SECRET_KEY`, `SITE_URL` (https://kingscompany085-dev.github.io/kings-study/) e, se quiser, `PRICE_MONTH`, `PRICE_PASS30`, `PRICE_YEAR`, `PRICE_CREDITS`.
6. Substitua a função `checkout` pela nova e publique a função `stripe-webhook` com **Verify JWT desligado**. Pode apagar a função `mp-webhook`.
7. Na Stripe, em Desenvolvedores > Webhooks > Adicionar endpoint: URL `https://SEU-PROJETO.supabase.co/functions/v1/stripe-webhook`, eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded` e `invoice.paid`. Copie o **segredo de assinatura** (whsec_...) e cadastre como `STRIPE_WEBHOOK_SECRET`.
8. Suba a pasta `pwa` atualizada no GitHub.
9. Teste tudo no modo de teste da Stripe (cartão 4242 4242 4242 4242) antes de ligar a chave real. A tabela `mp_payments` continua sendo usada, agora guardando o ID da sessão da Stripe.

Como funciona: o pagamento é feito na página segura da Stripe. Cartão libera na hora. Pix libera quando o pagamento é confirmado. A mensalidade libera o Pro até o fim do período pago, mais 3 dias de tolerância. A assinatura é cancelada pelo botão Gerenciar ou cancelar assinatura. Reembolsos e contestações são tratados no painel da Stripe e não removem o acesso automaticamente.
