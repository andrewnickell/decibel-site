(() => {
'use strict';
/* Contact forms are Tally embeds. Submissions are stored in Tally and emailed to Andrew.
   The embed passes this page's ?service= and path to the form's hidden fields. */
const load = () => window.Tally ? Tally.loadEmbeds() : document.querySelectorAll('iframe[data-tally-src]:not([src])').forEach(f => { f.src = f.dataset.tallySrc; });
const s = document.createElement('script');
s.src = 'https://tally.so/widgets/embed.js';
s.onload = s.onerror = load;
document.body.appendChild(s);
/* Report a lead to analytics when a form is sent. */
addEventListener('message', e => {
  if (e.origin !== 'https://tally.so' || typeof e.data !== 'string' || !e.data.includes('Tally.FormSubmitted')) return;
  let form = '';
  try { form = JSON.parse(e.data).payload.formName || ''; } catch {}
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: 'generate_lead', lead_type: /profile/i.test(form) ? 'profile_check' : 'project', service: new URLSearchParams(location.search).get('service') || '' });
});
})();
