// ramalunin.com Worker.
// Static site is served from assets. This script only handles /api/*:
//   POST /api/vedabase-signup        saves a download-page answer to D1, emails Rama a copy
//   GET  /api/vedabase-signups.csv?key=ADMIN_KEY   full list as CSV
import { EmailMessage } from "cloudflare:email";

const FIELDS = ["name", "email", "from", "inspire", "os", "heard"];
const MAX = { name: 120, email: 200, from: 200, inspire: 4000, os: 10, heard: 60 };
const HEARD = [
  "YouTube video", "Facebook", "Instagram", "X", "A friend or devotee",
  "My temple or community", "Somewhere else",
];
const PER_IP_PER_HOUR = 5;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/vedabase-signup") {
      if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
      return signup(request, env, ctx);
    }
    if (url.pathname === "/api/vedabase-signups.csv") return exportCsv(url, env);
    if (url.pathname.startsWith("/api/")) return json({ ok: false, error: "not found" }, 404);
    return env.ASSETS.fetch(request);
  },
};

async function signup(request, env, ctx) {
  let body;
  try {
    const type = request.headers.get("content-type") || "";
    body = type.includes("application/json")
      ? await request.json()
      : Object.fromEntries(await request.formData());
  } catch {
    return json({ ok: false, error: "bad request" }, 400);
  }

  // Honeypot: real people never see this field. Pretend it worked.
  if (String(body.website || "").trim()) return json({ ok: true });

  const d = {};
  for (const f of FIELDS) d[f] = String(body[f] ?? "").trim().slice(0, MAX[f]);
  const missing = FIELDS.filter((f) => !d[f]);
  if (missing.length) return json({ ok: false, error: "missing", fields: missing }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return json({ ok: false, error: "email" }, 400);
  if (d.os !== "mac" && d.os !== "windows") return json({ ok: false, error: "os" }, 400);
  if (!HEARD.includes(d.heard)) d.heard = "Somewhere else";

  const ip = request.headers.get("cf-connecting-ip") || "local";
  const ipHash = await sha256(ip + (env.IP_SALT || "vedabase"));
  const now = new Date().toISOString();

  // Simple rate limit: a few saves per IP per hour.
  const since = new Date(Date.now() - 3600e3).toISOString();
  const { n } = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM signups WHERE ip_hash = ? AND created_at > ?"
  ).bind(ipHash, since).first();
  if (n >= PER_IP_PER_HOUR) return json({ ok: false, error: "slow down" }, 429);

  const cf = request.cf || {};
  await env.DB.prepare(
    `INSERT INTO signups (created_at, name, email, from_place, inspire, os, heard, country, city, ip_hash, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    now, d.name, d.email, d.from, d.inspire, d.os, d.heard,
    cf.country || "", cf.city || "", ipHash,
    (request.headers.get("user-agent") || "").slice(0, 300)
  ).run();

  // Email copy to Rama. Never let an email problem fail the save.
  ctx.waitUntil(sendCopy(env, d, now, cf).catch((e) => console.error("email copy failed", e)));

  return json({ ok: true });
}

async function sendCopy(env, d, now, cf) {
  if (!env.NOTIFY) return;
  const from = env.NOTIFY_FROM || "vedabase@ramalunin.com";
  const to = env.NOTIFY_TO || "ramalunin@gmail.com";
  const place = [cf.city, cf.country].filter(Boolean).join(", ");
  const text = [
    `Name: ${d.name}`,
    `Email: ${d.email}`,
    `From: ${d.from}`,
    `Computer: ${d.os === "mac" ? "Mac" : "Windows"}`,
    `Heard about it: ${d.heard}`,
    "",
    "What inspires them:",
    d.inspire,
    "",
    `Sent ${now}${place ? " from around " + place : ""}`,
  ].join("\r\n");
  const subject = `VedaBase download: ${d.name} (${d.os === "mac" ? "Mac" : "Windows"})`;
  const raw = [
    `From: VedaBase page <${from}>`,
    `To: ${to}`,
    `Reply-To: ${headerSafe(d.name)} <${headerSafe(d.email)}>`,
    `Subject: ${encodeWord(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@ramalunin.com>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(text).replace(/.{76}/g, "$&\r\n"),
  ].join("\r\n");
  await env.NOTIFY.send(new EmailMessage(from, to, raw));
}

async function exportCsv(url, env) {
  if (!env.ADMIN_KEY || url.searchParams.get("key") !== env.ADMIN_KEY) {
    return new Response("Not found", { status: 404 });
  }
  const { results } = await env.DB.prepare(
    "SELECT created_at, name, email, from_place, inspire, os, heard, country, city FROM signups ORDER BY id"
  ).all();
  const cols = ["created_at", "name", "email", "from_place", "inspire", "os", "heard", "country", "city"];
  const cell = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = "'" + s; // keep spreadsheets from running formulas
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(","), ...results.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
  return new Response("﻿" + csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="vedabase-signups.csv"',
      "cache-control": "no-store",
    },
  });
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
async function sha256(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function b64(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
function encodeWord(s) {
  return /^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(s)}?=`;
}
function headerSafe(s) {
  return String(s).replace(/[\r\n<>"]/g, " ");
}
