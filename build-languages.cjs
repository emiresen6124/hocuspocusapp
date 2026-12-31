/* Makes the home page of every language from index.html (Turkish) and the texts in i18n.js + i18n-more.js,
   and writes sitemap.xml. Run "node build-languages.cjs" after changing index.html or a text.
   Do not edit en/, ar/, hi/ ... by hand. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const site = 'https://hocuspocusapp.com/';
const languages = ['tr', 'en', 'ar', 'hi', 'es', 'pt', 'de', 'fr', 'id'];
const legalPages = ['terms', 'privacy', 'cookies', 'purchases', 'community', 'delete-account'].map(name => name + '.html');
const file = name => path.join(__dirname, name);
const read = name => fs.readFileSync(file(name), 'utf8');

const context = {window: {}};
vm.createContext(context);
['i18n.js', 'i18n-more.js'].forEach(name => vm.runInContext(read(name), context));
const dictionaries = context.window.HOCUS_I18N;

const address = language => site + (language === 'tr' ? '' : language + '/');
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function page(template, language) {
  const text = key => {
    const value = dictionaries[language][key] || dictionaries.en[key];
    if (!value) throw new Error('No text: ' + language + ' ' + key);
    return escape(value);
  };
  let html = template;
  const swap = (pattern, change, expected) => {
    let count = 0;
    html = html.replace(pattern, (...match) => { count += 1; return change(...match); });
    if (expected ? count !== expected : !count) throw new Error(language + ': ' + count + ' matches for ' + pattern);
  };
  const between = (pattern, value) => swap(pattern, (_, before, after) => before + value + after, 1);

  const total = (template.match(/ data-i18n="/g) || []).length;
  swap(/( data-i18n="([^"]+)"[^>]*>)[^<]*(?=<\/)/g, (_, before, key) => before + text(key), total);
  swap(/<[^>]* data-i18n-aria="([^"]+)"[^>]*>/g, (tag, key) => tag.replace(/ aria-label="[^"]*"/, ' aria-label="' + text(key) + '"'));
  swap(/<[^>]* data-i18n-alt="([^"]+)"[^>]*>/g, (tag, key) => tag.replace(/ alt="[^"]*"/, ' alt="' + text(key) + '"'));
  const percent = new Intl.NumberFormat(language === 'ar' ? 'ar-u-nu-latn' : language, {style: 'percent'});
  swap(/( data-percent="(\d+)">)[^<]*/g, (_, before, value) => before + percent.format(value / 100));
  swap(/( data-day="(\d)">)[^<]*/g, (_, before, day) => before + text('streakDay').replace('{n}', day), 7);
  between(/(<h3 id="detail-title">)[^<]*(<)/, text('tarotTitle'));
  between(/(<p id="detail-description">)[^<]*(<)/, text('tarotDescription'));
  between(/(<span id="detail-tag-one">)[^<]*(<)/, text('tarotTagOne'));
  between(/(<span id="detail-tag-two">)[^<]*(<)/, text('tarotTagTwo'));
  between(/(id="stage-kind">)[^<]*(<)/, text('tarotName'));
  between(/(<img id="stage-image"[^>]* alt=")[^"]*(")/, text('tarotImageAlt'));
  between(/(<span data-flip-label>)[^<]*(<)/, text('flipLabel'));
  between(/(id="symbol-card"[^>]* aria-label=")[^"]*(")/, text('flipLabel'));
  between(/(id="site-nav"[^>]* aria-label=")[^"]*(")/, text('navLabel'));
  between(/(<span class="language-code">)[^<]*(<)/, language.toUpperCase());

  between(/(<title>)[^<]*(<)/, text('pageTitle'));
  between(/(<meta name="description" content=")[^"]*(")/, text('metaDescription'));
  between(/(<meta property="og:title" content=")[^"]*(")/, text('pageTitle'));
  between(/(<meta property="og:description" content=")[^"]*(")/, text('metaDescription'));
  between(/(<meta property="og:url" content=")[^"]*(")/, address(language));
  between(/(<link rel="canonical" href=")[^"]*(")/, address(language));
  between(/(<html )[^>]*(>)/, 'lang="' + language + '"' + (language === 'ar' ? ' dir="rtl"' : ''));

  if (language !== 'tr') {
    html = html.replace(/ *<script id="language-redirect">[\s\S]*?<\/script>\n/, '');
    legalPages.forEach(name => { html = html.replaceAll('href="/' + name + '"', 'href="/' + name + '?lang=' + language + '"'); });
  }
  if (language === 'ar') {
    between(/(id="styles")()/, ' disabled');
    between(/(id="styles-rtl") disabled()/, '');
  }
  return html;
}

const template = read('index.html');
languages.forEach(language => {
  const html = page(template, language);
  if (language === 'tr') { fs.writeFileSync(file('index.html'), html); return; }
  fs.mkdirSync(file(language), {recursive: true});
  fs.writeFileSync(file(language + '/index.html'), html);
});

fs.writeFileSync(file('sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  languages.map(address).concat(legalPages.map(name => site + name)).map(url => '  <url><loc>' + url + '</loc></url>\n').join('') + '</urlset>\n');
