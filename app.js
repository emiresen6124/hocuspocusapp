const artwork = {"coffee": {"large": "/assets/coffee-1000.webp", "small": "/assets/coffee-600.webp"}, "tarot": {"large": "/assets/tarot-1000.webp", "small": "/assets/tarot-600.webp"}, "katina": {"large": "/assets/katina-gul-1000.webp", "small": "/assets/katina-gul-600.webp"}, "dream": {"large": "/assets/dream-1000.webp", "small": "/assets/dream-600.webp"}};

/* In a right-to-left language the next tab is on the left. */
const forwardKey = () => document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
const backwardKey = () => document.documentElement.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';

(() => {
  'use strict';
  const dictionaries = window.HOCUS_I18N;
  if (!dictionaries) return;
  const languageMenu = window.HOCUS_LANGUAGE;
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

  function setLanguage(next) {
    language = Object.hasOwn(dictionaries, next) ? next : 'en';
    languageMenu.show(language);
    document.title = translate('pageTitle');
    document.querySelector('meta[name="description"]').content = translate('metaDescription');
    document.querySelector('meta[property="og:title"]').content = translate('pageTitle');
    document.querySelector('meta[property="og:description"]').content = translate('metaDescription');
    document.querySelectorAll('[data-i18n]').forEach(element => { setText(element, translate(element.dataset.i18n)); });
    document.querySelectorAll('[data-i18n-aria]').forEach(element => { element.setAttribute('aria-label', translate(element.dataset.i18nAria)); });
    document.querySelectorAll('[data-i18n-alt]').forEach(element => { element.setAttribute('alt', translate(element.dataset.i18nAlt)); });
    const percent = new Intl.NumberFormat(language === 'ar' ? 'ar-u-nu-latn' : language, {style: 'percent'});
    document.querySelectorAll('[data-percent]').forEach(element => { element.textContent = percent.format(element.dataset.percent / 100); });
    document.querySelectorAll('[data-day]').forEach(element => { element.textContent = translate('streakDay').replace('{n}', element.dataset.day); });
    navigation.setAttribute('aria-label', translate('navLabel'));
    setMenu(false);
    updateExperience();
    updateFlip();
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
  // The wheel here is only a demo: it follows the odds shown on the page and gives no prize.
  const wheelTurn = document.getElementById('wheel-turn');
  const wheelSpin = document.getElementById('wheel-spin');
  const wheelOdds = [18, 13, 14, 8, 18, 13, 14, 2];
  let wheelAngle = 0;
  wheelSpin.hidden = false;
  wheelSpin.addEventListener('click', () => {
    let draw = Math.random() * 100;
    let slice = wheelOdds.findIndex(odds => (draw -= odds) < 0);
    if (slice < 0) slice = 0;
    const from = wheelAngle % 360;
    const offset = (Math.random() - .5) * 30;
    wheelAngle = 2160 - slice * 45 + offset;
    wheelTurn.style.transform = `rotate(${wheelAngle}deg)`;
    if (reducedMotion.matches || !wheelTurn.animate) return;
    wheelSpin.disabled = true;
    const spin = wheelTurn.animate([{transform: `rotate(${from}deg)`}, {transform: `rotate(${wheelAngle}deg)`}], {duration: 4600, easing: 'cubic-bezier(.12,.7,.12,1)'});
    spin.onfinish = spin.oncancel = () => { wheelSpin.disabled = false; };
  });

  /* Every language has its own address, so that search engines can show each one. */
  document.addEventListener('hocus:language', event => {
    if (event.detail !== language) location.assign(languageMenu.home(event.detail));
  });
  document.querySelector('.language-button').addEventListener('click', () => {
    if (menuButton.getAttribute('aria-expanded') === 'true') setMenu(false);
  });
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

  setLanguage(document.documentElement.lang);
  const asked = languageMenu.preferred();
  if (asked.fromAddress) languageMenu.save(asked.language);
  else if (language === 'tr') languageMenu.suggest(asked.language);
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
