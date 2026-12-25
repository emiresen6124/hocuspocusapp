/* Light / dark theme. Loaded in <head> so the page never flashes the wrong colours.
   Follows the device until the visitor picks a theme with the button. */
(function () {
  const root = document.documentElement;
  const device = window.matchMedia("(prefers-color-scheme: dark)");
  const names = {
    en: { dark: "Switch to dark mode", light: "Switch to light mode" },
    tr: { dark: "Karanlık moda geç", light: "Aydınlık moda geç" },
    hi: { dark: "डार्क मोड चालू करें", light: "लाइट मोड चालू करें" },
    es: { dark: "Activar el modo oscuro", light: "Activar el modo claro" },
    pt: { dark: "Ativar o modo escuro", light: "Ativar o modo claro" },
    de: { dark: "Dunkelmodus einschalten", light: "Hellmodus einschalten" },
    fr: { dark: "Passer en mode sombre", light: "Passer en mode clair" },
    ar: { dark: "التبديل إلى الوضع الداكن", light: "التبديل إلى الوضع الفاتح" },
    id: { dark: "Beralih ke mode gelap", light: "Beralih ke mode terang" }
  };

  function read() {
    try {
      const value = localStorage.getItem("hocusTheme");
      return value === "dark" || value === "light" ? value : null;
    } catch (error) {
      return null;
    }
  }

  let chosen = read();

  function apply() {
    const theme = chosen || (device.matches ? "dark" : "light");
    root.dataset.theme = theme;
    const bar = document.querySelector('meta[name="theme-color"]');
    if (bar) bar.content = getComputedStyle(root).getPropertyValue("--paper").trim() || bar.content;
    const next = theme === "dark" ? "light" : "dark";
    const label = (names[root.lang] || names.en)[next];
    document.querySelectorAll(".theme-toggle").forEach((button) => {
      button.setAttribute("aria-label", label);
      button.title = label;
    });
  }

  apply();
  device.addEventListener("change", apply);
  window.addEventListener("storage", (event) => {
    if (event.key === "hocusTheme") { chosen = read(); apply(); }
  });

  document.addEventListener("DOMContentLoaded", () => {
    apply();
    document.querySelectorAll(".theme-toggle").forEach((button) => {
      button.addEventListener("click", () => {
        chosen = root.dataset.theme === "dark" ? "light" : "dark";
        try { localStorage.setItem("hocusTheme", chosen); } catch (error) { /* private mode */ }
        apply();
      });
    });
    new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["lang"] });
  });
})();
