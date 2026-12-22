'use strict';
// Vercel serverless function. Put this file in your website repo at api/validate.js
// and add WHOP_API_KEY in Vercel > Project > Settings > Environment Variables.
// The Whop API key lives only here, never inside the desktop app.
//
// Seats: a plan can carry metadata {"seats": "5"}. Each seat is one computer. Plans without it allow 1 computer.
// Computers are stored on the membership as a comma-separated list in metadata.hwids.
const BASE = 'https://api.whop.com/api/v1/memberships';
const VALID = new Set(['active', 'trialing', 'completed']);
const MAX_SEATS = 7; // Whop limits metadata values to 500 characters; 7 hashes of 64 characters fit.

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const send = (code, body) => res.status(code).json(body);
  if (req.method !== 'POST') return send(405, { valid: false, reason: 'method_not_allowed' });
  const key = String((req.body && req.body.license_key) || '').trim();
  const hwid = String((req.body && req.body.hwid) || '').trim();
  if (!/^[\w-]{8,80}$/.test(key) || !/^[a-f0-9]{16,128}$/i.test(hwid)) return send(400, { valid: false, reason: 'invalid_request' });
  const token = process.env.WHOP_API_KEY;
  if (!token) return send(500, { valid: false, reason: 'server_not_configured' });
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  try {
    const r = await fetch(`${BASE}/${encodeURIComponent(key)}`, { headers });
    if (r.status === 404) return send(200, { valid: false, reason: 'unknown_key' });
    if (!r.ok) return send(502, { valid: false, reason: 'upstream_error' });
    const m = await r.json();
    if (!VALID.has(m.status)) return send(200, { valid: false, reason: 'membership_inactive' });
    const seats = Math.min(MAX_SEATS, Math.max(1, parseInt(m.plan && m.plan.metadata && m.plan.metadata.seats, 10) || 1));
    const meta = m.metadata || {};
    const bound = String(meta.hwids || meta.hwid || '').split(',').filter(Boolean);
    if (bound.includes(hwid)) return send(200, { valid: true });
    if (bound.length >= seats) return send(200, { valid: false, reason: seats > 1 ? 'seat_limit_reached' : 'bound_to_another_machine' });
    const u = await fetch(`${BASE}/${encodeURIComponent(m.id)}`, { method: 'PATCH', headers, body: JSON.stringify({ metadata: { hwids: [...bound, hwid].join(',') } }) });
    if (!u.ok) return send(502, { valid: false, reason: 'upstream_error' });
    return send(200, { valid: true });
  } catch {
    return send(502, { valid: false, reason: 'upstream_error' });
  }
};
