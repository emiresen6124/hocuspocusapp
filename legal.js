/* Language of the legal pages. They exist in Turkish and English; every other language shows English.
   Loaded in <head>, so the right text is there from the start. */
(function () {
  const root = document.documentElement;
  let language = "en";
  try {
    const saved = new URLSearchParams(location.search).get("lang") || localStorage.getItem("hocusLanguage") || navigator.language;
    if (saved.toLowerCase().startsWith("tr")) language = "tr";
  } catch (error) { /* Storage is optional. */ }

  function apply() {
    root.lang = language;
    const article = document.querySelector('.legal-card[lang="' + language + '"]');
    if (article) document.title = article.dataset.title;
    document.querySelectorAll("[data-legal-language]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.legalLanguage === language));
    });
  }

  apply();
  document.addEventListener("DOMContentLoaded", () => {
    apply();
    document.querySelectorAll("[data-legal-language]").forEach((button) => {
      button.addEventListener("click", () => {
        language = button.dataset.legalLanguage;
        try { localStorage.setItem("hocusLanguage", language); } catch (error) { /* Storage is optional. */ }
        apply();
      });
    });
  });
})();
