/* Language of the legal pages. Every page holds its text in all nine languages and shows one.
   Loaded in <head>, so the right text is there from the start. */
(() => {
  'use strict';
  const menu = window.HOCUS_LANGUAGE;

  function setLanguage(language) {
    menu.show(language);
    const article = document.querySelector('.legal-card[lang="' + language + '"]');
    if (!article) return;
    document.title = article.dataset.title;
    document.querySelector('meta[name="description"]').content = article.dataset.description;
    document.querySelector('.back-link').href = menu.home(language);
    document.querySelector('.legal-nav').setAttribute('aria-label', article.dataset.legal);
  }

  const start = menu.preferred();
  setLanguage(start.language);
  if (start.fromAddress) menu.save(start.language);
  document.addEventListener('DOMContentLoaded', () => setLanguage(document.documentElement.lang));
  document.addEventListener('hocus:language', event => setLanguage(event.detail));
})();
