// Pirlo Store page renderer. One source of truth for the public page:
// build.mjs uses it from Node, /admin uses it in the browser before saving.

const esc = (s) =>
  String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const SITE_URL = 'https://pirlostore.github.io/';
const CSS_VERSION = '20261219a';

function countLabel(n) {
  if (n === 1) return 'أداة واحدة';
  if (n === 2) return 'أداتين';
  return n + ' أدوات';
}

function card(tool, n) {
  const id = 'tool-' + n;
  const links = (tool.links || [])
    .filter((l) => l && l.url)
    .map((l) => '<a class="file-link" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.label || l.url) + '</a>')
    .join('');
  return (
    '<section class="file-recommendation" data-recommended="false" aria-labelledby="' + id + '">' +
    '<header class="file-recommendation-header"><div class="file-recommendation-meta">' +
    '<span class="file-recommendation-number">' + n + '</span></div>' +
    '<h2 id="' + id + '" class="file-recommendation-title">' + esc(tool.name) + '</h2></header>' +
    '<div class="file-recommendation-content">' +
    '<dl class="file-facts">' +
    '<div><dt>بيعمل إيه</dt><dd><bdi>' + esc(tool.what) + '</bdi></dd></div>' +
    '<div><dt>الفلوس</dt><dd><bdi>' + esc(tool.money) + '</bdi></dd></div>' +
    '</dl>' +
    '<div class="file-text"><p class="file-p">' + esc(tool.reality) + '</p></div>' +
    '<aside class="file-callout file-bar" data-tone="warning"><span class="file-strong">خطر</span><span>' + esc(tool.risk) + '</span></aside>' +
    '</div>' +
    '<footer class="file-recommendation-links">' + links + '</footer>' +
    '</section>'
  );
}

function group(section, tools, startNumber) {
  let n = startNumber;
  const cards = tools.map((t) => { const h = card(t, n); n += 1; return h; }).join('');
  return (
    '<section class="file-group" aria-labelledby="group-' + esc(section.id) + '">' +
    '<hgroup class="file-group-head"><p class="file-group-label">' + countLabel(tools.length) + '</p>' +
    '<h2 id="group-' + esc(section.id) + '" class="file-group-heading">' + esc(section.heading) + '</h2></hgroup>' +
    '<div class="file-recommendations">' + cards + '</div></section>'
  );
}

function bulletList(items) {
  if (!items || !items.length) return '';
  return '<ul class="file-bullets">' + items.map((i) => '<li>' + esc(i) + '</li>').join('') + '</ul>';
}

function contactButton(c) {
  return (
    '<a class="file-button" data-variant="primary" href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer">' +
    '<span>' + esc(c.button) + '</span>' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' +
    '<path d="M18.25 15.25V5.75M18.25 5.75H8.75M18.25 5.75L6 18" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"></path></svg></a>'
  );
}


function apkButton(c) {
  if (!c.apkLabel || !c.apkUrl) return '';
  return (
    '<a class="file-button pirlo-apk" data-variant="primary" href="' + esc(c.apkUrl) + '" download="Pirlo.apk" type="application/vnd.android.package-archive"><span>' + esc(c.apkLabel) + '</span></a>' +
    (c.apkNote ? '<p class="pirlo-apk-note">' + esc(c.apkNote) + '</p>' : '')
  );
}


function cubeTile(tool, n) {
  return (
    '<a class="pirlo-cube" href="#tool-' + n + '" aria-label="' + esc(tool.name) + '">' +
    '<span class="pirlo-cube-box">' +
    '<i class="pirlo-cube-face"></i>' +
    '<i class="pirlo-cube-top"></i>' +
    '<i class="pirlo-cube-side"></i>' +
    '<span class="pirlo-cube-num">' + n + '</span>' +
    '</span>' +
    '<span class="pirlo-cube-name">' + esc(tool.name) + '</span>' +
    '</a>'
  );
}

function dash(data) {
  const tools = data.tools || [];
  if (!tools.length) return '';
  let n = 1;
  const tiles = [];
  for (const g of data.groups) {
    for (const t of tools.filter((x) => x.group === g.id)) {
      tiles.push(cubeTile(t, n));
      n += 1;
    }
  }
  return (
    '<section class="pirlo-dash" aria-label="كل الأدوات">' +
    '<p class="pirlo-dash-label">الأدوات</p>' +
    '<div class="pirlo-cubes">' + tiles.join('') + '</div>' +
    '</section>'
  );
}


function shareRow(c) {
  if (!c || !c.shareLabel) return '';
  const text = (c.shareText || '').replace(/\s+/g, ' ').trim();
  return (
    '<button type="button" class="pirlo-share" data-share-url="' + esc(SITE_URL) + '" data-share-text="' + esc(text) + '">' +
    '<span>' + esc(c.shareLabel) + '</span></button>' +
    (c.shareHint ? '<p class="pirlo-share-hint">' + esc(c.shareHint) + '</p>' : '')
  );
}

function ctaBlock(c) {
  if (!c) return '';
  return (
    '<section class="file-group pirlo-cta-block">' +
    '<div class="file-text"><p class="file-p">' + esc(c.text) + '</p></div>' +
    '<div class="pirlo-cta">' +
    '<a class="file-button" data-variant="primary" href="' + esc(c.botUrl) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(c.botLabel) + '</span></a>' +
    '<a class="file-button" data-variant="ghost" href="' + esc(c.channelUrl) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(c.channelLabel) + '</span></a>' +
    apkButton(c) +
    shareRow(c) +
    '</div></section>'
  );
}

export function renderBody(data) {
  const parts = [];
  parts.push(
    '<header class="file-header"><h1 class="file-title">' + esc(data.header.title) + '</h1>' +
    '<p class="file-fact">' + esc(data.header.fact) + '</p>' +
    '<p class="file-intro">' + esc(data.header.intro) + '</p></header>'
  );
  parts.push(ctaBlock(data.cta));
  parts.push(
    '<section class="file-group"><h2 class="file-group-label">' + esc(data.contactTop.label) + '</h2>' +
    '<div class="file-text"><p class="file-p">' + esc(data.contactTop.text) + '</p></div>' +
    contactButton(data.contactTop) + '</section>'
  );
  parts.push(
    '<div class="file-photos is-single" data-layout="grid" role="region" aria-label="صورة Pirlo Store">' +
    '<button type="button" class="file-photo-zoom" aria-label="' + esc(data.hero.alt) + '، ملء الشاشة">' +
    '<img src="' + esc(data.hero.src) + '" alt="' + esc(data.hero.alt) + '" loading="eager" decoding="async" width="1600" height="900"></button></div>' +
    '<p class="file-caption">' + esc(data.hero.caption) + '</p>'
  );
  parts.push(dash(data));
  const steps = (data.start.steps || []).map((s, i) => '<li><span class="file-step-n">' + (i + 1) + '</span><span>' + esc(s) + '</span></li>').join('');
  parts.push(
    '<section class="file-group"><h2 class="file-group-heading">' + esc(data.start.heading) + '</h2>' +
    '<div class="file-text"><p class="file-p">' + esc(data.start.text) + '</p></div>' +
    '<ol class="file-steps">' + steps + '</ol></section>'
  );
  let n = 1;
  for (const g of data.groups) {
    const tools = (data.tools || []).filter((t) => t.group === g.id);
    if (!tools.length) continue;
    parts.push(group(g, tools, n));
    n += tools.length;
  }
  const w = data.warnings;
  parts.push(
    '<section class="file-group"><hgroup class="file-group-head"><p class="file-group-label">' + esc(w.label) + '</p>' +
    '<h2 class="file-group-heading">' + esc(w.heading) + '</h2></hgroup>' +
    '<aside class="file-callout file-bar" data-tone="danger"><span class="file-strong">' + esc(w.callout.title) + '</span>' +
    '<span>' + esc(w.callout.text) + '</span></aside>' + bulletList(w.bullets) + '</section>'
  );
  const s = data.sources;
  parts.push(
    '<section class="file-group"><hgroup class="file-group-head"><p class="file-group-label">' + esc(s.label) + '</p>' +
    '<h2 class="file-group-heading">' + esc(s.heading) + '</h2></hgroup>' +
    '<div class="file-text"><p class="file-p">' + esc(s.text) + '</p></div>' + bulletList(s.bullets) + '</section>'
  );
  const cb = data.contactBottom;
  parts.push(
    '<section class="file-group"><hgroup class="file-group-head"><p class="file-group-label">' + esc(cb.label) + '</p>' +
    '<h2 class="file-group-heading">' + esc(cb.heading) + '</h2></hgroup>' +
    '<div class="file-text"><p class="file-p">' + esc(cb.text) + '</p></div>' + contactButton(cb) + '</section>'
  );
  parts.push('<footer class="file-closing">' + esc(data.closing) + '</footer>');
  return '<main dir="rtl" lang="ar" class="file-card" data-width="fluid">' + parts.join('') + '</main>';
}

const INSTALL_CHIP =
  '<div id="pirlo-install" hidden>' +
  '<button id="pirlo-install-btn" type="button">📲 ثبّت التطبيق</button>' +
  '<button id="pirlo-install-x" type="button" aria-label="إخفاء">×</button>' +
  '</div>';

const BOOT_SCRIPT =
  '<script>(function(){' +
  'if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){});});}' +
  'var chip=document.getElementById("pirlo-install");if(!chip)return;' +
  'try{if(localStorage.getItem("pirlo-install-hidden")==="1")return;}catch(e){}' +
  'var deferred=null,btn=document.getElementById("pirlo-install-btn"),x=document.getElementById("pirlo-install-x");' +
  'window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;chip.hidden=false;});' +
  'btn.addEventListener("click",function(){if(!deferred)return;deferred.prompt();deferred.userChoice.then(function(){chip.hidden=true;deferred=null;});});' +
  'x.addEventListener("click",function(){chip.hidden=true;try{localStorage.setItem("pirlo-install-hidden","1");}catch(e){}});' +
  'window.addEventListener("appinstalled",function(){chip.hidden=true;});' +
  'var sh=document.querySelector(".pirlo-share");if(sh){sh.addEventListener("click",function(){' +
  'var u=sh.getAttribute("data-share-url"),t=sh.getAttribute("data-share-text")||"";' +
  'if(navigator.share){navigator.share({title:document.title,text:t,url:u}).catch(function(){});return;}' +
  'try{navigator.clipboard.writeText(t+" "+u);var sp=sh.querySelector("span");if(sp){var o=sp.textContent;sp.textContent="اتنسخ ✔";setTimeout(function(){sp.textContent=o;},1600);}}catch(e){location.href="https://t.me/share/url?url="+encodeURIComponent(u)+"&text="+encodeURIComponent(t);}' +
  '});}' +
  '})();<' + '/script>';

export function renderPage(data) {
  const title = esc(data.site.title);
  const desc = esc(data.site.description);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': SITE_URL + '#website',
        url: SITE_URL,
        name: data.site.name,
        inLanguage: 'ar',
        description: data.site.description,
        publisher: { '@type': 'Organization', name: data.site.name, url: SITE_URL },
      },
      {
        '@type': 'ItemList',
        '@id': SITE_URL + '#tools',
        name: 'بوتات وأدوات الربح من الإنترنت',
        numberOfItems: (data.tools || []).length,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: (data.tools || []).map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: t.name,
          url: (t.links && t.links[0] && t.links[0].url) || SITE_URL,
        })),
      },
    ],
  };
  return (
    '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n' +
    '<meta charset="utf-8">\n' +
    '<meta name="google-site-verification" content="ov5dZix8r9vbjPUwFZB8aeJ7zY2cQ5AVHWQUcjvgkmY" />\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + title + '</title>\n' +
    '<meta name="description" content="' + desc + '">\n' +
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">\n' +
    '<link rel="canonical" href="' + SITE_URL + '">\n' +
    '<meta name="theme-color" content="#07070C">\n' +
    '<meta name="color-scheme" content="dark">\n' +
    '<link rel="icon" href="assets/favicon.png" type="image/png" sizes="180x180">\n' +
    '<link rel="apple-touch-icon" href="assets/favicon.png">\n' +
    '<link rel="apple-touch-icon" href="assets/icons/apple-touch-icon.png">\n' +
    '<link rel="manifest" href="manifest.webmanifest">\n' +
    '<meta name="mobile-web-app-capable" content="yes">\n' +
    '<meta name="apple-mobile-web-app-capable" content="yes">\n' +
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n' +
    '<meta name="apple-mobile-web-app-title" content="Pirlo Store">\n' +
    '<meta property="og:type" content="website">\n' +
    '<meta property="og:site_name" content="Pirlo Store">\n' +
    '<meta property="og:locale" content="ar_EG">\n' +
    '<meta property="og:title" content="' + title + '">\n' +
    '<meta property="og:description" content="' + desc + '">\n' +
    '<meta property="og:url" content="' + SITE_URL + '">\n' +
    '<meta property="og:image" content="' + SITE_URL + 'assets/og.jpg">\n' +
    '<meta property="og:image:width" content="1200">\n' +
    '<meta property="og:image:height" content="630">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n' +
    '<meta name="twitter:title" content="' + title + '">\n' +
    '<meta name="twitter:description" content="' + desc + '">\n' +
    '<meta name="twitter:image" content="' + SITE_URL + 'assets/og.jpg">\n' +
    '<script type="application/ld+json">' + JSON.stringify(ld) + '</script>\n' +
    '<link rel="preload" href="assets/6HBTCF3E.woff2" as="font" type="font/woff2" crossorigin>\n' +
    '<link rel="stylesheet" href="style.css?v=' + CSS_VERSION + '">\n' +
    '</head>\n<body>\n' +
    renderBody(data) +
    INSTALL_CHIP +
    BOOT_SCRIPT +
    '\n</body>\n</html>\n'
  );
}
