// Receives the site's contact forms and emails them via Resend.
// Secrets (wrangler secret put): RESEND_API_KEY, MAIL_TO.
const FIELDS = { fullname: 120, email: 200, site: 300, need: 300, budget: 60, message: 5000 };
const LABELS = { fullname: 'Name', email: 'Email', site: 'Business / website', need: 'Needs', budget: 'Budget', message: 'Message' };
const EMAIL = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

export default {
  async fetch(req, env) {
    const allowed = env.ALLOWED_ORIGINS.split(',');
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
    };
    const res = (status, body) => new Response(body ? JSON.stringify(body) : null, { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST' || new URL(req.url).pathname !== '/submit') return res(404);
    if (!allowed.includes(origin)) return res(403);
    if ((+req.headers.get('Content-Length') || 0) > 16384) return res(413);

    let form;
    try { form = await req.formData(); } catch { return res(400); }
    if (form.get('company-url')) return res(200, { ok: true }); // honeypot: bots get a fake OK

    const { success } = await env.LIMITER.limit({ key: req.headers.get('CF-Connecting-IP') || 'unknown' });
    if (!success) return res(429);

    const d = {};
    for (const [k, cap] of Object.entries(FIELDS)) {
      let v = form.getAll(k).join(', ').slice(0, cap).trim();
      if (k !== 'message') v = v.replace(/[\r\n]+/g, ' ');
      d[k] = v;
    }
    if (!d.fullname || !EMAIL.test(d.email)) return res(400);

    const text = Object.entries(d).filter(([, v]) => v).map(([k, v]) => `${LABELS[k]}: ${v}`).join('\n')
      + `\n\nSent from: ${req.headers.get('Referer') || 'unknown page'}`;
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [env.MAIL_TO],
        reply_to: d.email,
        subject: `Website enquiry from ${d.fullname}${d.need ? ' (' + d.need + ')' : ''}`,
        text,
      }),
    });
    if (!r.ok) { console.log('Resend failed', r.status, await r.text()); return res(502); }
    return res(200, { ok: true });
  },
};
