// Supabase Edge Function "tts": human-sounding Hebrew read-aloud (Google Cloud TTS, Chirp 3 HD voices).
// - The Google key lives only in the function secret GOOGLE_TTS_KEY (never in the site).
// - Each paragraph is generated once and cached in the public Storage bucket "tts",
//   so repeat listens (by anyone) cost nothing.
// - Monthly cap (MONTHLY_CAP chars, default 900,000) stays under Google's 1M free characters.
// - Anti-abuse: the text must actually appear on the given page of the study site.
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://aviay138.github.io";
const KEY = Deno.env.get("GOOGLE_TTS_KEY") || "";
const CAP = +(Deno.env.get("MONTHLY_CAP") || 900000);
const PREF: Record<string, string[]> = {
  f: (Deno.env.get("VOICE_F") || "Aoede,Kore,Achernar,Leda,Zephyr").split(","),
  m: (Deno.env.get("VOICE_M") || "Charon,Orus,Puck,Fenrir,Achird").split(","),
};
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const pageCache = new Map<string, { t: number; text: string }>();
let voiceCache: Record<string, string> | null = null;
let heList: string[] = [];

// strict tag regex, so "<" inside page scripts (i<n) doesn't swallow text
const TAG = /<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^<>]*)?\/?>/g;
const only = (s: string) => s.replace(/&[a-z#0-9]+;/gi, " ").replace(/[^\p{L}\p{N}]+/gu, "");
const letters = (s: string) => only(s.replace(TAG, " "));
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function pageText(path: string) {
  const c = pageCache.get(path);
  if (c && Date.now() - c.t < 10 * 60_000) return c.text;
  const r = await fetch(SITE + path, { headers: { "cache-control": "no-cache" } });
  if (!r.ok) throw new Error("page " + r.status);
  const html = await r.text();
  const text = letters(html) + "\u0000" + only(html);
  pageCache.set(path, { t: Date.now(), text });
  return text;
}

async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 40);
}

// pick Hebrew Chirp 3 HD voices that really exist (falls back to the best other Hebrew voice)
async function voices() {
  if (voiceCache) return voiceCache;
  const r = await fetch("https://texttospeech.googleapis.com/v1/voices?languageCode=he-IL", { headers: { "X-Goog-Api-Key": KEY } });
  const j = await r.json();
  const list: { name: string; ssmlGender: string }[] = j.voices || [];
  heList = list.map((x) => x.name);
  const pick = (g: "f" | "m") => {
    for (const p of PREF[g]) { const v = list.find((x) => x.name.endsWith("Chirp3-HD-" + p.trim())); if (v) return v.name; }
    const want = g === "f" ? "FEMALE" : "MALE";
    const rank = (n: string) => (/Chirp3-HD/.test(n) ? 4 : /Chirp-HD/.test(n) ? 3 : /Neural2|Studio/.test(n) ? 2 : /Wavenet/.test(n) ? 1 : 0);
    return list.filter((x) => x.ssmlGender === want).sort((a, b) => rank(b.name) - rank(a.name))[0]?.name || "";
  };
  const vc = { f: pick("f"), m: pick("m") };
  if (vc.f && vc.m) voiceCache = vc;
  return vc;
}

async function useChars(n: number) {
  const month = new Date().toISOString().slice(0, 7);
  const { data } = await sb.from("tts_usage").select("chars").eq("month", month).maybeSingle();
  const used = data?.chars || 0;
  if (used + n > CAP) return false;
  await sb.from("tts_usage").upsert({ month, chars: used + n });
  return true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let body: { text?: string; page?: string; g?: string; v?: string };
  try { body = await req.json(); } catch { return json({ error: "json" }, 400); }
  const text = String(body.text || "").replace(/\s+/g, " ").trim();
  const page = String(body.page || "");
  const g = body.g === "m" ? "m" : "f";
  if (text.length < 2 || text.length > 1500) return json({ error: "length" }, 400);
  if (!/^\/ktiva-madait\/[\w\-\/]*$/.test(page)) return json({ error: "page" }, 400);
  if (!KEY) return json({ error: "no-key" }, 503);

  let voice = (await voices())[g];
  // optional specific Chirp 3 HD voice chosen on the site (e.g. "Kore", "Puck")
  const v = String(body.v || "");
  if (/^[A-Za-z]{2,20}$/.test(v)) { const hit = heList.find((n) => n.endsWith("Chirp3-HD-" + v)); if (hit) voice = hit; }
  if (!voice) return json({ error: "no-voice" }, 503);
  const key = `g/${voice}/${await sha(text)}.mp3`;
  const pub = sb.storage.from("tts").getPublicUrl(key).data.publicUrl;

  const head = await fetch(pub, { method: "HEAD" });
  if (head.ok) return json({ url: pub, cached: true, voice });

  try {
    const t = letters(text);
    if (t.length < 2 || !(await pageText(page)).includes(t)) return json({ error: "not-on-page" }, 403);
  } catch (e) {
    return json({ error: "page-fetch", detail: String(e) }, 502);
  }
  if (!(await useChars(text.length))) return json({ error: "cap" }, 429);

  const r = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
    method: "POST",
    headers: { "X-Goog-Api-Key": KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ input: { text }, voice: { languageCode: "he-IL", name: voice }, audioConfig: { audioEncoding: "MP3" } }),
  });
  if (!r.ok) return json({ error: "google", status: r.status, detail: (await r.text()).slice(0, 300) }, 502);
  const { audioContent } = await r.json();
  const audio = Uint8Array.from(atob(audioContent), (c) => c.charCodeAt(0));
  const up = await sb.storage.from("tts").upload(key, audio, { contentType: "audio/mpeg", upsert: true });
  if (up.error) return json({ error: "store", detail: up.error.message }, 500);
  return json({ url: pub, cached: false, voice });
});
