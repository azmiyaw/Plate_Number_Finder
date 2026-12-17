// Cloudflare Pages Function: GET /api/running
// Reads the public JPJ page and returns { at, numbers }. Cached at the edge for 5 minutes.
const SRC = "https://www.jpj.my/JPJ_Latest_Number_Plates.htm";
const MONTHS = { january:1, february:2, march:3, april:4, may:5, june:6, july:7, august:8, september:9, october:10, november:11, december:12 };
const title = s => s.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());

async function running(request, ctx) {
  const cache = caches.default, key = new Request(new URL(request.url).origin + "/api/running");
  const hit = await cache.match(key); if (hit) return hit;
  const res = await fetch(SRC, { headers: { "user-agent": "running-numbers-tracker" }, cf: { cacheTtl: 120 } });
  if (!res.ok) return json({ error: "source " + res.status }, 502);
  const html = await res.text();
  const m = /as on (\d{1,2}) (\w+) (\d{4}) @ (\d{1,2}):(\d{2}) (am|pm)/i.exec(html.slice(html.indexOf("Listed below")));
  if (!m) return json({ error: "stamp not found" }, 502);
  let h = +m[4] % 12; if (m[6].toLowerCase() === "pm") h += 12;
  const pad = n => String(n).padStart(2, "0");
  const at = m[3] + "-" + pad(MONTHS[m[2].toLowerCase()]) + "-" + pad(+m[1]) + "T" + pad(h) + ":" + m[5] + ":00+08:00";
  const numbers = {};
  for (const x of html.slice(html.indexOf("Listed below")).matchAll(/([A-Z][A-Z ]+?) - ([A-Z]+\d+[A-Z]?)\*?(?=\s*<)/g)) numbers[title(x[1].trim())] = x[2];
  if (Object.keys(numbers).length < 31) return json({ error: "expected 31 regions, got " + Object.keys(numbers).length }, 502);
  const out = json({ at, readAt: new Date().toISOString(), numbers }, 200, { "cache-control": "public, max-age=300" });
  ctx.waitUntil(cache.put(key, out.clone()));
  return out;
}
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", ...h } });

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/running") return running(request, ctx);
    return env.ASSETS.fetch(request);
  }
};
