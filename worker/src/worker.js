// Open house quiz Worker. See docs/decisions for the reasons behind it.
// Static files are served straight from Cloudflare's asset store; only /api/* reaches this code.
// POST /api/signup checks a sign-up and saves it to the D1 database.

import "../../quiz/agent.js";
import "../../quiz/housing-options.js";
import { buildLeadEmail } from "./lead-email.js";

const agent = globalThis.quizAgent;
const housingOptions = globalThis.quizHousingOptions;
const housingKeys = Object.keys(housingOptions);
const MAX_BODY_BYTES = 2048;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[0-9+().\-\s]{7,30}$/;
const ALERT_BUYER_TYPES = new Set([
  "The “Coffee’s Out Back” Buyer",
  "The “Finally, a Door” Buyer",
  "The “Two Bathrooms, Please” Buyer",
  "The “Stay for Dinner” Buyer",
  "The “We Just Met” Buyer"
]);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/signup") {
      if (request.method !== "POST") return json({ ok: false, error: "Use POST." }, 405, { Allow: "POST" });
      return saveSignup(request, env, ctx, url.origin);
    }
    if (url.pathname.startsWith("/api/")) return json({ ok: false, error: "Not found." }, 404);
    return env.ASSETS.fetch(request);
  }
};

async function saveSignup(request, env, ctx, siteOrigin) {
  // A browser sign-up must come from this quiz's origin.
  const origin = request.headers.get("Origin");
  if (origin && origin !== siteOrigin) return json({ ok: false, error: "Not allowed." }, 403);
  const contentType = request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") return json({ ok: false, error: "Send JSON." }, 415);

  let allowed;
  try {
    const key = request.headers.get("CF-Connecting-IP") || "unknown";
    ({ success: allowed } = await env.SIGNUP_RATE_LIMIT.limit({ key }));
  } catch {
    console.error("signup rate limit unavailable");
    return json({ ok: false, error: "Sign-up is temporarily unavailable. Try again in a minute." }, 503);
  }
  if (!allowed) {
    return json({ ok: false, error: "Too many tries. Give it a minute and try again." }, 429, { "Retry-After": "60" });
  }

  if (Number(request.headers.get("Content-Length")) > MAX_BODY_BYTES) {
    return json({ ok: false, error: "That's too much information." }, 413);
  }
  const body = await request.arrayBuffer();
  if (body.byteLength > MAX_BODY_BYTES) return json({ ok: false, error: "That's too much information." }, 413);
  let data;
  try { data = JSON.parse(new TextDecoder().decode(body)); } catch { data = null; }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return json({ ok: false, error: "We couldn't read your details. Try again." }, 400);
  }

  const text = value => (typeof value === "string" ? value.trim() : "");
  const name = text(data.name).replace(/\s+/g, " ");
  const email = text(data.email).toLowerCase();
  const phone = text(data.phone);
  const buyerType = text(data.buyerType).slice(0, 100);

  // A hidden field people never see. Bots that fill it in get a quiet "ok" and nothing is saved.
  if (text(data.website)) return json({ ok: true }, 200);

  if (!name || name.length > 100) return json({ ok: false, error: "Enter your name." }, 400);
  if (!EMAIL.test(email) || email.length > 254) return json({ ok: false, error: "Enter a valid email address." }, 400);
  if (phone && !PHONE.test(phone)) return json({ ok: false, error: "Enter a valid phone number, or leave it blank." }, 400);
  if (data.consent !== true) return json({ ok: false, error: "Tick the box so " + agent.name + " can contact you." }, 400);

  const requested = data.mustHaves === undefined ? [] : data.mustHaves;
  if (!Array.isArray(requested) || requested.length > housingKeys.length ||
      requested.some(id => typeof id !== "string" || !Object.hasOwn(housingOptions, id))) {
    return json({ ok: false, error: "Choose your must-haves from the checklist." }, 400);
  }
  const mustHaves = housingKeys.filter(id => requested.includes(id));
  const note = data.customMustHave === undefined ? "" : data.customMustHave;
  const noteLimit = globalThis.quizCustomMustHaveLimit;
  if (typeof note !== "string" || note.length > noteLimit) {
    return json({ ok: false, error: "Use " + noteLimit + " characters or fewer for your custom must-have." }, 400);
  }
  const customMustHave = note.trim();

  let saved;
  try {
    saved = await env.DB.prepare(
      "INSERT INTO signups (name, email, phone, buyer_type, consent, must_haves, custom_must_have) " +
      "VALUES (?1, ?2, ?3, ?4, 1, ?5, ?6) RETURNING id, created_at"
    )
      .bind(name, email, phone || null, buyerType || null, JSON.stringify(mustHaves), customMustHave)
      .first();
  } catch {
    console.error("signup insert failed");
    return json({ ok: false, error: "We couldn't save your details just now. Try again in a minute." }, 500);
  }
  // Email is optional. Without these settings the sign-up is still saved.
  if (env.SIGNUP_ALERTS && env.SIGNUP_ALERT_FROM && env.SIGNUP_ALERT_TO) {
    ctx.waitUntil(sendSignupAlert(env, saved, { name, email, buyerType, mustHaves, customMustHave }));
  }
  return json({ ok: true }, 201);
}

async function sendSignupAlert(env, saved, { name, email, buyerType, mustHaves, customMustHave }) {
  try {
    // The form payload can supply any string. Email only the quiz's known titles.
    const title = ALERT_BUYER_TYPES.has(buyerType) ? buyerType : "Unavailable";
    await env.SIGNUP_ALERTS.send({
      from: env.SIGNUP_ALERT_FROM,
      to: env.SIGNUP_ALERT_TO,
      ...buildLeadEmail({
        name, email, buyerType: title, mustHaves: mustHaves.map(id => housingOptions[id]), customMustHave,
        id: saved.id, createdAt: saved.created_at, timeZone: agent.timeZone,
        dashboardUrl: env.SIGNUP_ALERT_DB_URL || "https://dash.cloudflare.com/"
      })
    });
    console.info("signup alert accepted");
  } catch (error) {
    const code = /^E_[A-Z_]+$/.test(error?.code) ? error.code : "SEND_ERROR";
    console.error("signup alert failed", code);
  }
}

function json(body, status, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers }
  });
}
