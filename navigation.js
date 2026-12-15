(() => {
  const header = document.querySelector('.site-head');
  const toggle = header.querySelector('.site-toggle');
  const services = header.querySelector('details');
  const expanded = () => toggle.getAttribute('aria-expanded') === 'true';
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (!open) services.open = false;
  };
  const close = () => setMenu(false);
  toggle.addEventListener('click', () => setMenu(!expanded()));
  document.addEventListener('click', event => {
    if (!header.contains(event.target) || event.target.closest('a')) close();
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) close();
    else if (!services.contains(event.target)) services.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (services.open) {
      services.open = false;
      services.querySelector('summary').focus();
    } else if (expanded()) {
      close();
      toggle.focus();
    }
  });
  matchMedia('(max-width:860px)').addEventListener('change', close);
  window.addEventListener('pageshow', event => { if (event.persisted) close(); });
  if (!header.classList.contains('hdr')) {
    const update = () => {
      const range = document.documentElement.scrollHeight - innerHeight;
      header.dataset.scrolled = String(scrollY > 24);
      header.style.setProperty('--page-progress', range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0);
    };
    addEventListener('resize', update);
    addEventListener('load', update);
    addEventListener('scroll', update, { passive:true });
    update();
  }
})();
