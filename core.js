// Lógica pura do app (agendamento e sincronização). Carregada pelo index.html e importada pelos testes do Node.
(function (g) {
  function sched(c, q) {
    let e = c.ease, iv, rp = c.rp;
    if (q === 0) return { iv: 0, ease: Math.max(1.3, e - .2), rp: 0 };
    e = Math.min(3, Math.max(1.3, e + [0, -.15, 0, .15][q]));
    if (rp === 0) iv = [0, 1, 2, 4][q]; else if (rp === 1) iv = [0, 2, 4, 7][q];
    else iv = Math.max(c.iv + 1, Math.round(c.iv * (q === 1 ? 1.2 : q === 2 ? e : e * 1.3)));
    return { iv, ease: e, rp: rp + 1 };
  }
  function merge(a, b) {
    const del = new Set([...(a.del || []), ...(b.del || [])]), dl = [...del], m = {};
    // vence a cópia alterada por último (mt; cartão antigo sem mt conta 0); empate: a com mais repetições
    const newer = (c, o) => (c.mt || 0) !== (o.mt || 0) ? (c.mt || 0) > (o.mt || 0) : (c.rp || 0) > (o.rp || 0);
    [...(b.cards || []), ...(a.cards || [])].forEach(c => { if (del.has(c.id)) return; const o = m[c.id]; if (!o || newer(c, o)) m[c.id] = c; });
    const mx = (x, y, f) => { const r = { ...x }; for (const k in y) r[k] = f(x[k], y[k]); return r; };
    return {
      cards: Object.values(m), del: dl, cons: a.cons || b.cons, cfg: ((b.cfg || {}).mt || 0) > ((a.cfg || {}).mt || 0) ? b.cfg : a.cfg, lib: [...new Set([...(a.lib || []), ...(b.lib || [])])],
      log: mx(a.log || {}, b.log || {}, (p, q) => p ? { r: Math.max(p.r, q.r), c: Math.max(p.c, q.c) } : q), focus: mx(a.focus || {}, b.focus || {}, (p, q) => Math.max(p || 0, q || 0)),
    };
  }
  const api = { sched, merge };
  if (typeof module !== "undefined") module.exports = api; else Object.assign(g, api);
})(typeof window !== "undefined" ? window : globalThis);
