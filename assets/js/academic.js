/* Wenxuan Xu Academic — content hydration */
(function () {
  'use strict';

  const html = document.documentElement;
  const lang = html.lang === 'zh-Hant' ? 'zh' : 'en';
  const prefix = lang === 'zh' ? '../' : '';
  const ui = lang === 'zh'
    ? { email: '電郵', identifier: '標識', copy: '複製', copied: '已複製', loadError: '內容載入失敗，請稍後重試。' }
    : { email: 'Email', identifier: 'Identifier', copy: 'Copy', copied: 'Copied', loadError: 'The content could not be loaded. Please try again shortly.' };

  const esc = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const localHref = (href) => href || '#';

  const assetSrc = (src) => {
    if (!src) return '';
    if (/^(https?:|data:|\/)/i.test(src)) return src;
    return prefix + src;
  };

  function text(node, value) {
    if (node && value != null) node.textContent = value;
  }

  function toast(message) {
    let host = document.querySelector('.acad-toast');
    if (!host) {
      host = document.createElement('div');
      host.className = 'acad-toast';
      host.setAttribute('role', 'status');
      document.body.appendChild(host);
    }
    host.textContent = message;
    host.classList.add('is-visible');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => host.classList.remove('is-visible'), 1800);
  }

  function copyText(value) {
    const done = () => toast(ui.copied);
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(value).then(done).catch(() => fallback());
    } else {
      fallback();
    }
    function fallback() {
      const area = document.createElement('textarea');
      area.value = value;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); done(); } catch (error) { /* no-op */ }
      area.remove();
    }
  }

  function renderContacts(data) {
    const host = document.getElementById('contact-panel');
    if (!host || !Array.isArray(data.contacts)) return;
    const emails = data.contacts.filter((item) => item.kind === 'email');
    const ids = data.contacts.filter((item) => item.kind !== 'email');

    const emailRows = emails.map((item) => `
      <div class="contact-row">
        <a class="contact-main" href="${esc(item.href)}">
          <span class="contact-value">${esc(item.value)}</span>
          <span class="contact-note">${esc(item.note[lang])}</span>
        </a>
        <button class="contact-copy" type="button" data-copy="${esc(item.value)}" aria-label="${esc(ui.copy)} ${esc(item.value)}" title="${esc(ui.copy)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11"></rect><path d="M5 15V5h10"></path></svg>
        </button>
      </div>`).join('');

    const idRows = ids.map((item) => `
      <div class="contact-row">
        <a class="contact-main" href="${esc(item.href)}"${/^https?:/i.test(item.href) ? ' target="_blank" rel="noopener"' : ''}>
          <span class="contact-label">${esc(item.label[lang])}</span>
          <span class="contact-value">${esc(item.value)}</span>
          <span class="contact-note">${esc(item.note[lang])}</span>
        </a>
        <button class="contact-copy" type="button" data-copy="${esc(item.value)}" aria-label="${esc(ui.copy)} ${esc(item.value)}" title="${esc(ui.copy)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11"></rect><path d="M5 15V5h10"></path></svg>
        </button>
      </div>`).join('');

    host.innerHTML = `
      <div class="contact-group">
        <p class="contact-group-label">${esc(ui.email)}<span>${String(emails.length).padStart(2, '0')}</span></p>
        ${emailRows}
      </div>
      <div class="contact-group">
        <p class="contact-group-label">${esc(ui.identifier)}<span>${String(ids.length).padStart(2, '0')}</span></p>
        ${idRows}
      </div>`;

    host.addEventListener('click', (event) => {
      const button = event.target.closest('[data-copy]');
      if (!button) return;
      event.preventDefault();
      copyText(button.dataset.copy);
    });
  }

  function renderHome(data) {
    const home = data.home || {};
    const slots = {
      'home.introKicker': home.introKicker,
      'home.introTitle': home.introTitle,
      'home.cta': home.cta,
      'home.ctaNote': home.ctaNote
    };
    document.querySelectorAll('[data-acad]').forEach((node) => {
      const value = slots[node.dataset.acad];
      if (value != null) node.textContent = value[lang];
    });

    const preview = document.getElementById('manual-preview');
    if (preview && Array.isArray(home.preview)) {
      preview.innerHTML = home.preview.map((item) => {
        const links = Array.isArray(item.links) ? item.links : [];
        return `
        <article class="manual-card">
          <span class="manual-card-index">${esc(item.index)}</span>
          <div class="manual-card-body">
            <a class="manual-card-title" href="${esc(localHref(item.href))}">${esc(item.title[lang])}</a>
            <ul class="manual-card-links">
              ${links.map((link) => {
                const external = /^https?:/i.test(link.href);
                return `<li><a href="${esc(localHref(link.href))}"${external ? ' target="_blank" rel="noopener"' : ''}>
                  <span class="manual-card-link-label">${esc(link.label[lang])}</span>
                  <span class="manual-card-link-note">${esc(link.note)}</span>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"></path></svg>
                </a></li>`;
              }).join('')}
            </ul>
          </div>
        </article>`;
      }).join('');
    }

    const register = document.getElementById('manual-register');
    if (register && Array.isArray(home.register)) {
      register.innerHTML = home.register.map((item, index) => `
        <div class="register-row">
          <span class="register-index">${String(index + 1).padStart(2, '0')}</span>
          <span class="register-label">${esc(item.label[lang])}</span>
          <span class="register-value">${esc(item.value[lang])}</span>
          <span class="register-line" aria-hidden="true"><i style="--fill:${[78, 64, 92, 54][index] || 60}%"></i></span>
        </div>`).join('');
    }
  }

  function renderIntroduction(data) {
    const body = document.getElementById('manual-body');
    if (!body) return;
    const intro = data.introduction;
    if (!intro) return;

    text(document.querySelector('[data-acad="intro.kicker"]'), intro.kicker[lang]);
    text(document.querySelector('[data-acad="intro.title"]'), intro.title[lang]);
    const metaHost = document.getElementById('manual-meta');
    if (metaHost) {
      metaHost.innerHTML = (intro.meta[lang] || []).map((item) => `<span>${esc(item)}</span>`).join('');
    }

    const groups = Array.isArray(intro.groups) ? intro.groups : [];

    const index = document.getElementById('manual-index-list');
    if (index) {
      index.innerHTML = groups.map((group) => `
        <li class="manual-index-group">
          <a href="#${esc(group.id)}"><span>${esc(group.index)}</span>${esc(group.title[lang])}</a>
        </li>`).join('');
    }

    body.innerHTML = groups.map((group) => `
      <section class="manual-group" id="${esc(group.id)}">
        <header class="manual-group-head">
          <span class="manual-group-index">${esc(group.index)}</span>
          <div>
            <h2>${esc(group.title[lang])}</h2>
          </div>
        </header>
        <ul class="manual-page-links">
          ${(group.items || []).map((item) => {
            const external = /^https?:/i.test(item.href);
            return `<li><a href="${esc(localHref(item.href))}"${external ? ' target="_blank" rel="noopener"' : ''}>
              <span class="manual-page-link-name">${esc(item.title[lang])}</span>
              <span class="manual-page-link-note">${esc(item.note || '')}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"></path></svg>
            </a></li>`;
          }).join('')}
        </ul>
      </section>`).join('');

    setupScrollspy();
    body.classList.add('is-ready');
    document.body.classList.add('has-manual');
  }

  function setupScrollspy() {
    const links = new Map();
    document.querySelectorAll('#manual-index-list a[href^="#"]').forEach((link) => {
      links.set(link.getAttribute('href').slice(1), link);
    });
    if (!links.size || !('IntersectionObserver' in window)) return;
    let active = null;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const link = links.get(entry.target.id);
        if (!link) return;
        if (active) active.classList.remove('is-active');
        link.classList.add('is-active');
        active = link;
      });
    }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });
    document.querySelectorAll('.manual-group').forEach((group) => observer.observe(group));
  }

  function renderFooterContacts(data) {
    const host = document.querySelector('[data-acad-contacts]');
    if (!host || !Array.isArray(data.contacts)) return;
    host.innerHTML = data.contacts.map((item) => {
      const label = item.kind === 'email' ? item.value : item.label[lang];
      const external = /^https?:/i.test(item.href) ? ' target="_blank" rel="noopener"' : '';
      return `<li><a href="${esc(item.href)}"${external}>${esc(label)}</a></li>`;
    }).join('');
  }

  function hydrateChrome(data) {
    const hero = data.hero || {};
    text(document.querySelector('[data-acad="hero.kicker"]'), hero.kicker && hero.kicker[lang]);
    text(document.querySelector('[data-acad="hero.name"]'), hero.name && hero.name[lang]);
    const bio = document.querySelector('[data-acad="hero.bio"]');
    text(bio, hero.bio && hero.bio[lang]);
    const plate = hero.plate || {};
    const image = document.querySelector('.hero-plate img');
    if (image) {
      if (plate.src) image.src = assetSrc(plate.src);
      if (plate.alt) image.alt = plate.alt[lang];
    }
    const caption = document.querySelector('.hero-plate figcaption span:last-child');
    text(caption, plate.caption && plate.caption[lang]);
    const footer = data.footer || {};
    text(document.querySelector('[data-acad="footer.blurb"]'), footer.blurb && footer.blurb[lang]);
  }

  async function boot() {
    let data;
    try {
      const response = await fetch(`${prefix}content/academic.json`, { cache: 'no-cache' });
      if (!response.ok) throw new Error(String(response.status));
      data = await response.json();
    } catch (error) {
      console.warn('[academic] content unavailable', error);
      const body = document.getElementById('manual-body');
      if (body) body.innerHTML = `<div class="manual-error">${esc(ui.loadError)}</div>`;
      return;
    }

    html.classList.add('has-data');
    hydrateChrome(data);
    renderContacts(data);
    renderFooterContacts(data);
    renderHome(data);
    renderIntroduction(data);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
