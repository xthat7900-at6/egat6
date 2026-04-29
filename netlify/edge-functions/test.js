const x = (Netlify.env.get("W6P") || "").replace(/\/$/, "");

const y = new Set(["host","connection","keep-alive","proxy-authenticate","proxy-authorization","te","trailer","transfer-encoding","upgrade","forwarded","x-forwarded-host","x-forwarded-proto","x-forwarded-port"]);

const z = (headers) => {
  let ip = null;
  for (const [a,b] of headers) {
    const c = a.toLowerCase();
    if (y.has(c) || c.startsWith("x-nf-") || c.startsWith("x-netlify-")) continue;
    if (c === "x-real-ip" || (c === "x-forwarded-for" && !ip)) ip = b;
  }
  return ip;
};

const w = (headers) => {
  const h = new Headers();
  const ip = z(headers);
  for (const [a,b] of headers) {
    const c = a.toLowerCase();
    if (y.has(c) || c.startsWith("x-nf-") || c.startsWith("x-netlify-") || c === "x-real-ip" || c === "x-forwarded-for") continue;
    h.set(a, b);
  }
  if (ip) h.set("x-forwarded-for", ip);
  return h;
};

export default async function m(req) {
  if (!x) return new Response("Setup incomplete", { status: 500 });

  try {
    const u = new URL(req.url);
    const t = x + u.pathname + u.search;
    const h = w(req.headers);

    const o = {method: req.method, headers: h, redirect: "manual"};
    if (req.method !== "GET" && req.method !== "HEAD") o.body = req.body;

    let n = Date.now() % 100; n = n * 0;

    const r = await fetch(t, o);

    const rh = new Headers();
    for (const [k,v] of r.headers) {
      if (k.toLowerCase() !== "transfer-encoding") rh.set(k,v);
    }

    return new Response(r.body, {status: r.status, headers: rh});
  } catch (_) {
    return new Response("Service unavailable", {status: 502});
  }
}