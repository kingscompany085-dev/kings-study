import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
// Publique esta função com "Verify JWT" DESLIGADO (a Stripe não envia login). A segurança vem da assinatura do aviso.
const DAY = 864e5, enc = new TextEncoder();
async function verify(body: string, header: string, secret: string) {
  const parts = header.split(",");
  const t = parts.find((s) => s.startsWith("t="))?.slice(2);
  const v1 = parts.filter((s) => s.startsWith("v1=")).map((s) => s.slice(3));
  if (!t || !v1.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`${t}.${body}`));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return v1.includes(hex);
}
Deno.serve(async (req) => {
  const body = await req.text();
  if (!(await verify(body, req.headers.get("stripe-signature") ?? "", Deno.env.get("STRIPE_WEBHOOK_SECRET")!))) return new Response("assinatura inválida", { status: 400 });
  try {
    const ev = JSON.parse(body), o = ev.data.object;
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const current = async (uid: string) => { const { data } = await admin.from("plans").select("pro_until").eq("user_id", uid).maybeSingle(); return data?.pro_until ? new Date(data.pro_until).getTime() : 0; };
    const setUntil = (uid: string, ms: number) => admin.from("plans").upsert({ user_id: uid, plan: "pro", pro_until: new Date(ms).toISOString() });

    if (ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") {
      // Cartão chega pago no "completed". Pix só vira pago em "async_payment_succeeded".
      if (o.mode !== "payment" || o.payment_status !== "paid") return new Response("ok");
      const ref = String(o.client_reference_id || ""), ix = ref.indexOf(":"), uid = ref.slice(0, ix), kind = ref.slice(ix + 1);
      if (ix < 0 || !uid) return new Response("ok");
      const { error } = await admin.from("mp_payments").insert({ payment_id: String(o.id), user_id: uid }); // guarda o ID da sessão (nome antigo da tabela)
      if (error) return new Response("ok"); // já processado
      if (kind[0] === "d") await setUntil(uid, Math.max(Date.now(), await current(uid)) + Number(kind.slice(1)) * DAY);
      else if (kind[0] === "c") {
        const { data: pl } = await admin.from("plans").select("bonus").eq("user_id", uid).maybeSingle();
        await admin.from("plans").upsert({ user_id: uid, bonus: (pl?.bonus ?? 0) + Number(kind.slice(1)) });
      } else if (kind.startsWith("k:")) await admin.from("user_decks").upsert({ user_id: uid, slug: kind.slice(2) });
    } else if (ev.type === "invoice.paid") { // mensalidade (primeira e renovações)
      const subId = o.subscription ?? o.parent?.subscription_details?.subscription;
      const end = o.lines?.data?.[0]?.period?.end;
      if (!subId || !end) return new Response("ok");
      const sub = await fetch(`https://api.stripe.com/v1/subscriptions/${subId}`, { headers: { Authorization: "Bearer " + Deno.env.get("STRIPE_SECRET_KEY") } }).then((r) => r.json());
      const uid = sub?.metadata?.uid;
      if (uid) await setUntil(uid, Math.max(end * 1000 + 3 * DAY, await current(uid)));
    }
    return new Response("ok");
  } catch (_e) {
    return new Response("erro", { status: 500 });
  }
});
