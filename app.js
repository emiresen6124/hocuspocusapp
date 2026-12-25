const artwork = {"coffee": {"large": "assets/coffee-1000.webp", "small": "assets/coffee-600.webp"}, "tarot": {"large": "assets/tarot-1000.webp", "small": "assets/tarot-600.webp"}, "katina": {"large": "assets/katina-1000.webp", "small": "assets/katina-600.webp"}, "dream": {"large": "assets/dream-1000.webp", "small": "assets/dream-600.webp"}};

/* In a right-to-left language the next tab is on the left. */
const forwardKey = () => document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
const backwardKey = () => document.documentElement.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';

(() => {
  'use strict';
  const dictionaries = window.HOCUS_I18N;
  if (!dictionaries) return;
  const languageSelect = document.getElementById('language');
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.getElementById('site-nav');
  const tabs = Array.from(document.querySelectorAll('[data-experience]'));
  const panel = document.getElementById('experience-panel');
  const stageImage = document.getElementById('stage-image');
  const stageShell = document.querySelector('.experience-shell');
  const symbolCard = document.getElementById('symbol-card');
  const flipToggle = document.getElementById('flip-toggle');
  const symbolResult = document.getElementById('symbol-result');
  const chooser = document.getElementById('experience-chooser');
  const dock = document.getElementById('mobile-dock');
  const mobileViewport = window.matchMedia('(max-width: 760px)');
  const hero = document.querySelector('.hero-world');
  const download = document.getElementById('download');
  const navLinks = Array.from(navigation.querySelectorAll('[data-nav-section]'));
  const navSections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
  const siteHeader = document.querySelector('.site-header');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let language = 'en';
  let experience = 'tarot';
  let flipped = false;
  let displayedExperience = 'tarot';
  let imageRequest = 0;
  let dockDismissed = false;
  let scrollFrame = 0;

  function translate(key) {
    return dictionaries[language]?.[key] || dictionaries.en?.[key] || key;
  }

  /* Right-to-left languages use the mirrored stylesheet. The normal one stays on until it has loaded. */
  function setDirection(direction) {
    const normal = document.getElementById('styles');
    const mirrored = document.getElementById('styles-rtl');
    const rtl = direction === 'rtl';
    document.documentElement.dir = direction;
    mirrored.onload = () => { normal.disabled = document.documentElement.dir === 'rtl'; };
    normal.disabled = rtl && Boolean(mirrored.sheet);
    mirrored.disabled = !rtl;
  }

  /* Keeps the brand name as it is: never translated, never reordered in Arabic. */
  function setText(element, text) {
    if (!/Hocus Pocus/i.test(text)) { element.textContent = text; return; }
    const line = document.createElement('span');
    line.append(...text.split(/(Hocus Pocus)/i).filter(Boolean).map(part => {
      if (!/^Hocus Pocus$/i.test(part)) return part;
      const brand = document.createElement('bdi');
      brand.translate = false;
      brand.dir = 'ltr';
      brand.textContent = part;
      return brand;
    }));
    element.replaceChildren(line);
  }

  function updateExperience(animate = false) {
    tabs.forEach(tab => {
      const selected = tab.dataset.experience === experience;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', 'tab-' + experience);
    stageShell.dataset.theme = experience;
    document.getElementById('detail-title').textContent = translate(experience + 'Title');
    document.getElementById('detail-description').textContent = translate(experience + 'Description');
    document.getElementById('detail-tag-one').textContent = translate(experience + 'TagOne');
    document.getElementById('detail-tag-two').textContent = translate(experience + 'TagTwo');
    document.getElementById('stage-kind').textContent = translate(experience + 'Name');
    stageImage.alt = translate(displayedExperience + 'ImageAlt');
    const request = ++imageRequest;
    const requestedExperience = experience;
    const source = artwork[experience].large;
    if (stageImage.getAttribute('src') !== source) {
      const incoming = new Image();
      const loaded = new Promise((resolve, reject) => {
        incoming.onload = resolve;
        incoming.onerror = reject;
      });
      incoming.sizes = stageImage.sizes;
      incoming.srcset = artwork[requestedExperience].small + ' 600w, ' + source + ' 1000w';
      incoming.src = source;
      loaded.then(() => incoming.decode ? incoming.decode() : undefined).then(() => {
        if (request !== imageRequest) return;
        displayedExperience = requestedExperience;
        stageImage.srcset = incoming.srcset;
        stageImage.src = source;
        stageImage.alt = translate(requestedExperience + 'ImageAlt');
        if (animate && !reducedMotion.matches && stageImage.animate) {
          stageImage.getAnimations().forEach(animation => animation.cancel());
          stageImage.animate([{opacity: .45, transform: 'scale(1.025)'}, {opacity: 1, transform: 'scale(1)'}], {duration: 420, easing: 'ease-out'});
        }
      }).catch(() => { /* Keep the last loaded illustration if a request fails. */ });
    }
  }

  function updateFlip() {
    symbolCard.setAttribute('aria-pressed', String(flipped));
    flipToggle.setAttribute('aria-pressed', String(flipped));
    const label = translate(flipped ? 'flipBack' : 'flipLabel');
    symbolCard.setAttribute('aria-label', label);
    document.querySelector('[data-flip-label]').textContent = label;
    symbolCard.querySelector('.card-back').setAttribute('aria-hidden', String(flipped));
    symbolCard.querySelector('.card-front').setAttribute('aria-hidden', String(!flipped));
    symbolResult.textContent = flipped ? translate('flipRevealTitle') + '. ' + translate('flipRevealText') : '';
  }

  function setMenu(open, returnFocus = false) {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', translate(open ? 'menuClose' : 'menuOpen'));
    navigation.classList.toggle('is-open', open);
    if (returnFocus) menuButton.focus();
    scheduleScrollUpdate();
  }

  function focusDestination(target) {
    if (!target) return;
    if (!target.hasAttribute('tabindex')) {
      target.tabIndex = -1;
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once: true});
    }
    target.focus({preventScroll: true});
    target.scrollIntoView({behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start'});
  }

  function updateScrollState() {
    scrollFrame = 0;
    const marker = siteHeader.getBoundingClientRect().bottom + 32;
    siteHeader.classList.toggle('has-scrolled', hero.getBoundingClientRect().top < -40);
    let active = -1;
    navSections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= marker) active = index;
    });
    if (download.getBoundingClientRect().top <= marker) active = -1;
    navLinks.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const visible = mobileViewport.matches && !dockDismissed && !chooser.open &&
      menuButton.getAttribute('aria-expanded') !== 'true' &&
      hero.getBoundingClientRect().bottom < marker &&
      download.getBoundingClientRect().top > window.innerHeight + 24;
    dock.hidden = !visible;
    document.documentElement.classList.toggle('dock-visible', visible);
  }

  function scheduleScrollUpdate() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollState);
  }

  function setLanguage(next, persist = true) {
    language = Object.hasOwn(dictionaries, next) ? next : 'en';
    document.documentElement.lang = language;
    setDirection(language === 'ar' ? 'rtl' : 'ltr');
    document.title = translate('pageTitle');
    document.querySelector('meta[name="description"]').content = translate('metaDescription');
    document.querySelector('meta[property="og:title"]').content = translate('pageTitle');
    document.querySelector('meta[property="og:description"]').content = translate('metaDescription');
    document.querySelectorAll('[data-i18n]').forEach(element => { setText(element, translate(element.dataset.i18n)); });
    document.querySelectorAll('[data-i18n-aria]').forEach(element => { element.setAttribute('aria-label', translate(element.dataset.i18nAria)); });
    document.querySelectorAll('[data-i18n-alt]').forEach(element => { element.setAttribute('alt', translate(element.dataset.i18nAlt)); });
    navigation.setAttribute('aria-label', translate('navLabel'));
    languageSelect.value = language;
    document.querySelector('.language-code').textContent = language.toUpperCase();
    setMenu(false);
    updateExperience();
    updateFlip();
    if (persist) {
      try { localStorage.setItem('hocusLanguage', language); } catch (_) { /* Storage is optional. */ }
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      experience = tab.dataset.experience;
      updateExperience(true);
    });
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === forwardKey()) next = (index + 1) % tabs.length;
      else if (event.key === backwardKey()) next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      experience = tabs[next].dataset.experience;
      updateExperience(true);
      tabs[next].focus();
    });
  });

  document.querySelectorAll('[data-experience-jump]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      experience = link.dataset.experienceJump;
      updateExperience(true);
      focusDestination(panel);
    });
  });
  [symbolCard, flipToggle].forEach(button => button.addEventListener('click', () => {
    flipped = !flipped;
    updateFlip();
  }));
  languageSelect.addEventListener('change', () => setLanguage(languageSelect.value));
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  navLinks.forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    setMenu(false);
    focusDestination(document.querySelector(link.getAttribute('href')));
  }));
  navigation.querySelector('.menu-footer a').addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') setMenu(false, true);
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header') && menuButton.getAttribute('aria-expanded') === 'true') setMenu(false);
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', event => {
    if (event.matches) setMenu(false);
  });

  if (typeof chooser.showModal === 'function') {
    document.querySelectorAll('[data-open-chooser]').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => {
        setMenu(false);
        chooser.showModal();
        document.documentElement.classList.add('chooser-open');
        document.getElementById('chooser-title').focus({preventScroll: true});
        updateScrollState();
      });
    });
    chooser.querySelector('[data-close-chooser]').addEventListener('click', () => chooser.close());
    chooser.addEventListener('click', event => {
      if (event.target === chooser) chooser.close();
    });
    chooser.addEventListener('close', () => {
      document.documentElement.classList.remove('chooser-open');
      scheduleScrollUpdate();
    });
    chooser.querySelectorAll('[data-choose-experience]').forEach(button => {
      button.addEventListener('click', () => {
        experience = button.dataset.chooseExperience;
        updateExperience(true);
        chooser.close();
        focusDestination(panel);
      });
    });
  }
  dock.querySelector('.dock-close').addEventListener('click', () => {
    dockDismissed = true;
    updateScrollState();
    const target = Array.from(document.querySelectorAll('main section')).find(section => {
      const bounds = section.getBoundingClientRect();
      return bounds.top < window.innerHeight && bounds.bottom > 100;
    }) || download;
    target.setAttribute('tabindex', '-1');
    target.focus({preventScroll: true});
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once: true});
  });
  window.addEventListener('scroll', scheduleScrollUpdate, {passive: true});
  window.addEventListener('resize', scheduleScrollUpdate, {passive: true});
  window.addEventListener('load', scheduleScrollUpdate, {once: true});
  mobileViewport.addEventListener('change', scheduleScrollUpdate);
  document.addEventListener('focusin', event => {
    if (!dock.hidden && !dock.contains(event.target)) {
      const bounds = event.target.getBoundingClientRect();
      if (bounds.bottom > dock.getBoundingClientRect().top && bounds.top < window.innerHeight) {
        event.target.scrollIntoView({block: 'center', behavior: 'instant'});
      }
    }
  });

  let savedLanguage;
  try { savedLanguage = localStorage.getItem('hocusLanguage'); } catch (_) { /* Storage is optional. */ }
  const queryLanguage = new URLSearchParams(window.location.search).get('lang');
  const browserLanguage = navigator.language.split('-')[0];
  const chosenLanguage = [queryLanguage, savedLanguage, browserLanguage, 'en'].find(value => value && Object.hasOwn(dictionaries, value));
  setLanguage(chosenLanguage, Boolean(queryLanguage));
  scheduleScrollUpdate();
})();

/* The website's phone is an illustrative preview, separate from account state. */
(() => {
  'use strict';
  const tabs = [...document.querySelectorAll('[data-app-feature]')];
  const phone = document.querySelector('.web-phone');
  const panels = [...document.querySelectorAll('.web-phone-screen')];
  if (!tabs.length || !phone) return;

  function selectFeature(tab) {
    const view = tab.dataset.appFeature;
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    panels.forEach(panel => { panel.hidden = panel.id !== 'app-view-' + view; });
    phone.querySelector('.web-phone-body').scrollTop = 0;
    phone.dataset.view = view;
    phone.querySelector('.web-phone-tier').hidden = view !== 'premium';
    phone.querySelectorAll('[data-phone-nav]').forEach(item => {
      item.classList.toggle('is-active', item.dataset.phoneNav === view);
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectFeature(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown' || event.key === forwardKey()) next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowUp' || event.key === backwardKey()) next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      selectFeature(tabs[next]);
      tabs[next].focus();
    });
  });
  selectFeature(tabs[0]);
})();
