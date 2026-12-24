// Langue du site : français par défaut, anglais avec ?lang=en ou le lien EN (choix gardé dans le navigateur).
// La page est écrite en français ; en anglais, chaque texte est remplacé par celui de en.js.
const LANG = (() => {
  const p = new URLSearchParams(location.search).get('lang');
  try {
    if (p === 'en' || p === 'fr') { localStorage.setItem('lang', p); return p; }
    return localStorage.getItem('lang') === 'en' ? 'en' : 'fr';
  } catch (e) { return p === 'en' ? 'en' : 'fr'; } // stockage bloqué
})();
let en = null;
if (LANG === 'en') { try { en = await import('./en.js'); } catch (e) { console.error(e); } } // sinon le site reste en français

const net = s => s.replace(/\s+/g, ' ').trim(); // les espaces insécables comptent comme des espaces
export const EN = !!en, TERMINAL = en?.TERMINAL, LOCALE = EN ? 'en-GB' : 'fr-FR';
export const t = s => en && Object.hasOwn(en.TEXTES, net(s)) ? en.TEXTES[net(s)] : s;

if (EN) {
  const doc = document.documentElement, textes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  doc.lang = 'en';
  while (textes.nextNode()) {
    const x = textes.currentNode, v = x.nodeValue;
    if (v.trim() && x.parentNode.nodeName !== 'SCRIPT') x.nodeValue = v.match(/^\s*/)[0] + t(v.trim()) + v.match(/\s*$/)[0];
  }
  for (const a of ['aria-label', 'alt', 'placeholder']) for (const x of document.querySelectorAll(`[${a}]`)) x.setAttribute(a, t(x.getAttribute(a)));
  document.title = t(document.title);
  document.querySelector('meta[name=description]').content = en.DESCRIPTION;
  document.querySelector('link[rel=canonical]').href += '?lang=en';
  for (const x of document.querySelectorAll('[data-langue]')) {
    x.href = '?lang=fr'; x.lang = x.hreflang = 'fr';
    x.textContent = x.dataset.langue === 'court' ? 'FR' : 'Version française';
    if (x.dataset.langue === 'court') x.setAttribute('aria-label', 'FR, version française');
  }
}
document.documentElement.classList.remove('traduction');
