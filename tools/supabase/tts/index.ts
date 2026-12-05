// Supabase Edge Function "tts": human-sounding Hebrew read-aloud through ElevenLabs.
// - The ElevenLabs key lives only in the function secret ELEVENLABS_API_KEY (never in the site).
// - Each paragraph is generated once and cached in the public Storage bucket "tts",
//   so repeat listens (by anyone) cost no credits.
// - Anti-abuse: the text must actually appear on the given page of the study site.
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://aviay138.github.io";
const MODEL = Deno.env.get("ELEVEN_MODEL") || "eleven_v3";
const VOICES: Record<string, string> = {
  f: Deno.env.get("VOICE_F") || "EXAVITQu4vr4xnSDxMaL", // default female (Sarah); replace with a Hebrew voice
  m: Deno.env.get("VOICE_M") || "JBFqnCBsd6RMkjVDRZzb", // default male (George); replace with a Hebrew voice
};
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const pageCache = new Map<string, { t: number; text: string }>();

const letters = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/[^\p{L}\p{N}]+/gu, "");
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function pageText(path: string) {
  const c = pageCache.get(path);
  if (c && Date.now() - c.t < 10 * 60_000) return c.text;
  const r = await fetch(SITE + path, { headers: { "cache-control": "no-cache" } });
  if (!r.ok) throw new Error("page " + r.status);
  const text = letters(await r.text());
  pageCache.set(path, { t: Date.now(), text });
  return text;
}

async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 40);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let body: { text?: string; page?: string; g?: string };
  try { body = await req.json(); } catch { return json({ error: "json" }, 400); }
  const text = String(body.text || "").replace(/\s+/g, " ").trim();
  const page = String(body.page || "");
  const g = body.g === "m" ? "m" : "f";
  if (text.length < 2 || text.length > 1500) return json({ error: "length" }, 400);
  if (!/^\/ktiva-madait\/[\w\-\/]*$/.test(page)) return json({ error: "page" }, 400);

  const voice = VOICES[g];
  const key = `${MODEL}/${voice}/${await sha(text)}.mp3`;
  const pub = sb.storage.from("tts").getPublicUrl(key).data.publicUrl;

  // cached?
  const head = await fetch(pub, { method: "HEAD" });
  if (head.ok) return json({ url: pub, cached: true });

  // the text must be on that page of the site
  try {
    const t = letters(text);
    if (t.length < 2 || !(await pageText(page)).includes(t)) return json({ error: "not-on-page" }, 403);
  } catch (e) {
    return json({ error: "page-fetch", detail: String(e) }, 502);
  }

  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { "xi-api-key": Deno.env.get("ELEVENLABS_API_KEY")!, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: MODEL}),
  });
  if (!r.ok) return json({ error: "eleven", status: r.status, detail: (await r.text()).slice(0, 300) }, 502);
  const audio = new Uint8Array(await r.arrayBuffer());
  const up = await sb.storage.from("tts").upload(key, audio, { contentType: "audio/mpeg", upsert: true });
  if (up.error) return json({ error: "store", detail: up.error.message }, 500);
  return json({ url: pub, cached: false });
});
