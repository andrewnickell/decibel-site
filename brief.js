(() => {
'use strict';
/* ===== Brief form ===== */
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const form = document.querySelector('[data-form]');
const service = new URLSearchParams(location.search).get('service');
if (['design', 'paid', 'social', 'marketing', 'local', 'ai'].includes(service)) {
  const choice = form.querySelector('#c-' + service);
  if (choice) {
    choice.checked = true;
    const summary = form.querySelector('.extra-fields summary');
    const update = () => {
      const selected = new FormData(form).getAll('need');
      summary.textContent = selected.length ? 'Project details: ' + selected.join(', ') : 'Project details (optional)';
    };
    form.addEventListener('change', update);
    update();
  }
}
const fName = document.getElementById('f-name'), fEmail = document.getElementById('f-email');
const showErr = (f, id, msg) => { f.setAttribute('aria-invalid', msg ? 'true' : 'false'); if (msg) f.setAttribute('aria-describedby', id); else f.removeAttribute('aria-describedby'); document.getElementById(id).textContent = msg; };
const esc = s => s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
/* Netlify Forms: Netlify finds this form in the deployed HTML, stores each submission and emails it on.
   Posting to "/" with form-name set is all the front end needs. */
const INBOX = 'andrewnickell@gmail.com';
const submitBtn = form.querySelector('[data-submit]'), submitLabel = submitBtn.firstChild.textContent;
const showSent = html => {
  form.innerHTML = `<div class="sent" tabindex="-1"><svg viewBox="0 0 429 472" aria-hidden="true"><use href="#mark"/></svg>${html}</div>`;
  const sent = form.querySelector('.sent');
  sent.animate(reduceMQ.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(12px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 300, easing: 'cubic-bezier(0.23,1,0.32,1)' });
  sent.focus();
};
const formNote = form.querySelector('.form-foot small'), noteText = formNote.textContent;
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (submitBtn.getAttribute('aria-busy') === 'true') return;
  const name = fName.value.trim(), email = fEmail.value.trim(), okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  showErr(fName, 'e-name', name ? '' : 'Add your name so we know who to reply to.');
  showErr(fEmail, 'e-email', okEmail ? '' : 'Enter an email address like you@business.com.');
  if (!name) return fName.focus();
  if (!okEmail) return fEmail.focus();
  if (!form.reportValidity()) return;
  const body = new URLSearchParams(new FormData(form));
  const needs = body.getAll('need');
  body.set('need', needs.join(', ') || 'Not sure yet');
  submitBtn.setAttribute('aria-busy', 'true'); submitBtn.firstChild.textContent = 'Sending…';
  formNote.textContent = noteText; formNote.removeAttribute('role');
  let ok = false;
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 10000);
    const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString(), signal: ctl.signal });
    clearTimeout(t); ok = res.ok;
  } catch { ok = false; }
  if (ok) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({event:'generate_lead', lead_type:form.querySelector('#f-msg') ? 'project' : 'profile_check', service:body.get('need')});
    showSent(`<h3>Request sent, ${esc(name.split(' ')[0])}.</h3><p>${needs.length ? 'Channels: ' + esc(needs.join(', ')) + '. ' : ''}Andrew will reply to ${esc(email)} within one business day.</p>`);
    return;
  }
  submitBtn.removeAttribute('aria-busy'); submitBtn.firstChild.textContent = submitLabel;
  formNote.setAttribute('role', 'alert');
  const mail = new URLSearchParams({subject:needs.join(', ') || 'Project inquiry', body:[name, email, body.get('site'), body.get('budget'), body.get('message')].filter(Boolean).join('\n')});
  formNote.innerHTML = `That didn't send. Try again, or email <a href="mailto:${INBOX}?${mail.toString().replaceAll('+', '%20')}">${INBOX}</a>.`;
});
[fName, fEmail].forEach(f => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true' && f.value.trim()) showErr(f, f === fName ? 'e-name' : 'e-email', ''); }));

})();
