/* Language menu of the header, shared by the home page and the legal pages.
   A button with a list in the look of the site. Choosing a language sends "hocus:language". */
window.HOCUS_LANGUAGE = (() => {
  'use strict';
  const names = {
    tr: 'Türkçe', en: 'English', ar: 'العربية', hi: 'हिन्दी', es: 'Español',
    pt: 'Português', de: 'Deutsch', fr: 'Français', id: 'Bahasa Indonesia'
  };
  const labels = {
    tr: 'Dil seçimi', en: 'Choose your language', ar: 'اختر لغتك', hi: 'अपनी भाषा चुनें', es: 'Elige tu idioma',
    pt: 'Escolha seu idioma', de: 'Sprache wählen', fr: 'Choisir la langue', id: 'Pilih bahasamu'
  };
  const offers = {
    en: 'View this site in English', ar: 'عرض الموقع بالعربية', hi: 'यह साइट हिन्दी में देखें', es: 'Ver el sitio en español',
    pt: 'Ver o site em português', de: 'Website auf Deutsch ansehen', fr: 'Voir le site en français', id: 'Lihat situs dalam Bahasa Indonesia'
  };
  const closes = {en: 'Close', ar: 'إغلاق', hi: 'बंद करें', es: 'Cerrar', pt: 'Fechar', de: 'Schließen', fr: 'Fermer', id: 'Tutup'};
  const codes = Object.keys(names);
  let current = 'en';
  let wrap;
  let button;
  let list;

  /* The address (?lang=de) comes first, then the last choice, then the browser's language. */
  function preferred() {
    let saved;
    try { saved = localStorage.getItem('hocusLanguage'); } catch (_) { /* Storage is optional. */ }
    const query = new URLSearchParams(location.search).get('lang');
    const language = [query, saved, navigator.language.split('-')[0], 'en'].find(value => codes.includes(value));
    return {language, fromAddress: language === query};
  }

  /* The home page of a language: Turkish is at the root, the others have their own folder. */
  function home(language) { return language === 'tr' ? '/' : '/' + language + '/'; }

  /* On the Turkish home page: offers the visitor's own language, without sending anyone away. */
  function suggest(language) {
    if (language === 'tr' || !codes.includes(language)) return;
    const offer = document.createElement('aside');
    offer.className = 'language-offer';
    offer.lang = language;
    offer.dir = language === 'ar' ? 'rtl' : 'ltr';
    const link = document.createElement('a');
    link.href = home(language);
    link.textContent = offers[language];
    link.addEventListener('click', () => save(language));
    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.setAttribute('aria-label', closes[language]);
    dismiss.textContent = '×';
    dismiss.addEventListener('click', () => { save('tr'); offer.remove(); });
    offer.append(link, dismiss);
    document.body.append(offer);
  }

  function save(language) {
    try { localStorage.setItem('hocusLanguage', language); } catch (_) { /* Storage is optional. */ }
  }

  /* Right-to-left languages use the mirrored stylesheet. The normal one stays on until it has loaded. */
  function setDirection(language) {
    const normal = document.getElementById('styles');
    const mirrored = document.getElementById('styles-rtl');
    const rtl = language === 'ar';
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    mirrored.onload = () => { normal.disabled = document.documentElement.dir === 'rtl'; };
    normal.disabled = rtl && Boolean(mirrored.sheet);
    mirrored.disabled = !rtl;
  }

  function update() {
    if (!button) return;
    button.querySelector('.language-code').textContent = current.toUpperCase();
    button.setAttribute('aria-label', labels[current] + ': ' + names[current]);
    list.setAttribute('aria-label', labels[current]);
    list.querySelectorAll('[role="option"]').forEach(option => {
      option.setAttribute('aria-selected', String(option.dataset.language === current));
    });
  }

  /* Shows the page's language: text direction, code on the button and the marked row. */
  function show(language) {
    current = language;
    document.documentElement.lang = language;
    setDirection(language);
    update();
  }

  function isOpen() { return !list.hidden; }

  function open() {
    list.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    list.querySelector('[aria-selected="true"]').focus({preventScroll: true});
  }

  function close(returnFocus = false) {
    list.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (returnFocus) button.focus({preventScroll: true});
  }

  function choose(option) {
    const language = option.dataset.language;
    close(true);
    save(language);
    document.dispatchEvent(new CustomEvent('hocus:language', {detail: language}));
  }

  function build() {
    wrap = document.querySelector('.language-wrap');
    button = wrap.querySelector('.language-button');
    list = document.createElement('ul');
    list.id = 'language-list';
    list.className = 'language-list';
    list.hidden = true;
    list.setAttribute('role', 'listbox');
    codes.forEach(code => {
      const option = document.createElement('li');
      option.setAttribute('role', 'option');
      option.tabIndex = -1;
      option.lang = code;
      option.translate = false;
      option.dataset.language = code;
      option.textContent = names[code];
      list.append(option);
    });
    wrap.append(list);
    update();

    button.addEventListener('click', () => { if (isOpen()) close(); else open(); });
    button.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      open();
    });
    list.addEventListener('click', event => {
      const option = event.target.closest('[role="option"]');
      if (option) choose(option);
    });
    list.addEventListener('keydown', event => {
      const options = Array.from(list.children);
      const index = options.indexOf(document.activeElement);
      let next;
      if (event.key === 'ArrowDown') next = (index + 1) % options.length;
      else if (event.key === 'ArrowUp') next = (index - 1 + options.length) % options.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = options.length - 1;
      else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (index >= 0) choose(options[index]);
        return;
      } else if (event.key === 'Escape') {
        event.stopPropagation();
        close(true);
        return;
      } else return;
      event.preventDefault();
      options[next].focus();
    });
    wrap.addEventListener('focusout', event => {
      if (isOpen() && event.relatedTarget && !wrap.contains(event.relatedTarget)) close();
    });
    document.addEventListener('click', event => {
      if (isOpen() && !wrap.contains(event.target)) close();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
  return {preferred, save, show, home, suggest};
})();
