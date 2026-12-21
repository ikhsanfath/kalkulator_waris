import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
const cors = { "Access-Control-Allow-Origin": "https://ikhsanfath.github.io", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const out = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  // Hanya admin, agar kuota API berbayar tidak dipakai sembarang orang.
  const { data: admin } = await db.from("app_admins").select("uid").maybeSingle();
  if (!admin) return out({ error: "Khusus admin." }, 403);
  const { question, context } = await req.json();
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 1200, system: "Kamu asisten perencana pernikahan. Jawab ringkas dalam bahasa Indonesia berdasarkan data. Jangan mengarang angka.", messages: [{ role: "user", content: `Data: ${JSON.stringify(context).slice(0, 20000)}\n\nPertanyaan: ${String(question).slice(0, 1000)}` }] }),
  });
  const j = await r.json();
  if (!r.ok) return out({ error: j.error?.message ?? "Gagal memanggil AI." }, 502);
  return out({ answer: j.content.filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join("") });
});
