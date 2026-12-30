// Crea cuentas con código de curso y permite borrar la propia. Valida por sí misma: código al crear, sesión al borrar.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const res = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const texto = (v: unknown) => typeof v === "string" ? v.trim() : "";

async function crear(b: Record<string, unknown>) {
  const nombre = texto(b.nombre), email = texto(b.email).toLowerCase(), codigo = texto(b.codigo).toUpperCase();
  const password = typeof b.password === "string" ? b.password : "";
  if (nombre.length < 2 || nombre.length > 60) return res(400, { error: "Escribe tu nombre, de 2 a 60 caracteres." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res(400, { error: "Revisa tu correo." });
  if (password.length < 8 || password.length > 72) return res(400, { error: "La contraseña debe tener entre 8 y 72 caracteres." });
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(codigo)));
  const hash = Array.from(h, (x) => x.toString(16).padStart(2, "0")).join("");
  const c = await admin.from("codigos").select("rol").eq("hash", hash).maybeSingle();
  if (c.error) throw c.error;
  if (!c.data) return res(403, { error: "El código del curso no es válido." });
  const u = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (u.error) {
    if (u.error.code === "email_exists") return res(409, { error: "Ese correo ya tiene una cuenta. Ingresa con tu contraseña." });
    if (u.error.code === "weak_password") return res(400, { error: "Elige una contraseña más segura." });
    throw u.error;
  }
  const p = await admin.from("perfiles").insert({ id: u.data.user.id, nombre, rol: c.data.rol });
  if (p.error) { await admin.auth.admin.deleteUser(u.data.user.id); throw p.error; }
  return res(201, { ok: true });
}

async function borrar(req: Request) {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer /, "");
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return res(401, { error: "Tu sesión terminó. Ingresa de nuevo." });
  const d = await admin.auth.admin.deleteUser(data.user.id);
  if (d.error) throw d.error;
  return res(200, { ok: true });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return res(405, { error: "Método no permitido." });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return res(400, { error: "Solicitud no válida." }); }
  try {
    if (b?.accion === "crear") return await crear(b);
    if (b?.accion === "borrar") return await borrar(req);
    return res(400, { error: "Solicitud no válida." });
  } catch (e) {
    console.error(e);
    return res(500, { error: "No pudimos completar la solicitud. Intenta de nuevo." });
  }
});
