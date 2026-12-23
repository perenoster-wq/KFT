/* Bible Comparée — application (PC Windows et Android) */
(function () {
  'use strict';
  const META = window.BC_META;
  const VERSIONS = META.versions, BOOKS = META.books, IDMAP = META.idmap, GROUPS = META.groups, STATS = META.stats;
  const NV = VERSIONS.length;
  const SIGN = 'Powered by Frère Amour de Marie, fdp';
  const ANDROID = window.BCAndroid || null;      // pont natif fourni par l'appli Android
  const store_ = {};

  // ---------------------------------------------------------------- utilitaires
  function scrollToEl(target, gap) { if (!target) return; requestAnimationFrame(() => { const tb = document.querySelector('.topbar'); const y = target.getBoundingClientRect().top + scrollY - ((tb && tb.offsetHeight) || 0) - (gap == null ? 12 : gap); scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); }); }
  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'style') e.style.cssText = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return e;
  }
  // ---- icônes vectorielles (traits fins, couleur du thème)
  const ICON = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    recherche: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    read: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5C7 18 10 18.5 12 20c2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5V20"/>',
    exegese: '<rect x="3" y="4" width="8" height="16" rx="1.5"/><rect x="13" y="4" width="8" height="16" rx="1.5"/><path d="M5.5 8.5h3M5.5 12h3M5.5 15.5h3M15.5 8.5h3M15.5 12h3M15.5 15.5h3"/>',
    critique: '<path d="M14 3H6.5A2.5 2.5 0 0 0 4 5.5v13A2.5 2.5 0 0 0 6.5 21H11"/><path d="M14 3l5 5v2"/><path d="M8 8h5M8 12h3.5"/><circle cx="16.5" cy="16.5" r="3.5"/><path d="M19 19l2.5 2.5"/>',
    structure: '<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="7" y="10" width="14" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/>',
    synopse: '<rect x="3" y="4" width="4.5" height="16" rx="1"/><rect x="9.75" y="4" width="4.5" height="16" rx="1"/><rect x="16.5" y="4" width="4.5" height="16" rx="1"/>',
    citations: '<path d="M4 18h5v-6H6.5c0-2.6 1-4.2 3-5.2"/><path d="M14 18h5v-6h-2.5c0-2.6 1-4.2 3-5.2"/>',
    atlas: '<path d="M9 4L3 6.2v13.8l6-2.2 6 2.2 6-2.2V4l-6 2.2z"/><path d="M9 4v13.8M15 6.2V20"/>',
    chrono: '<path d="M6 3h12M6 21h12"/><path d="M7.5 3c0 5 9 5 9 9s-9 4-9 9"/><path d="M16.5 3c0 5-9 5-9 9s9 4 9 9"/>',
    labo: '<path d="M9 3h6"/><path d="M10 3v6.2L4.6 18.4A1.8 1.8 0 0 0 6.1 21h11.8a1.8 1.8 0 0 0 1.5-2.6L14 9.2V3"/><path d="M7.2 15h9.6"/><circle cx="11" cy="18" r=".6"/><circle cx="13.5" cy="17" r=".6"/>',
    fiche: '<path d="M14 3H6.5A2.5 2.5 0 0 0 4 5.5v13A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V9z"/><path d="M14 3v6h6"/><path d="M7.5 12.5l1.6 5 2.4-3.6 2.4 3.6 1.6-5"/>',
    histoire: '<path d="M3 9l9-5 9 5"/><path d="M4 9h16"/><path d="M6.5 9v8.5M10.2 9v8.5M13.8 9v8.5M17.5 9v8.5"/><path d="M4 17.5h16M3 20.5h18"/>',
    methodes: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.5 1.5L8 4.5"/><path d="M3.5 12l1.5 1.5L8 10.5"/><path d="M3.5 18l1.5 1.5L8 16.5"/>',
    genres: '<path d="M3.5 12.5V4h8.5l9 9-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.6"/>',
    glossaire: '<path d="M5 19V6a3 3 0 0 1 3-3h11v14H8a3 3 0 0 0-3 3 2 2 0 0 0 2 2h12"/><path d="M9.5 12.5l2-5.5 2 5.5M10.2 10.8h2.6"/>',
    commentaires: '<path d="M4 4h3.5v16H4zM9.5 4H13v16H9.5z"/><path d="M15 4.8l3.2-.9 3.4 15.4-3.2.9z"/>',
    favoris: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>',
    memo: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    plan: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M7.5 14l1.5 1.5 3-3"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.7.3-1.2 1-1.2 1.7v.5"/><path d="M12 16.8h.01"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/>',
    reglages: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    sources: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6h.01"/>',
    guide: '<path d="M12 3v18M9 21h6"/><path d="M5 5.5h11l2.8 2.5L16 10.5H5z"/><path d="M19 13H8l-2.8 2.5L8 18h11z"/>',
    tour: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.2 3.5-5.2 3.5z"/>',
    contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    proj: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8"/>',
    listen: '<path d="M4 9.5h4l5-4v13l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>'
  };
  ICON.parcours = '<circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="19" r="2.2"/><path d="M8.2 5H15a3.5 3.5 0 0 1 0 7H9a3.5 3.5 0 0 0 0 7h6.8"/>';
  ICON.dossier = ICON.labo; ICON.glossaire2 = '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 11.5h5"/>';
  ICON.crlit = '<path d="M4 4h10l6 6v10H4z"/><path d="M14 4v6h6"/><path d="M7 13h4M7 16.5h7"/><path d="M15.5 13.5l2 2-2 2"/>';
  ICON.fautes = '<path d="M4 20l3.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10z"/><path d="M13 7.5l3 3"/><path d="M15.5 15.5l5 5M20.5 15.5l-5 5"/>';
  ICON.criteres = '<path d="M12 3v18M7 21h10"/><path d="M5 7h14"/><path d="M5 7l-2.5 6a3 3 0 0 0 5 0z"/><path d="M19 7l-2.5 6a3 3 0 0 0 5 0z"/>';
  const ICOL = { home: ['#5B8DEF', '#3A63C9'], recherche: ['#4FB3E8', '#2C7FC4'], plan: ['#43B37C', '#24865A'], parcours: ['#F2A93B', '#D9771F'], critique: ['#E8615A', '#B83A44'], crlit: ['#9B6BD3', '#6C44B0'], exegese: ['#3FA9C9', '#227A9E'],
    structure: ['#E07BB0', '#B44C86'], synopse: ['#5AA8E0', '#3471B8'], citations: ['#7C8CF0', '#5160C9'], atlas: ['#3FB39A', '#1F8370'], chrono: ['#D9A441', '#B07A1E'], read: ['#58B368', '#2F8A43'], genres: ['#EE8A5C', '#C85E35'], fiche: ['#5D7FE0', '#3B56B8'],
    labo: ['#38B2AC', '#1E8580'], glossaire2: ['#C9A55E', '#9C7A35'], histoire: ['#A47A55', '#7A5536'], methodes: ['#6CB3A0', '#3F8673'], glossaire: ['#8C9EB5', '#5E7089'], commentaires: ['#B08A5E', '#856238'], fautes: ['#E36A6A', '#B5404F'], criteres: ['#4F9EDC', '#2E6DB0'],
    favoris: ['#F2C14E', '#D39A1E'], memo: ['#F0A04B', '#CF7424'], quiz: ['#A374E0', '#7448BD'], guide: ['#4FA3D9', '#2C73AE'], tour: ['#4FC08D', '#2A8F62'], zoom: ['#7D8FA8', '#56677E'], reglages: ['#8592A8', '#5D6A80'], sources: ['#5B9BD5', '#3A70AA'], contact: ['#E57FA0', '#BD5679'], proj: ['#6A7FDB', '#4657B2'], listen: ['#45B5C4', '#278796'], crtrad: ['#58B368', '#2F8A43'], crred: ['#5D7FE0', '#3B56B8'], crhist: ['#D9A441', '#B07A1E'], crnarr: ['#E07BB0', '#B44C86'], crrhet: ['#EE8A5C', '#C85E35'], techniques: ['#8C9EB5', '#5E7089'], intertexte: ['#4FA3D9', '#2C73AE'], cours: ['#5B8DEF', '#3A63C9'], docs: ['#C9A55E', '#9C7A35'], maj: ['#43B37C', '#24865A'], peres: ['#8C9EB5', '#5E7089'], themes: ['#D9A441', '#B07A1E'] };
  const EMO = { home: '🏠', recherche: '🔍', read: '📖', exegese: '📑', critique: '🔬', structure: '🧩', synopse: '🗂️', citations: '📜', atlas: '🗺️', chrono: '⏳', labo: '🧪', dossier: '🧪', fiche: '📝',
    histoire: '🏛️', methodes: '🧭', genres: '🏷️', glossaire: '🔤', commentaires: '📚', favoris: '⭐', memo: '🧠', plan: '📅', quiz: '❓', zoom: '🔎', reglages: '⚙️', sources: 'ℹ️', guide: '📘', tour: '🎬',
    contact: '✉️', proj: '📽️', listen: '🔊', parcours: '🛤️', glossaire2: '📕', crlit: '🧱', crtrad: '🌿', crred: '✍️', crhist: '🏺', crnarr: '🎭', crrhet: '🗣️', fautes: '✒️', criteres: '⚖️', techniques: '🛠️', intertexte: '🔗', lexique: '🔠', champ: '🕸️', grammaire: '📐', contexte: '🔭', figures: '🎨', typologie: '🔁', actualisation: '💡', cours: '🎓', docs: '⛪', maj: '🔄', peres: '🕊️', themes: '🗝️' };
  function icoC(name, size) { const c = ICOL[name] || ['#C9A55E', '#9C7A35']; const w = el('span', { class: 'icoc', style: 'background:linear-gradient(135deg,' + c[0] + '38,' + c[1] + '22);border-color:' + c[0] + '66' }); w.append(ico(name, size || 21)); return w; }
  function ico(name, size) {
    const sp = document.createElement('span');
    if (EMO[name]) { sp.className = 'ico emo'; sp.style.fontSize = Math.round((size || 20) * 0.95) + 'px'; sp.textContent = EMO[name]; sp.setAttribute('aria-hidden', 'true'); return sp; }
    sp.className = 'ico';
    sp.innerHTML = '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[name] || ICON.sources) + '</svg>';
    return sp;
  }
  const norm = s => (s || '').normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
  const isRtl = s => { for (const ch of s || '') { const c = ch.charCodeAt(0); if (c >= 0x0590 && c <= 0x05FF) return true; if (/\p{L}/u.test(ch)) return false; } return false; };
  const version = id => VERSIONS.find(v => v.id === id);
  const book = id => BOOKS.find(b => b.id === id);
  const group = id => GROUPS.find(g => g.id === id);
  const stat = (vid, bid) => (STATS[vid] || {})[bid] || null;
  const enc = encodeURIComponent;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add('hidden'), 2800);
  }
  function copy(text) {
    if (ANDROID && ANDROID.copy) { ANDROID.copy(text); return; }
    try { navigator.clipboard.writeText(text).catch(fallback); } catch (e) { fallback(); }
    function fallback() { const ta = el('textarea'); ta.value = text; document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { } ta.remove(); }
  }
  function share(text, title) {
    if (ANDROID && ANDROID.share) { ANDROID.share(text, title || 'Bible Comparée'); return; }
    copy(text); toast('Texte copié : collez-le dans votre document (Ctrl+V).');
  }
  function openUrl(url) {
    if (ANDROID && ANDROID.openUrl) ANDROID.openUrl(url); else window.open(url, '_blank');
  }
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem('bc_' + k) || ''; localStorage.setItem('bc_' + k, v); }
    catch (e) { if (v === undefined) return store_[k] || ''; store_[k] = v; }
    return '';
  }
  const availOf = bid => VERSIONS.filter(v => stat(v.id, bid)).length;

  // ---------------------------------------------------------------- chargement des textes (par livre)
  const texts = {};     // "vid/bid" -> {n: [ {n,text,orig} ]}
  const pending = {};
  window.BC_LOAD = function (vid, bid, chapitres) {
    const chapters = {};
    for (const c in chapitres) {
      const vs = [], obj = chapitres[c];
      for (const n in obj) {
        const val = obj[n];
        let text, orig = null;
        if (typeof val === 'string') text = val;
        else { text = val.fr != null ? String(val.fr) : String(val.gr || ''); if (val.gr != null && val.fr != null) orig = String(val.gr); }
        const lab = /^\d+$/.test(n) ? null : n;
        vs.push({ n: parseInt(n, 10), lab, text, orig });
      }
      const before = bid === 'est' && (c === '1' || c === '5');   // Esther grec : additions A et D avant 1,1 et 5,1
      const rk = x => x.lab ? (before && x.n === 1 ? -1 : 1) : 0;
      vs.sort((a, b) => a.n - b.n || rk(a) - rk(b) || (a.lab || '').localeCompare(b.lab || ''));
      chapters[parseInt(c, 10)] = vs;
    }
    texts[vid + '/' + bid] = chapters;
  };
  function ensureBook(vid, bid) {
    const k = vid + '/' + bid;
    if (texts[k]) return Promise.resolve(texts[k]);
    if (!stat(vid, bid)) return Promise.resolve(null);
    if (pending[k]) return pending[k];
    pending[k] = new Promise(resolve => {
      const s = el('script', { src: 'data/v/' + vid + '/' + bid + '.js' });
      s.onload = () => { s.remove(); resolve(texts[k] || null); };
      s.onerror = () => { s.remove(); delete pending[k]; resolve(null); };
      document.head.append(s);
    });
    return pending[k];
  }
  function ensureLabo() {
    if (window.BC_LABO) return Promise.resolve(window.BC_LABO);
    if (ensureLabo.p) return ensureLabo.p;
    return (ensureLabo.p = new Promise((res, rej) => { const s = el('script', { src: 'data/labo.js' }); s.onload = () => res(window.BC_LABO); s.onerror = rej; document.head.append(s); }));
  }

  // ---------------------------------------------------------------- liens de commentaires
  const shortName = b => b.name.replace(/^(Le |La |Les |L')/, '').replace(/^Livre (de |d')/, '');
  function commentLinks(b, ch, v) {
    v = v || 1;
    const q = (shortName(b) + ' ' + ch).trim();
    const L = [];
    const sec = (title, items) => L.push({ title, items: items.filter(Boolean) });
    sec('Commentaires du passage (en ligne)', [
      b.en && { t: 'BibleHub — commentaires classiques', d: 'Keil-Delitzsch, Ellicott, Pulpit, Cambridge, Barnes… (anglais), verset ' + ch + ',' + v, u: 'https://biblehub.com/commentaries/' + b.en + '/' + ch + '-' + v + '.htm' },
      b.ew && { t: 'Enduring Word — D. Guzik', d: 'Commentaire suivi du chapitre ' + ch + ' (anglais, protestant évangélique)', u: 'https://enduringword.com/bible-commentary/' + b.ew + '-' + ch + '/' },
      b.sef && { t: 'Sefaria — tradition juive', d: 'Texte hébreu et commentaires juifs (Rachi, etc.), en anglais et hébreu', u: 'https://www.sefaria.org/' + b.sef + '.' + ch + '.' + v },
      b.group === 'evang' && { t: 'Catena Aurea (saint Thomas d\'Aquin)', d: 'Les Pères de l\'Église sur les évangiles — recherche', u: 'https://www.google.com/search?q=' + enc('Catena Aurea ' + q) },
      { t: 'Pères de l\'Église sur ce passage', d: 'Recherche de commentaires patristiques', u: 'https://www.google.com/search?q=' + enc('Pères de l\'Église commentaire ' + q) },
    ]);
    sec('Textes', [
      { t: 'AELF — traduction liturgique officielle', d: 'Lire ' + b.abbr + ' ' + ch + ' sur aelf.org', u: 'https://www.aelf.org/bible/' + b.aelf + '/' + ch },
    ]);
    sec('Recherche scientifique (français)', [
      { t: 'Google Scholar', d: 'Articles et études sur ' + q, u: 'https://scholar.google.com/scholar?q=' + enc('exégèse ' + q) },
      { t: 'Persée', d: 'Revues scientifiques francophones', u: 'https://www.persee.fr/search?ta=article&q=' + enc(q) },
      { t: 'Cairn et OpenEdition', d: 'Revues de théologie et de sciences religieuses', u: 'https://www.google.com/search?q=' + enc(q + ' exégèse site:cairn.info OR site:openedition.org') },
      { t: 'Commentaires anciens numérisés (Archive.org)', d: 'Calmet, Fillion, Crampon… (domaine public)', u: 'https://archive.org/search?query=' + enc('commentaire ' + shortName(b)) },
      { t: 'Gallica (BnF)', d: 'Commentaires et études anciens', u: 'https://www.google.com/search?q=' + enc('commentaire ' + q + ' site:gallica.bnf.fr') },
    ]);
    return L;
  }
  function linksPanel(b, ch, v, title) {
    const box = el('div', { class: 'card gold links' }, el('div', { class: 'label', style: 'margin-top:0', text: title || ('COMMENTAIRES — ' + b.abbr + ' ' + ch + (v ? ',' + v : '')) }));
    for (const s of commentLinks(b, ch, v)) {
      box.append(el('div', { class: 'link-sec', text: s.title }));
      for (const it of s.items) box.append(el('a', { class: 'link', href: it.u, onclick: e => { e.preventDefault(); openUrl(it.u); } },
        el('span', { class: 'lt', text: it.t + ' ↗' }), el('span', { class: 'ld', text: it.d })));
    }
    box.append(el('div', { class: 'muted', style: 'margin-top:8px', text: 'Les liens s\'ouvrent dans votre navigateur (connexion internet nécessaire). Vérifiez toujours l\'auteur et la confession de chaque commentaire.' }));
    return box;
  }

  // ---------------------------------------------------------------- écran de démarrage
  function splash() {
    if (/[?&]skip=1/.test(location.search)) {
      document.getElementById('splash').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      route(); setTimeout(() => tour(), 500); return;
    }
    const stop = window.startBibleIntro(document.getElementById('intro'));
    const fill = document.getElementById('gaugeFill'), label = document.getElementById('gaugeLabel'), btn = document.getElementById('enterBtn');
    const t0 = performance.now(); let labo = false;
    ensureLabo().then(() => labo = true, () => labo = true);
    const steps = ['Ouverture du Livre…', 'Hébreu, Septante, Nouveau Testament grec…', 'Vulgate et traductions françaises…', 'Préparation du Labo d\'exégèse…'];
    function upd() {
      const p = Math.min(1, (performance.now() - t0) / 3600) * (labo ? 1 : 0.95);
      fill.style.width = Math.round(p * 100) + '%';
      if (p < 1) label.textContent = steps[Math.min(steps.length - 1, Math.floor(p * steps.length))];
      if (p >= 1) { label.textContent = 'Vous êtes prêt'; btn.disabled = false; btn.focus(); return; }
      requestAnimationFrame(upd);
    }
    requestAnimationFrame(upd);
    function enter() {
      if (btn.disabled) return;
      stop();
      document.getElementById('splash').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      route(); setTimeout(() => tour(), 500);
    }
    btn.addEventListener('click', enter);
    document.getElementById('intro').addEventListener('click', enter);
    document.addEventListener('keydown', e => { if (e.key === 'Enter' && !document.getElementById('splash').classList.contains('hidden')) enter(); });
  }

  // ---------------------------------------------------------------- navigation
  const view = () => document.getElementById('view');
  function setTop(title, sub, back) {
    document.getElementById('topTitle').textContent = title;
    document.getElementById('topSub').textContent = sub;
    document.getElementById('backBtn').classList.toggle('hidden', !back);
    document.title = title === 'Bible Comparée' ? 'Bible Comparée' : title + ' — Bible Comparée';
  }
  function go(h) { location.hash = h; }
  let readKeys = null;
  function route() {
    const parts = (location.hash || '#/').slice(2).split('/').map(decodeURIComponent);
    const v = view(); v.innerHTML = ''; window.scrollTo(0, 0);
    const p = parts[0] || '';
    v.classList.toggle('wide', p === 'synopse' || p === 'exegese');
    document.body.classList.toggle('no-fab', p === 'read' || p === 'projection' || p === 'contact');
    { const hp = document.getElementById('helpPop'); if (hp) hp.remove(); }
    readKeys = null; swipeNav = null;
    if (p === 'group') pageGroup(parts[1]);
    else if (p === 'book') pageBook(parts[1]);
    else if (p === 'chapters') pageChapters(parts[1], parts[2]);
    else if (p === 'read') pageRead(parts[1], parts[2], isNaN(parseInt(parts[3], 10)) ? 1 : parseInt(parts[3], 10), parseInt(parts[4], 10) || 0);
    else if (p === 'recherche') pageSearch();
    else if (p === 'favoris') pageFavoris();
    else if (p === 'plan') pagePlan();
    else if (p === 'reglages') pageSettings();
    else if (p === 'analyse') pageAnalyse(parts[1], parts[2], parts[3], parts[4]);
    else if (p === 'occurrences') pageOccurrences(parts[1], parts[2]);
    else if (p === 'critique') pageCritique(parts[1], parts[2], parts[3]);
    else if (p === 'atlas') pageAtlas(parts[1], parts[2]);
    else if (p === 'chrono') pageChrono(parts[1]);
    else if (p === 'quiz') pageQuiz();
    else if (p === 'sources') pageSources();
    else if (p === 'exegese') pageExegese(parts[1], parts[2], parts[3]);
    else if (p === 'labo') pageLabo(parts[1]);
    else if (LABP[p]) labPage(p);
    else if (p === 'guide') pageGuide();
    else if (p === 'synopse') pageSynopse(parts[1], parts[2]);
    else if (p === 'citations') pageCitations();
    else if (p === 'fiche') pageFiche(parts[1], parts[2], parts[3]);
    else if (p === 'parcours') pageParcours(parts[1], parts[2], parts[3]);
    else if (p === 'intro') pageIntro(parts[1]);
    else if (p === 'm') pageMethode(parts[1], parts[2], parts[3], parts[4]);
    else if (p === 'fautes') pageFautes();
    else if (p === 'etudier') pageEtudier(parts[1]);
    else if (p === 'p') pageHub(parts[1], parts[2], parts[3]);
    else if (p === 'pas') pagePas(parts[1], parts[2], parts[3], parts[4]);
    else if (p === 'cours') pageCours(parts[1]);
    else if (p === 'peres') pagePeres(parts[1], parts[2], parts[3]);
    else if (p === 'eglise') pageEglise(parts[1], parts[2], parts[3]);
    else if (p === 'themes') pageThemes();
    else if (p === 'theme') pageTheme(parts[1], parts[2]);
    else if (p === 'pers') pagePers(parts[1], parts[2]);
    else if (p === 'dossier') pageDossier(parts[1], parts[2]);
    else if (p === 'maj') pageMaj();
    else if (p === 'techniques') pageTechniques();
    else if (p === 't') pageTech(parts[1], parts[2], parts[3], parts[4]);
    else if (p === 'criteres') pageCriteres();
    else if (p === 'memo') pageMemo();
    else if (p === 'contact') pageContact();
    else if (p === 'histoire') pageHistoire(parts[1]);
    else if (p === 'projection') pageProjection(parts[1], parts[2], parts[3], parts[4]);
    else if (p === 'structure') pageStructure(parts[1], parts[2], parts[3], parts[4]);
    else if (p === 'citation') pageCitation(parts[1]);
    else pageHome();
  }
  window.addEventListener('hashchange', route);
  document.body.append(Object.assign(document.createElement('button'), { className: 'reader-x', textContent: '✕', title: 'Quitter le mode lecture', onclick: () => document.body.classList.remove('reader') }));
  document.getElementById('backBtn').addEventListener('click', () => history.back());
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && (location.hash || '#/') !== '#/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) history.back();
  });
  document.addEventListener('keydown', e => { if (readKeys) readKeys(e); });
  // bouton retour d'Android : renvoie false quand il faut quitter l'appli
  window.bcBack = function () {
    if (!document.getElementById('splash').classList.contains('hidden')) return false;
    if ((location.hash || '#/') === '#/' || location.hash === '') return false;
    history.back(); return true;
  };

  // ---------------------------------------------------------------- accueil
  let homeQuery = '';
  // ---- passage en cours (saisi dans la recherche de l'accueil) : utilisé par le menu et les outils
  const CURP = {
    get() { try { const r = JSON.parse(store('curp') || 'null'); return r && book(r.b) ? r : null; } catch (e) { return null; } },
    set(r) { store('curp', JSON.stringify(r)); }, clear() { store('curp', ''); }
  };
  const curpFromRef = pr => ({ b: pr.b.id, c: pr.c, vr: pr.v ? pr.v + (pr.v2 ? '-' + pr.v2 : '') : '', label: pr.b.abbr + ' ' + pr.c + (pr.v ? ',' + pr.v + (pr.v2 ? '-' + pr.v2 : '') : '') });
  function curpRoute(kind, r) {
    r = r || CURP.get(); if (!r) return null;
    const vid = stat(store('readver'), r.b) ? store('readver') : (stat('jerusalem', r.b) ? 'jerusalem' : (VERSIONS.find(x => stat(x.id, r.b)) || {}).id);
    const v1 = r.vr ? parseInt(r.vr, 10) : '';
    return { read: '#/read/' + r.b + '/' + vid + '/' + r.c + (v1 ? '/' + v1 : ''), exegese: '#/exegese/' + r.b + '/' + r.c + '/' + r.vr, critique: '#/critique/' + r.b + '/' + r.c + '/' + r.vr,
      structure: '#/structure/' + r.b + '/' + r.c + '/' + r.vr, fiche: '#/fiche/' + r.b + '/' + r.c + '/' + r.vr, parcours: '#/parcours/' + r.b + '/' + r.c + '/' + r.vr, atlas: '#/atlas/' + r.b + '/' + r.c, labo: '#/labo', synopse: '#/synopse' }[kind];
  }
  function goCurp(kind, r) {
    r = r || CURP.get();
    if (r && kind === 'labo' && !store('note_passage').trim()) store('note_passage', book(r.b).abbr + ' ' + r.c + (r.vr ? ',' + r.vr : ''));
    if (r && kind === 'synopse') {
      return ensureSyn().then(T => {
        const [a1, a2] = r.vr ? r.vr.split('-').map(Number) : [0, 0];
        const L = synFor(T, r.b, r.c).filter(([p]) => !r.vr || p.refs.some(([bb, rr]) => bb === r.b && parseRef(rr).some(([c1, v1, c2, v2]) => { const s = c1 < r.c ? 0 : v1, e = c2 > r.c ? 999 : v2; return (a2 || a1) >= s && a1 <= e; })));
        if (L.length) go('#/synopse/' + L[0][1] + '/' + L[0][2]); else { synState.q = book(r.b).abbr + ' ' + r.c; go('#/synopse'); }
      });
    }
    go(curpRoute(kind, r) || '#/' + kind);
  }
  async function passagePreview(pr, box) {
    const r = curpFromRef(pr); CURP.set(r);
    const vid = stat(store('readver'), r.b) ? store('readver') : (stat('jerusalem', r.b) ? 'jerusalem' : VERSIONS.find(x => stat(x.id, r.b)).id);
    const card = el('div', { class: 'card gold passage-card' });
    box.append(card);
    card.append(el('div', { class: 'row', style: 'align-items:baseline;gap:8px;flex-wrap:wrap' }, el('div', { class: 'tt grow', text: pr.b.name + ' ' + r.c + (r.vr ? ',' + r.vr : '') }), el('span', { class: 'muted', style: 'font-size:12px', text: version(vid).name })));
    const txt = el('div', { class: 'passage-txt' }, el('div', { class: 'muted', text: 'Chargement du texte…' }));
    card.append(txt);
    card.append(el('div', { class: 'passage-acts' }, el('button', { class: 'btn primary', onclick: () => go(pRoute(r)) }, ico('parcours', 16), ' Étudier ce passage'), el('button', { class: 'btn', onclick: () => goCurp('read', r) }, ico('read', 16), ' Lire'), el('button', { class: 'btn', onclick: () => go('#/peres/' + r.b + '/' + r.c + '/' + (r.vr || '')) }, ico('peres', 16), ' Les Pères'), el('button', { class: 'btn', onclick: () => go('#/eglise/' + r.b + '/' + r.c + '/' + (r.vr || '')) }, ico('docs', 16), ' Documents, homélies')));
    try {
      await ensureBook(vid, r.b);
      let P = passageVerses(vid, r.b, r.c + (r.vr ? ',' + r.vr : '')) || [];
      const more = !r.vr && P.length > 8; if (more) P = P.slice(0, 8);
      txt.innerHTML = '';
      if (!P.length) { txt.append(el('div', { class: 'muted', text: 'Passage introuvable dans cette version.' })); return; }
      P.slice(0, 40).forEach(({ c, x }) => txt.append(el('div', { class: 'pv' }, el('sup', { text: (P[0].c !== c || r.vr.includes(',') ? c + ',' : '') + (x.lab || x.n) + ' ' }), x.text)));
      if (more || P.length > 40) txt.append(el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => goCurp('read', r) }, 'Lire la suite du chapitre ›'));
      ensureSyn().then(T => { const L = synFor(T, r.b, r.c).slice(0, 4); if (L.length) card.insertBefore(el('div', { class: 'muted', style: 'font-size:13px;margin-top:8px' }, 'Parallèles : ', L.map(([p, i, j], k) => el('a', { href: '#/synopse/' + i + '/' + j, style: 'color:var(--gold);margin-right:10px', text: p.titre }))), card.querySelector('.passage-acts')); }).catch(() => {});
    } catch (e) { txt.innerHTML = ''; txt.append(el('div', { class: 'muted', text: 'Texte indisponible.' })); }
  }
  // ---- bulle d'aide fixe (guide, visite guidée, écrire à l'auteur)
  const MAIL = 'perenoster@gmail.com';
  function helpBubble() {
    if (document.getElementById('helpFab')) return;
    const fab = el('button', { id: 'helpFab', class: 'help-fab', title: 'Aide et contact' }, '?');
    fab.addEventListener('click', e => {
      e.stopPropagation();
      const old = document.getElementById('helpPop'); if (old) return old.remove();
      const mail = () => { const sub = 'Bible Comparée 1.0 — remarque'; const body = '\n\n\n---\nBible Comparée 1.0 · ' + (ANDROID ? 'Android' : 'Windows') + ' · page : ' + location.hash; openUrl('mailto:' + MAIL + '?subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(body)); };
      const pop = el('div', { id: 'helpPop', class: 'help-pop' }, el('div', { class: 'tt', style: 'font-size:16px', text: 'Aide' }),
        el('button', { class: 'side-item', onclick: () => { pop.remove(); go('#/guide'); } }, el('span', { class: 'side-ic' }, icoC('guide')), 'Guide d\'utilisation'),
        el('button', { class: 'side-item', onclick: () => { pop.remove(); tour(true); } }, el('span', { class: 'side-ic' }, icoC('tour')), 'Visite guidée'),
        el('button', { class: 'side-item', onclick: () => { pop.remove(); go('#/contact'); } }, el('span', { class: 'side-ic' }, icoC('contact')), 'Écrire à l\'auteur'),
        el('div', { class: 'muted', style: 'font-size:12px;padding:4px 12px 2px' }, 'Une question, une erreur, une idée ? ', el('br'), MAIL));
      document.body.append(pop);
    });
    document.addEventListener('click', e => { const p = document.getElementById('helpPop'); if (p && !p.contains(e.target)) p.remove(); });
    document.getElementById('app').append(fab);
  }
  // ================================================================ CONTACT : message envoyé depuis l'application
  const W3F_KEY = '46aac276-342b-40ab-ab48-701560e5e72e';   // clé d'accès Web3Forms liée à perenoster@gmail.com
  const outbox = () => { try { return JSON.parse(store('outbox') || '[]'); } catch (e) { return []; } };
  async function sendMsg(m) {
    if (!W3F_KEY) throw new Error('nokey');
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: W3F_KEY, subject: '[Bible Comparée] ' + m.obj + (m.name ? ' — ' + m.name : ''), from_name: 'Bible Comparée (application)', name: m.name || 'Utilisateur', email: m.email, replyto: m.email,
        message: m.msg + '\n\n---\nEnvoyé depuis Bible Comparée 1.0 · ' + m.dev + ' · ' + new Date(m.t).toLocaleString('fr-FR'), botcheck: '' }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.success === false) throw new Error('refus ' + r.status + (j.message ? ' : ' + j.message : ''));
    return true;
  }
  async function flushOutbox() {
    let L = outbox(); if (!L.length || !W3F_KEY || (navigator.onLine === false)) return;
    const keep = [];
    for (const m of L) { try { await sendMsg(m); } catch (e) { keep.push(m); } }
    store('outbox', JSON.stringify(keep));
    if (keep.length < L.length) toast((L.length - keep.length) + ' message(s) en attente envoyé(s) à l\'auteur.');
  }
  addEventListener('online', () => flushOutbox());
  setTimeout(flushOutbox, 4000);
  function pageContact() {
    setTop('Écrire à l\'auteur', 'Une question, une erreur, une idée ?', true);
    const v = view();
    const name = el('input', { class: 'field', placeholder: 'Votre nom (facultatif)', value: store('ct_name') });
    const email = el('input', { class: 'field', type: 'email', placeholder: 'Votre adresse e-mail (pour recevoir la réponse)', value: store('ct_email') });
    const obj = el('select', { class: 'field' }, ['Remarque', 'Erreur dans un texte biblique', 'Problème dans l\'application', 'Suggestion d\'amélioration', 'Question', 'Autre'].map(o => el('option', { value: o, text: o })));
    const msg = el('textarea', { class: 'field', rows: 8, placeholder: 'Votre message… (si vous signalez une erreur, précisez la version et la référence, par ex. « Crampon, Ne 6,9 »)' });
    msg.value = store('ct_draft'); msg.addEventListener('input', () => store('ct_draft', msg.value));
    const hp = el('input', { type: 'text', tabindex: '-1', autocomplete: 'off', style: 'position:absolute;left:-9999px;opacity:0', 'aria-hidden': 'true' });
    const status = el('div', { class: 'p', style: 'margin-top:10px;font-size:14px' });
    const btn = el('button', { class: 'btn primary', style: 'width:100%;height:48px;margin-top:12px;font-size:16px' }, '✉ Envoyer le message');
    btn.addEventListener('click', async () => {
      const m = { name: name.value.trim(), email: email.value.trim(), obj: obj.value, msg: msg.value.trim(), dev: (ANDROID ? 'Android' : 'Windows'), t: Date.now() };
      if (hp.value) return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.email)) { status.textContent = 'Indiquez une adresse e-mail valide pour que l\'auteur puisse vous répondre.'; email.focus(); return; }
      if (m.msg.length < 5) { status.textContent = 'Écrivez votre message.'; msg.focus(); return; }
      store('ct_name', m.name); store('ct_email', m.email);
      btn.disabled = true; btn.textContent = 'Envoi en cours…'; status.textContent = '';
      try {
        await sendMsg(m);
        store('ct_draft', ''); msg.value = '';
        status.innerHTML = ''; status.append(el('div', { class: 'card gold', style: 'margin:0' }, el('b', { text: '✓ Message envoyé.' }), el('div', { text: 'Merci ! L\'auteur vous répondra à l\'adresse ' + m.email + '.' })));
      } catch (e) {
        const L = outbox(); L.push(m); store('outbox', JSON.stringify(L)); store('ct_draft', ''); msg.value = '';
        status.innerHTML = ''; status.append(el('div', { class: 'card', style: 'margin:0' }, el('b', { text: '✓ Message enregistré dans l\'application.' }),
          el('div', { text: navigator.onLine === false ? 'Pas de connexion Internet pour le moment : il partira automatiquement dès que l\'appareil sera connecté.' : 'L\'envoi n\'a pas abouti pour l\'instant : l\'application réessaiera automatiquement.' }), el('div', { class: 'muted', style: 'font-size:11px;margin-top:4px', text: 'Détail technique : ' + (e && e.message || e) })));
      }
      btn.disabled = false; btn.textContent = '✉ Envoyer le message';
    });
    const pend = outbox().length;
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'Votre message est envoyé directement à l\'auteur de Bible Comparée, sans quitter l\'application. Une connexion Internet est nécessaire au moment de l\'envoi ; sans connexion, le message est gardé et part automatiquement plus tard.' })),
      el('div', { class: 'card', style: 'position:relative' }, el('div', { class: 'ct-grid' }, name, email), el('div', { style: 'margin-top:8px' }, obj), el('div', { style: 'margin-top:8px' }, msg), hp, btn, status,
        pend ? el('div', { class: 'muted', style: 'margin-top:8px;font-size:13px', text: pend + ' message(s) en attente d\'envoi.' }) : null,
        el('div', { class: 'muted', style: 'margin-top:10px;font-size:12px' }, 'Votre adresse sert uniquement à vous répondre. ', el('a', { href: '#', style: 'color:var(--gold)', onclick: e => { e.preventDefault(); openUrl('mailto:' + MAIL + '?subject=' + encodeURIComponent('Bible Comparée 1.0 — ' + obj.value) + '&body=' + encodeURIComponent(msg.value)); } }, 'Ou utiliser ma messagerie habituelle'))));
  }
  function pageHome() {
    setTop('Bible Comparée', '73 livres · ' + NV + ' versions', false);
    const input = el('input', { placeholder: 'Livre, référence (Jn 3,16) ou mot…', value: homeQuery });
    const results = el('div');
    const groupsBox = el('div');
    view().append(
      el('div', { class: 'search' }, ico('recherche', 18), input),
      results,
      el('div', { class: 'home-acts3' },
        [['#/etudier', 'parcours', 'Étudier un passage'], ['#/themes', 'themes', 'Chercher par thème'], ['#/cours', 'cours', 'Le cours d\'exégèse']].map(([h, k, t]) => el('button', { class: 'act3', onclick: () => go(h) }, ico(k, 24), el('span', { text: t })))),
      resumeCard() || '',
      groupsBox,
      el('div', { class: 'signature footer-sign', text: SIGN }));
    for (const t of ['AT', 'NT']) {
      groupsBox.append(el('div', { class: 'section-h', text: t === 'AT' ? 'ANCIEN TESTAMENT' : 'NOUVEAU TESTAMENT' }));
      groupsBox.append(el('div', { class: 'groups' }, GROUPS.filter(g => g.testament === t).map(g => el('div', { class: 'group-card', onclick: () => go(g.books.length === 1 ? '#/book/' + g.books[0] : '#/group/' + g.id) },
        el('div', { class: 'gname', text: g.name }),
        el('div', { class: 'gsub', text: g.sub }),
        el('div', { class: 'gcount', text: g.books.length + (g.books.length > 1 ? ' livres' : ' livre') + '  ›' })))));
    }
    function fill() {
      results.innerHTML = '';
      const q = norm(homeQuery.trim());
      groupsBox.classList.toggle('hidden', !!q);
      if (!q) return;
      const pr = parseBibleRef(homeQuery);
      if (pr) passagePreview(pr, results);
      const bs = BOOKS.filter(b => norm(b.name).includes(q) || norm(b.abbr).replace(/ /g, '') === q.replace(/ /g, ''));
      if (!pr && q.length > 2) loadPers().then(D => { const m = persMatch(D, homeQuery); if (m && norm(homeQuery.trim()) === q && !results.querySelector('.pers-card')) { const c = persCard(D, m); c.classList.add('pers-card'); results.prepend(c); } });
      if (!pr && q.length > 2) loadThemes().then(T => { const M = themeMatches(T, homeQuery); if (M.length && norm(homeQuery.trim()) === q && !results.querySelector('.th-card')) results.prepend(el('div', { class: 'card th-card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'THÈMES BIBLIQUES' }), el('div', { class: 'chips' }, M.map(([ci, ti, fr, n]) => el('button', { class: 'chip', onclick: () => go('#/theme/' + ci + '/' + ti) }, fr, el('span', { class: 'chip-n', text: ' ' + n })))))); });
      if (!bs.length) { if (!pr) results.append(el('div', { class: 'card', style: 'text-align:center' }, el('button', { class: 'btn sm', onclick: () => { SRCH.q = homeQuery; SRCH.res = null; go('#/recherche'); } }, '⌕ Chercher « ' + homeQuery + ' » dans le texte biblique'))); return; }
      results.append(el('div', { class: 'books', style: 'margin-top:14px' }, bs.map(bookRow)));
      if (!pr && q.length > 2) results.append(el('button', { class: 'btn', style: 'margin-top:10px;width:100%', onclick: () => { SRCH.q = homeQuery; SRCH.res = null; go('#/recherche'); } }, ico('recherche', 16), ' Chercher le mot « ' + homeQuery.trim() + ' » dans toute la Bible'));
    }
    input.addEventListener('input', () => { homeQuery = input.value; fill(); });
    fill();
    if (!ANDROID) input.focus();
  }
  function entry(ic, t, s, h) {
    return el('div', { class: 'entry', onclick: () => go(h) }, el('div', { class: 'ic', text: ic }),
      el('div', { class: 'grow' }, el('div', { class: 't', text: t }), el('div', { class: 's', text: s })), el('span', { style: 'color:var(--gold);font-size:26px', text: '›' }));
  }
  function bookRow(b) {
    return el('div', { class: 'book-row', onclick: () => go('#/book/' + b.id) },
      el('div', { class: 'badge', text: b.abbr }),
      el('div', { class: 'grow' }, el('div', { class: 'book-name', text: b.name }), el('div', { class: 'book-sub', text: availOf(b.id) + '/' + NV + ' versions' })),
      el('span', { style: 'color:var(--gold);font-size:22px', text: '›' }));
  }
  function pageGroup(gid) {
    const g = group(gid); if (!g) return go('#/');
    setTop(g.name, (g.testament === 'AT' ? 'Ancien Testament' : 'Nouveau Testament') + ' · ' + g.books.length + ' livres', true);
    view().append(el('div', { class: 'muted', style: 'font-size:14px;margin:4px 0 12px', text: g.sub }),
      el('div', { class: 'books' }, g.books.map(id => bookRow(book(id)))));
  }

  // ---------------------------------------------------------------- livre
  function pageBook(bid) {
    const b = book(bid); if (!b) return go('#/');
    const g = group(b.group);
    setTop(b.name, g.name + ' · ' + b.abbr, true);
    const v = view();
    const cards = VERSIONS.filter(ver => stat(ver.id, bid));
    const introBox = el('div');
    v.append(el('div', { class: 'fam-h', text: 'QUE VOULEZ-VOUS FAIRE ?' }), el('div', { class: 'hub-grid' },
      el('button', { class: 'hub-item', onclick: () => { const vv = cards[0]; if (vv) go('#/chapters/' + bid + '/' + (stat('jerusalem', bid) ? 'jerusalem' : vv.id)); } }, icoC('read', 22), el('span', { class: 'grow' }, el('b', { text: 'Lire le livre' }), el('span', { text: 'Choisir un chapitre' }))),
      el('button', { class: 'hub-item', onclick: () => go('#/etudier/' + bid) }, icoC('parcours', 22), el('span', { class: 'grow' }, el('b', { text: 'Étudier un passage' }), el('span', { text: 'Exégèse pas à pas d\'une péricope' }))),
      el('button', { class: 'hub-item', onclick: () => go('#/intro/' + bid) }, icoC('glossaire2', 22), el('span', { class: 'grow' }, el('b', { text: 'Introduction au livre' }), el('span', { text: 'Auteur, date, plan, genres, sources, débats' }))),
      el('button', { class: 'hub-item', onclick: () => go('#/dossier/' + bid) }, icoC('docs', 22), el('span', { class: 'grow' }, el('b', { text: 'Documents pour chaque étape' }), el('span', { text: 'Ce qu\'il faut savoir, le cours, les commentaires, les articles' })))),
      el('div', { class: 'fam-h', text: 'EN BREF' }), bookInfoCard(bid), introBox);
    introBox.append(el('div', { class: 'card gold' }, el('div', { class: 'row', style: 'align-items:center;gap:10px;flex-wrap:wrap' }, el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Introduction exégétique complète' }), el('div', { class: 'rs', text: 'Plan, genres et formes, sources, date, histoire du texte, débats, thèmes, méthodes, réception' })), el('button', { class: 'btn primary sm', onclick: () => go('#/intro/' + bid) }, ico('histoire', 16), ' Ouvrir'))));
    ensureLabo().then(L => {
      const it = L.intros[bid]; if (!it) return;
      introBox.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Introduction au livre' }), el('div', { class: 'rs', text: 'Contexte, plan, thèmes et commentaires de référence' })), body => {
        body.append(el('div', { class: 'label', text: 'CONTEXTE' }), el('div', { class: 'p', text: it.contexte }),
          el('div', { class: 'label', text: 'PLAN' }), el('div', { class: 'p', text: it.plan }),
          el('div', { class: 'label', text: 'THÈMES PRINCIPAUX' }), el('div', { class: 'p', text: it.themes }));
        if (it.refs.length) body.append(el('div', { class: 'label', text: 'COMMENTAIRES DE RÉFÉRENCE' }), bullets(it.refs));
        body.append(el('div', { class: 'muted', style: 'margin-top:8px', text: 'Fiche de synthèse rédigée pour l\'application d\'après les positions communes des introductions bibliques récentes. À compléter par les introductions de la BJ et de la TOB.' }));
      }));
    });
    loadTobIntro().then(I => {
      const it = I && I[bid]; if (!it || !it.length) return;
      introBox.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Introduction de la TOB' }), el('div', { class: 'rs', text: 'Traduction œcuménique de la Bible, notes essentielles' })), body => {
        it.forEach(p => body.append(p[0] === '#' ? el('div', { class: 'label', text: p.slice(1).toUpperCase() }) : el('div', { class: 'p', style: 'margin:6px 0', text: p })));
        body.append(el('div', { class: 'muted', style: 'margin-top:8px', text: 'Source : TOB, notes essentielles — Bibli\'O / Éditions du Cerf.' }));
      }));
    });
    v.append(el('div', { class: 'muted', style: 'font-size:14px;margin:14px 0 12px', text: cards.length + ' version(s) disponible(s) sur ' + NV + '. Choisissez une version pour lire le texte.' }));
    v.append(el('div', { class: 'vcards' }, cards.map(ver => {
      const st = stat(ver.id, bid), vc = st.reduce((a, x) => a + x[1], 0);
      return el('div', { class: 'vcard', onclick: () => go('#/chapters/' + bid + '/' + ver.id) },
        el('div', null, el('span', { class: 'dot', style: 'background:' + ver.color }), el('span', { class: 'vname', text: ver.name })),
        el('div', { class: 'vtag', text: ver.tagline }),
        el('div', { class: 'vstat', text: st.length + ' chapitres · ' + vc + ' versets' }),
        el('div', { class: 'vref', text: 'Réf. : ' + ver.source }));
    })));
    const missing = VERSIONS.filter(ver => !stat(ver.id, bid));
    if (missing.length) v.append(el('div', { class: 'muted', style: 'margin-top:12px', text: 'Non disponible pour ce livre : ' + missing.map(x => x.name).join(', ') + '.' }));
  }

  // ---------------------------------------------------------------- chapitres
  function pageChapters(bid, vid) {
    const b = book(bid), ver = version(vid), st = stat(vid, bid);
    if (!b || !ver) return go('#/');
    setTop(b.name, ver.name, true);
    const v = view();
    if (!st) { v.append(el('div', { class: 'card', text: 'Version indisponible pour ce livre.' })); return; }
    const vc = st.reduce((a, x) => a + x[1], 0);
    v.append(el('div', { class: 'muted', style: 'font-size:13px', text: ver.name + ' · ' + st.length + ' chapitres · ' + vc + ' versets · ' + ver.source }));
    const miss = missingChapters(vid, bid);
    const all = st.map(x => [x[0], x[1], false]).concat(miss.map(n => [n, 0, true])).sort((a, b) => a[0] - b[0]);
    if (miss.length) v.append(el('div', { class: 'gap-note' }, el('b', { text: 'Lacune signalée : ' }), 'chapitre(s) ' + miss.join(', ') + ' absent(s) du fichier source de cette version (voir le détail en ouvrant le chapitre).'));
    v.append(el('div', { class: 'chap-grid' }, all.map(([n, c, m]) => el('div', { class: 'chap' + (m ? ' missing' : ''), onclick: () => go('#/read/' + bid + '/' + vid + '/' + n) },
      el('div', { class: 'badge', text: +n === 0 ? 'P' : n }), el('div', null, el('div', { class: 'serif', style: 'font-weight:bold', text: chapLabel(n) }), el('div', { class: 'muted', text: m ? 'absent du fichier' : c + ' versets' }))))));
  }

  // ---------------------------------------------------------------- lecture
  const chapLabel = n => +n === 0 ? 'Prologue' : 'Chapitre ' + n;
  function k0Hint() { const n = +(store('hint') || 0); if (n >= 6) return false; store('hint', n + 1); return true; }
  function verseBox(vs, alt) {
    const box = el('div', { class: 'verse' + (alt ? ' alt' : '') }, el('div', { class: 'vnum', text: vs.lab || vs.n }));
    if (vs.orig) {
      box.append(el('div', { class: 'orig' + (isRtl(vs.orig) ? ' rtl' : ''), text: vs.orig }));
      box.append(el('div', { class: 'fr', text: vs.text }));
    } else box.append(el('div', { class: (isRtl(vs.text) ? 'orig rtl' : 'verse-text'), text: vs.text }));
    return box;
  }
  function pageRead(bid, vid, ch, focus) {
    const b = book(bid), ver = version(vid), st = stat(vid, bid);
    if (!b || !ver || !st) return go('#/');
    store('readver', vid);
    const nums = st.map(x => x[0]).concat(missingChapters(vid, bid)).sort((a, c) => a - c);
    const i = nums.indexOf(ch);
    setTop(b.name + ' · ' + chapLabel(ch), ver.name, true);
    const v = view();
    v.append(el('div', { class: 'muted', text: 'Chargement…' }));
    const here = location.hash;
    ensureBook(vid, bid).then(chapters => {
      if (location.hash !== here) return;
      v.innerHTML = '';
      const verses = chapters && chapters[ch];
      if (!verses) {
        const gs = gapsFor(vid, bid, ch);
        v.append(gs.length ? el('div', null, gs.map(gapBox)) : el('div', { class: 'card', text: 'Chapitre introuvable.' }));
        const others = VERSIONS.filter(x => x.id !== vid && (stat(x.id, bid) || []).some(y => y[0] === ch));
        if (others.length) v.append(el('div', { class: 'card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'LIRE CE CHAPITRE DANS UNE AUTRE VERSION' }),
          el('div', { class: 'row', style: 'flex-wrap:wrap' }, others.map(x => el('button', { class: 'btn', onclick: () => go('#/read/' + bid + '/' + x.id + '/' + ch) }, x.name)))));
        v.append(el('div', { class: 'chap-nav' }, el('button', { class: 'btn', disabled: i <= 0, onclick: () => go('#/read/' + bid + '/' + vid + '/' + nums[i - 1]) }, '‹ Précédent'),
          el('button', { class: 'btn', disabled: i >= nums.length - 1, onclick: () => go('#/read/' + bid + '/' + vid + '/' + nums[i + 1]) }, 'Suivant ›')));
        return;
      }
      setTop(b.name + ' · ' + chapLabel(ch), ver.name + ' · ' + verses.length + ' versets', true);
      pushHist(bid, vid, ch);
      swipeNav = d => { const j = i + d; if (j >= 0 && j < nums.length) go('#/read/' + bid + '/' + vid + '/' + nums[j]); };
      const vsw = el('select', { class: 'field', style: 'width:auto;max-width:100%', title: 'Changer de version', onchange: e => go('#/read/' + bid + '/' + e.target.value + '/' + ch) },
        VERSIONS.filter(x => stat(x.id, bid)).map(x => el('option', { value: x.id, selected: x.id === vid, text: x.name })));
      const ttsBtn = el('button', { class: 'btn sm', onclick: () => { if (speaking) { stopSpeak(); ttsBtn.textContent = '🔊 Écouter'; return; } const fr = verses.map(x => x.text).filter(t => !isRtl(t)).join(' '); if (vid === 'hebreu' || vid === 'septante' || vid === 'grec' || vid === 'vulgate') toast('Lecture de la traduction française.'); if (speak(fr)) ttsBtn.textContent = '⏹ Arrêter'; } }, '🔊 Écouter');
      v.append(el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-bottom:8px' }, vsw, ttsBtn,
        el('button', { class: 'btn sm', onclick: () => { document.body.classList.toggle('reader'); toast(document.body.classList.contains('reader') ? 'Mode lecture : touchez « ✕ » en haut pour revenir.' : 'Mode normal'); } }, ico('read', 16), ' Mode lecture'),
        el('button', { class: 'btn sm', onclick: () => go('#/atlas/' + bid + '/' + ch) }, ico('atlas', 16), ' Carte'), el('button', { class: 'btn sm', onclick: () => go('#/fiche/' + bid + '/' + ch) }, ico('fiche', 16), ' Fiche d\'exégèse'), el('button', { class: 'btn sm', onclick: () => go('#/structure/' + bid + '/' + ch) }, ico('structure', 16), ' Structure'), el('button', { class: 'btn sm', onclick: () => go('#/projection/' + bid + '/' + vid + '/' + ch) }, ico('proj', 16), ' Projeter'),
        el('button', { class: 'btn sm', onclick: () => go('#/critique/' + bid + '/' + ch + '/') }, ico('critique', 16), ' Critique textuelle')));
      const linksBox = el('div', { class: 'hidden' });
      const parBox = el('div', { class: 'hidden' });
      const fillPar = () => { if (parBox.dataset.done) return; parBox.dataset.done = 1; parBox.append(el('div', { class: 'muted', text: 'Chargement…' }));
        ensureSyn().then(T => { parBox.innerHTML = ''; const L = synFor(T, bid, ch);
          parBox.append(el('div', { class: 'card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'TEXTES PARALLÈLES — ' + b.abbr + ' ' + ch }),
            L.length ? L.map(([p, i, j]) => el('a', { class: 'syn-row', href: '#/synopse/' + i + '/' + j }, el('span', { class: 'syn-t' }, p.titre, ' ', p.trad ? tradBadge(p.trad, true) : null), p.refs.some(r => r[2]) ? echoBadge(true) : null, el('span', { class: 'syn-r', text: p.refs.map(([bb, r, l]) => (l ? '≈ ' : '') + book(bb).abbr + ' ' + r).join(' · ') })))
              : el('div', { class: 'muted', text: 'Aucun texte parallèle répertorié dans la synopse pour ce chapitre.' }))); }); };
      const nav = () => el('div', { class: 'chap-nav' },
        el('button', { class: 'btn', disabled: i <= 0, onclick: () => go('#/read/' + bid + '/' + vid + '/' + nums[i - 1]) }, '‹ Précédent'),
        el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;justify-content:center' },
          el('button', { class: 'btn', onclick: () => go('#/exegese/' + bid + '/' + ch + '/') }, '✦ Comparer'),
          el('button', { class: 'btn', onclick: () => { linksBox.classList.toggle('hidden'); if (!linksBox.classList.contains('hidden')) linksBox.scrollIntoView({ behavior: 'smooth' }); } }, 'Commentaires'),
          el('button', { class: 'btn', onclick: () => { parBox.classList.toggle('hidden'); if (!parBox.classList.contains('hidden')) { fillPar(); parBox.scrollIntoView({ behavior: 'smooth' }); } } }, '☰ Parallèles'),
          el('button', { class: 'btn', onclick: () => { const t = verses.map(x => x.n + ' ' + (x.orig ? x.orig + '\n   ' : '') + x.text).join('\n'); share(b.name + ' ' + ch + ' (' + ver.name + ')\n' + t, b.abbr + ' ' + ch); } }, ANDROID ? 'Partager' : 'Copier')),
        el('button', { class: 'btn', disabled: i >= nums.length - 1, onclick: () => go('#/read/' + bid + '/' + vid + '/' + nums[i + 1]) }, 'Suivant ›'));
      v.append(el('div', { class: 'src-note', text: 'Source : ' + ver.source + ' — ' + ver.license }));
      v.append(nav());
      linksBox.append(linksPanel(b, ch, 1, 'COMMENTAIRES ET RESSOURCES — ' + b.abbr + ' ' + ch));
      v.append(linksBox);
      v.append(parBox);
      gapsFor(vid, bid, ch).filter(g => !g.crit || !g.vs.split(/[,;]/).every(p => verses.some(y => vsIn(p, y.n)))).forEach(g => v.append(gapBox(g)));
      const M = marks(), actHost = el('div');
      const hasN = NOTEV.includes(vid);
      let noteData = null;
      if (hasN) {
        const show = store('shownotes') !== '0';
        const tg = el('label', { class: 'muted', style: 'display:flex;gap:6px;align-items:center;margin:0 0 8px;font-size:13px' }, el('input', { type: 'checkbox', checked: show, onchange: e => { store('shownotes', e.target.checked ? '1' : '0'); route(); } }), 'Afficher les notes de la ' + (vid === 'tob' ? 'TOB (notes essentielles)' : 'traduction liturgique'));
        v.append(tg);
        if (show) loadNotes(vid, bid).then(d => { noteData = d && d[ch]; if (!noteData) return; verses.forEach(x => { const ns = noteData[x.lab || String(x.n)]; const box = document.getElementById('v' + (x.lab || x.n)); if (ns && box) box.append(el('div', { class: 'tnote' }, ns.map(t => el('div', { text: t })))); }); });
      }
      let selBox = null;
      verses.forEach((x, k) => {
        const box = verseBox(x, k % 2 === 0); box.id = 'v' + (x.lab || x.n);
        applyMark(box, M[mkey(bid, ch, x.n)]);
        box.addEventListener('click', e => {
          if (e.target.closest('textarea,button,.vbar')) return;
          if (window.getSelection && String(window.getSelection()).length > 0) return;
          if (selBox) selBox.classList.remove('sel');
          if (selBox === box) { selBox = null; actHost.innerHTML = ''; return; }
          selBox = box; box.classList.add('sel'); box.after(actHost); verseActions(bid, vid, ch, x, box, actHost);
        });
        v.append(box);
      });
      if (ch > 0) ensureSyn().then(T => {
        const inCh = r => parseRef(r).filter(([c1, , c2]) => ch >= c1 && ch <= c2).map(([c1, v1]) => c1 === ch ? v1 : 1)[0];
        T.forEach((t, ti) => t.pericopes.forEach((p, pj) => {
          if (!p.refs.some(r => r[2])) return;
          p.refs.forEach(r => {
            if (r[0] !== bid) return; const v1 = inCh(r[1]); if (v1 === undefined) return;
            const anchor = document.getElementById('v' + v1) || v.querySelector('.verse'); if (!anchor || anchor.parentNode !== v) return;
            let msg;
            if (r[2]) { const main = p.refs.filter(x => !x[2]).map(([bb, rr]) => refTxt(bb, rr)).join(' ; '); msg = (echoKind(r) === 'fl' ? 'Finale longue de Marc : bref résumé de « ' : 'Texte apparenté à « ') + p.titre + ' » — récit principal : ' + main; }
            else { const ec = p.refs.filter(x => x[2]); msg = '« ' + p.titre + ' » : on en retrouve un écho en ' + ec.map(x => refTxt(x[0], x[1]) + (echoKind(x) === 'fl' ? ' (finale longue de Marc)' : '')).join(' ; '); }
            anchor.before(el('a', { class: 'echo-flag', href: '#/synopse/' + ti + '/' + pj, title: 'Voir dans la synopse' }, echoBadge(true), el('span', { text: ' ' + msg + ' ›' })));
          });
        }));
      }).catch(() => {});
      if (ch > 0) citFlags(v, bid, ch);
      if (focus) setTimeout(() => { const t = document.getElementById('v' + focus); if (t) { t.scrollIntoView({ block: 'center' }); t.classList.add('flash'); } }, 60);
      if (k0Hint()) v.insertBefore(el('div', { class: 'muted', style: 'margin:0 0 8px', text: 'Astuce : touchez un verset pour le surligner, le mettre en favori, l\'annoter, le comparer ou l\'analyser mot à mot.' }), v.querySelector('.verse'));
      v.append(el('div', { class: 'detail', text: ver.detail }));
      v.append(nav());
      readKeys = e => {
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
        if (e.key === 'ArrowRight' && i < nums.length - 1) go('#/read/' + bid + '/' + vid + '/' + nums[i + 1]);
        if (e.key === 'ArrowLeft' && i > 0) go('#/read/' + bid + '/' + vid + '/' + nums[i - 1]);
      };
    });
  }

  // ---------------------------------------------------------------- sources
  function pageSources() {
    setTop('Sources des versions', 'Références et provenance des textes', true);
    view().append(el('div', { class: 'muted', style: 'font-size:13px;margin-bottom:6px', text: 'Les versions sont classées dans l\'ordre chronologique des textes : hébreu, grec de l\'Ancien Testament (Septante, IIIe-Ier s. av. J.-C.), grec du Nouveau Testament (Ier s.), latin de la Vulgate (IVe-Ve s.), puis traductions françaises modernes.' }),
      el('div', null, VERSIONS.map(ver => el('div', { class: 'card' },
        el('div', null, el('span', { class: 'dot', style: 'background:' + ver.color }), el('span', { class: 'vname', text: ver.name })),
        el('div', { class: 'vtag', text: ver.tagline }),
        el('div', { class: 'label', style: 'margin-left:24px', text: 'RÉFÉRENCE' }),
        el('div', { style: 'margin-left:24px;font-size:14px', text: ver.source }),
        el('div', { class: 'p', style: 'margin:8px 0 0 24px;font-size:13px', text: ver.detail }),
        el('div', { class: 'muted', style: 'margin:6px 0 0 24px', text: 'Licence : ' + ver.license })))));
    view().append(el('div', { class: 'card' }, el('div', { class: 'tt', text: 'Données complémentaires' }), el('ul', { class: 'bul' }, [
      'Apparat critique du NT : SBL Greek New Testament, apparat de M. W. Holmes (2010), CC BY 4.0.',
      'Ketiv/qeré et morphologie hébraïque : Open Scriptures Hebrew Bible (texte de Leningrad, WLC), CC BY 4.0.',
      'Morphologie grecque du NT : MorphGNT (SBLGNT), CC BY-SA. Lexiques : Strong (1890), domaine public.',
      'Lieux bibliques : OpenBible.info, Bible Geocoding Data, CC BY 4.0. Fond de carte : Natural Earth, domaine public.',
      'Présentations des livres, synopse, chronologie, glossaire et fiches du Labo : rédigés pour l\'application d\'après les introductions bibliques de référence.'].map(t => el('li', { text: t })))));
    const gl = (window.BC_GAPS || []).filter(g => !g.crit);
    view().append(el('div', { class: 'card gold' }, el('div', { class: 'tt', text: 'Contrôle de qualité des textes' }),
      el('div', { class: 'p', style: 'margin:6px 0', text: 'Chaque version a été vérifiée verset par verset et comparée aux autres. Corrections apportées aux fichiers sources : BJ 1 S 28, Ps 103, Dn 13,21-64, Dn 14 et prologue du Siracide complétés d\'après Biblindex (Sources Chrétiennes / CNRS), car absents du fichier numérique ; BJ Gn 15,20-21, Ex 30,37-38 et 2 Ch 10,18-19 (versets fusionnés, séparés) ; BJ Gn 30,33 (coquille) ; BJ Col 2,8 (mal numéroté) ; BJ : 43 mots collés corrigés (surtout dans la Genèse, ex. « unegrande » → « une grande ») ; Liturgique Dn 4,30-34 (mal numérotés 40-44) ; Liturgique Est 9,6-7 (fusionnés) ; Liturgique Psaumes : numérotation des chapitres alignée sur l\'hébreu (les Psaumes 9-10, 19 et 114-115, absents de l\'ancien fichier, sont maintenant complets) ; TOB : nouvelle édition complète avec ses notes, les parties grecques de Daniel (3,24-90 ; 13 ; 14), la Lettre de Jérémie (Ba 6), les additions grecques d\'Esther et le prologue du Siracide ; TOB 1 M 5,1-3 reconstitués (absorbés dans un intertitre par la conversion numérique).' }),
      el('div', { class: 'label', text: 'LACUNES DES FICHIERS SOURCES (signalées dans la lecture)' }),
      el('ul', { class: 'bul' }, gl.map(g => el('li', { text: (version(g.v) || { short: g.v }).short + ' — ' + book(g.b).abbr + ' ' + (g.c || '') + (g.vs && !/tout|prologue/.test(g.vs) ? ',' + g.vs : '') + ' : ' + g.m }))),
      el('div', { class: 'p', style: 'margin:6px 0', text: 'Les versets absents du Nouveau Testament critique (Mt 17,21 ; 18,11 ; Mc 9,44.46 ; Jn 5,4 ; Ac 8,37…) ne sont pas des erreurs : ils manquent dans les meilleurs manuscrits et sont omis ou mis en note par la BJ, la TOB et le grec SBLGNT. Les différences de numérotation (Siracide, Tobie, Psaumes grecs, Malachie, Joël…) suivent les choix propres à chaque édition.' })));
  }

  // ---------------------------------------------------------------- mode exégèse
  function psalmToGreek(c, v) {
    if (c <= 8 || c >= 148) return [c, v];
    if (c === 9) return [9, v];
    if (c === 10) return [9, v + 21];
    if (c <= 113) return [c - 1, v];
    if (c === 114) return [113, v];
    if (c === 115) return [113, v + 8];
    if (c === 116) return v <= 9 ? [114, v] : [115, v - 9];
    if (c <= 146) return [c - 1, v];
    return v <= 11 ? [146, v] : [147, v - 11];
  }
  const greekNum = vid => vid === 'septante' || vid === 'vulgate';
  function parseVerses(s) {
    s = (s || '').trim(); if (!s) return null;
    const set = new Set();
    for (const part of s.split(/[,;\s]+/)) {
      if (!part) continue;
      const r = part.split(/[-–—]/);
      let x = parseInt(r[0], 10), y = r[1] ? parseInt(r[1], 10) : x;
      if (isNaN(x)) continue; if (isNaN(y)) y = x; if (y < x) [x, y] = [y, x];
      for (let i = x; i <= y && set.size < 300; i++) if (i > 0) set.add(i);
    }
    return [...set].sort((a, b) => a - b);
  }
  const exState = { book: 'jn', ch: '1', vs: '1-3', checked: null, layout: 'stack' };
  function pageExegese(pb, pc, pv) {
    if (pb && book(pb)) { exState.book = pb; exState.ch = pc || '1'; exState.vs = pv || ''; }
    setTop('Exégèse comparée', 'Un passage, toutes les versions côte à côte', true);
    if (!exState.checked) exState.checked = VERSIONS.map(v => v.id);
    const sel = el('select', { class: 'field' }, GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => { const b = book(id); return el('option', { value: b.id, selected: b.id === exState.book, text: b.name }); }))));
    const ch = el('input', { class: 'field', value: exState.ch, type: 'number', min: 1, inputmode: 'numeric' });
    const vs = el('input', { class: 'field', value: exState.vs, placeholder: 'ex. 1-5 ou 1,3,7-9' });
    const checks = el('div', { class: 'checks' }, VERSIONS.map(ver => el('label', null,
      el('input', { type: 'checkbox', value: ver.id, checked: exState.checked.includes(ver.id), style: 'accent-color:' + ver.color }), ver.name)));
    const layoutSel = el('select', { class: 'field', style: 'width:auto' },
      el('option', { value: 'stack', selected: exState.layout === 'stack', text: 'Versions empilées' }),
      el('option', { value: 'grid', selected: exState.layout === 'grid', text: 'Versions en colonnes (tableau)' }));
    const status = el('div', { class: 'muted', style: 'margin:8px 0' });
    const results = el('div');
    const linksBox = el('div');
    let lastShare = '';
    view().append(
      el('div', { class: 'card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'PASSAGE' }),
        el('div', { class: 'form-grid' },
          el('div', null, el('div', { class: 'muted', text: 'Livre' }), sel),
          el('div', null, el('div', { class: 'muted', text: 'Chapitre' }), ch),
          el('div', null, el('div', { class: 'muted', text: 'Versets' }), vs)),
        el('div', { class: 'muted', style: 'margin-top:8px', text: 'Laissez « Versets » vide pour comparer tout le chapitre. Les Psaumes se saisissent selon la numérotation hébraïque (Bibles modernes) ; la Septante et la Vulgate sont alignées automatiquement. Le Nouveau Testament grec ne concerne que le NT ; l\'hébreu et la Septante, que l\'AT.' })),
      el('div', { class: 'card' },
        el('div', { class: 'row' }, el('div', { class: 'label grow', style: 'margin-top:0', text: 'VERSIONS' }),
          el('button', { class: 'btn', style: 'padding:5px 12px', onclick: () => { const bs = checks.querySelectorAll('input'); const any = [...bs].some(b => !b.checked); bs.forEach(b => b.checked = any); } }, 'Tout cocher')),
        checks),
      el('div', { class: 'row', style: 'margin-top:12px;flex-wrap:wrap' },
        el('button', { class: 'btn primary grow', style: 'height:48px;font-size:16px;min-width:180px', onclick: compare }, 'Comparer'),
        layoutSel,
        el('button', { class: 'btn', style: 'height:48px', onclick: () => { if (!lastShare) return toast('Lancez d\'abord une comparaison.'); share(lastShare, 'Comparaison'); } }, ANDROID ? 'Partager' : 'Copier le résultat')),
      status, results, linksBox);
    const formCards = [...status.parentNode.children].filter(e => e.classList && e.classList.contains('card')).slice(0, 2);
    const sumTxt = el('b', { class: 'grow' });
    const summary = el('div', { class: 'card row ex-sum', hidden: true, style: 'align-items:center;gap:10px;flex-wrap:wrap' }, el('span', { text: '📖' }), sumTxt,
      el('button', { class: 'btn sm', onclick: () => { formCards.forEach(c => c.hidden = false); summary.hidden = true; formCards[0].scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, '✎ Modifier le passage ou les versions'));
    formCards[0] && formCards[0].before(summary);
    const toResults = () => { const tb = document.querySelector('.topbar'); const y = status.getBoundingClientRect().top + scrollY - ((tb && tb.offsetHeight) || 0) - 70; scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); };
    [ch, vs].forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') compare(); }));
    layoutSel.addEventListener('change', () => { exState.layout = layoutSel.value; compare(); });

    async function compare() {
      exState.book = sel.value; exState.ch = ch.value; exState.vs = vs.value;
      exState.checked = [...checks.querySelectorAll('input')].filter(i => i.checked).map(i => i.value);
      const b = book(sel.value), c = parseInt(ch.value, 10);
      if (!c) return toast('Indiquez un numéro de chapitre.');
      if (!exState.checked.length) return toast('Cochez au moins une version.');
      const vers = VERSIONS.filter(x => exState.checked.includes(x.id) && stat(x.id, b.id));
      status.textContent = 'Chargement des versions…';
      await Promise.all(vers.map(x => ensureBook(x.id, b.id)));
      let wanted = parseVerses(vs.value);
      const find = (ver, cc, vv) => {
        const d = texts[ver.id + '/' + b.id]; if (!d) return { x: null };
        let C = cc, V = vv, note = null;
        if (b.id === 'ps' && greekNum(ver.id)) { [C, V] = psalmToGreek(cc, vv); if (C !== cc || V !== vv) note = 'Ps ' + C + ',' + V + ' (num. grecque/latine)'; }
        const chap = d[C]; if (!chap) return { x: null, note };
        return { x: chap.find(y => y.n === V) || null, note };
      };
      if (!wanted) {
        const set = new Set();
        for (const ver of vers) { if (b.id === 'ps' && greekNum(ver.id)) continue; const d = texts[ver.id + '/' + b.id]; if (d && d[c]) d[c].forEach(y => set.add(y.n)); }
        if (!set.size) for (const ver of vers) { const d = texts[ver.id + '/' + b.id]; if (d && d[c]) d[c].forEach(y => set.add(y.n)); }
        wanted = [...set].sort((a, x) => a - x);
      }
      results.innerHTML = ''; linksBox.innerHTML = '';
      const rows = [];
      for (const n of wanted) {
        const cells = vers.map(ver => {
          const { x, note } = find(ver, c, n);
          let orig = null, fr = null;
          if (x) { if (x.orig) { orig = x.orig; fr = x.text; } else if (isRtl(x.text) || ver.id === 'vulgate') orig = x.text; else fr = x.text; }
          return { ver, orig, fr, note, n };
        });
        if (cells.some(k => k.orig || k.fr)) rows.push({ n, cells });
      }
      if (!rows.length) { status.textContent = 'Aucun verset trouvé pour ' + b.name + ' ' + c + '. Vérifiez le chapitre.'; lastShare = ''; return; }
      const absent = VERSIONS.filter(x => exState.checked.includes(x.id) && !stat(x.id, b.id));
      status.textContent = rows.length + ' verset(s) · ' + vers.length + ' version(s)' + (absent.length ? ' · non disponible pour ce livre : ' + absent.map(x => x.short).join(', ') : '');
      const gseen = new Set();
      vers.forEach(ver => gapsFor(ver.id, b.id, c).forEach(g => { if (gseen.has(g.m) || !rows.some(r => vsIn(g.vs, r.n))) return; gseen.add(g.m); results.append(gapBox(g)); }));
      const anaBtn = n => hasMorph(b.id, NTB.has(b.id) ? 'grec' : 'hebreu') && vers.some(x => x.id === 'hebreu' || x.id === 'grec') ? el('button', { class: 'btn sm', style: 'margin-left:8px;padding:2px 8px;font-size:12px', title: 'Analyse mot à mot', onclick: () => go('#/analyse/' + b.id + '/' + c + '/' + n) }, '🔍') : null;
      const sb = [];
      for (const r of rows) {
        sb.push('— ' + b.name + ' ' + c + ',' + r.n + ' —');
        for (const k of r.cells) {
          sb.push('[' + k.ver.name + ']' + (k.note ? ' (' + k.note + ')' : ''));
          if (!k.orig && !k.fr) sb.push('(absent de cette version)');
          if (k.orig) sb.push(k.orig); if (k.fr) sb.push(k.fr);
        }
        sb.push('');
      }
      const cellBody = k => {
        const body = el('div', { class: 'body' });
        if (k.note) body.append(el('div', { class: 'note', text: k.note }));
        if (!k.orig && !k.fr) { const g = gapFor(k.ver.id, b.id, c, k.n); body.append(el('div', { class: 'none', text: g ? (g.crit ? '— omis (critique textuelle, voir note)' : '— lacune du fichier source (voir note)') : '— absent de cette version' })); }
        if (k.orig) body.append(el('div', { class: 'orig' + (isRtl(k.orig) ? ' rtl' : ''), text: k.orig }));
        if (k.fr) body.append(el('div', { class: k.orig ? 'fr' : 'verse-text', style: k.orig ? '' : 'font-size:16px', text: k.fr }));
        return body;
      };
      if (exState.layout === 'grid') {
        // tableau : une colonne par version, une ligne par verset
        const table = el('table', { class: 'ptable', style: 'min-width:' + (60 + vers.length * 250) + 'px' },
          el('thead', null, el('tr', null, el('th', { class: 'vcol', text: 'v.' }),
            vers.map(ver => el('th', { style: 'border-top:4px solid ' + ver.color }, el('span', { style: 'color:' + ver.color, text: ver.name }))))),
          el('tbody', null, rows.map(r => el('tr', null, el('td', { class: 'vcol' }, c + ',' + r.n, anaBtn(r.n) ? el('div', null, anaBtn(r.n)) : null), r.cells.map(k => el('td', null, cellBody(k)))))));
        results.append(el('div', { class: 'ref-h', text: b.name + ' ' + c + (rows.length > 1 ? ',' + rows[0].n + '-' + rows[rows.length - 1].n : ',' + rows[0].n) }),
          el('div', { class: 'pscroll' }, table),
          el('div', { class: 'muted', style: 'margin-top:6px', text: vers.length > 2 ? 'Faites défiler horizontalement pour voir toutes les versions.' : '' }));
      } else {
        for (const r of rows) {
          results.append(el('div', { class: 'ref-h' }, b.name + ' ' + c + ',' + r.n, anaBtn(r.n)));
          const wrap = el('div', { class: 'compare-cols' });
          for (const k of r.cells) {
            const body = cellBody(k);
            body.prepend(el('div', { class: 'vn', style: 'color:' + k.ver.color }, el('span', { text: k.ver.name })));
            wrap.append(el('div', { class: 'cell' }, el('div', { class: 'bar', style: 'background:' + k.ver.color }), body));
          }
          results.append(wrap);
        }
      }
      sb.push('Comparé avec Bible Comparée');
      lastShare = sb.join('\n');
      sumTxt.textContent = b.name + ' ' + c + (vs.value.trim() ? ',' + vs.value.trim() : '') + ' · ' + vers.length + ' version(s)';
      formCards.forEach(k => k.hidden = true); summary.hidden = false;
      requestAnimationFrame(toResults);
      linksBox.append(linksPanel(b, c, rows[0].n, 'LIRE DES COMMENTAIRES SUR ' + b.abbr.toUpperCase() + ' ' + c + ',' + rows[0].n + (rows.length > 1 ? '-' + rows[rows.length - 1].n : '')));
      const fv = vers.find(x => x.id === 'jerusalem') || vers.find(x => !['hebreu', 'septante', 'grec', 'vulgate'].includes(x.id)) || vers[0];
      const ficheBox = el('div', { class: 'hidden' });
      const vr = rows.length > 1 ? rows[0].n + '-' + rows[rows.length - 1].n : String(rows[0].n);
      linksBox.prepend(el('div', { class: 'card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'OUTILS POUR CE PASSAGE' }),
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' },
          el('button', { class: 'btn sm', onclick: () => go('#/critique/' + b.id + '/' + c + '/' + vr) }, '🔬 Critique textuelle : variantes et fautes de copie'),
          el('button', { class: 'btn sm', onclick: () => { ficheBox.classList.toggle('hidden'); if (!ficheBox.innerHTML) { const t = pericopeFiche(b, c, rows, fv.id); ficheBox.append(el('div', { class: 'p', style: 'white-space:pre-wrap;margin-top:8px;font-size:14px', text: t }), el('div', { class: 'row', style: 'gap:6px;margin-top:6px' }, el('button', { class: 'btn sm', onclick: () => { store('note_libre', (store('note_libre') ? store('note_libre') + '\n\n' : '') + t); if (!store('note_passage')) store('note_passage', b.abbr + ' ' + c + ',' + vr); toast('Fiche ajoutée aux notes libres de votre dossier.'); } }, 'Ajouter à mon dossier'), el('button', { class: 'btn sm', onclick: () => copy(t) }, 'Copier'))); } } }, '🗒 Fiche de la péricope'),
          el('button', { class: 'btn sm', onclick: () => { const u8 = buildTableDocx(b.name + ' ' + c + ',' + vr, 'Comparaison des versions — Bible Comparée', ['v.'].concat(vers.map(x => x.name)), rows.map(r => [c + ',' + r.n].concat(r.cells.map(k => [k.orig, k.fr].filter(Boolean).join('\n')))), 'Sources : ' + vers.map(x => x.short + ' : ' + x.source).join(' ; ')); saveBytes('Comparaison ' + b.abbr + ' ' + c + ',' + vr + '.docx', u8, DOCX); } }, '📄 Exporter en Word (tableau)')), ficheBox));
    }
    compare();
  }

  // ---------------------------------------------------------------- Labo
  // ---- Labo = « Mon dossier » ; méthodes, genres, commentaires et glossaire sont des pages à part entière
  const LABP = { methodes: ['Méthodes d\'exégèse', 'Méthodes et approches reconnues par l\'Église', () => labMethods],
    genres: ['Genres littéraires', 'Reconnaître le genre pour bien interpréter', () => labGenres],
    commentaires: ['Commentaires et bibliographie', 'Liens par passage, introductions, collections', () => labComments],
    glossaire: ['Glossaire de l\'exégèse', 'Les termes techniques expliqués', () => labGloss] };
  let genreFilter = '', glossFilter = '', commBook = 'ne', labRender = () => {};
  function pageLabo(tab) {
    if (tab && LABP[tab]) return location.replace('#/' + tab);
    labPage(null);
  }
  function labPage(kind) {
    const P = kind ? LABP[kind] : ['Labo — Mon dossier', 'Votre exégèse pas à pas : notes, avancement, export', () => labDossier];
    setTop(P[0], P[1], true);
    view().append(el('div', { class: 'muted', text: 'Chargement…' }));
    ensureLabo().then(data => {
      labRender = () => { const v = view(); v.innerHTML = ''; const c = el('div'); v.append(c); P[2]()(c, data); };
      labRender();
    }).catch(() => { view().innerHTML = ''; view().append(el('div', { class: 'card', text: 'Impossible de charger les données.' })); });
  }
  const labLinks = () => el('div', { class: 'lab-links' }, el('div', { class: 'label', style: 'margin-top:0', text: 'RESSOURCES POUR VOUS AIDER' }),
    el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, [['methodes', 'Méthodes'], ['genres', 'Genres littéraires'], ['commentaires', 'Commentaires'], ['glossaire', 'Glossaire'], ['histoire', 'Cours d\'histoire']].map(([k, t]) =>
      el('button', { class: 'btn sm', onclick: () => go('#/' + k) }, ico(k, 16), ' ' + t))));
  const fat = () => store('method') === 'fat';
  const currentSteps = data => fat() ? data.steps_fatcheoun : data.steps;
  const methodName = () => fat() ? 'Méthode Dr Rémi Fatchéoun' : 'Méthode générale';
  function methodSwitch(data) {
    return el('div', { class: 'methods' }, [['gen', 'Méthode générale'], ['fat', 'La méthode Dr Rémi Fatchéoun']].map(([k, l]) =>
      el('button', { class: 'method' + ((store('method') || 'gen') === k ? ' on' : ''), onclick: () => { store('method', k); labRender(); } }, l)));
  }
  function noteBox(key, ph, rows) {
    const t = el('textarea', { class: 'field', placeholder: ph, rows: rows || 4 });
    t.value = store('note_' + key);
    t.addEventListener('input', () => store('note_' + key, t.value));
    return t;
  }
  function acc(head, buildBody, open) {
    const body = el('div', { class: 'acc-b' + (open ? '' : ' hidden') });
    let built = false;
    const chev = el('span', { class: 'chev', text: open ? '▴' : '▾' });
    if (open) { buildBody(body); built = true; }
    const h = el('div', { class: 'acc-h', onclick: () => { if (!built) { buildBody(body); built = true; } body.classList.toggle('hidden'); chev.textContent = body.classList.contains('hidden') ? '▾' : '▴'; } }, head, chev);
    return el('div', { class: 'card' }, h, body);
  }
  const kvNode = t => { const m = /^([^:]{2,80}?)\s:\s([\s\S]+)$/.exec(t || ''); return m && !/[.!?]$/.test(m[1]) ? [el('b', { class: 'kw', text: m[1] }), ' : ' + m[2]] : [t]; };
  const bullets = items => el('ul', { class: 'bul' }, items.map(i => el('li', null, ...kvNode(i))));
  function searchBox(val, ph, on) { const i = el('input', { class: 'field', placeholder: ph }); i.value = val; i.addEventListener('input', () => on(i.value)); return i; }

  function labSteps(c, data) {
    let lastP = '';
    for (const st of currentSteps(data)) {
      if (st.partie && st.partie !== lastP) { lastP = st.partie; c.append(el('div', { class: 'fam-h', text: st.partie.toUpperCase() })); }
      const key = st.noteKey || ('step_' + st.num);
      const has = store('note_' + key).trim().length > 0;
      const head = el('div', { class: 'row grow' }, el('div', { class: 'num', text: st.num }),
        el('div', null, el('div', { class: 'tt', text: 'Étape ' + st.num + ' — ' + st.titre }), el('div', { class: 'rs', text: st.resume }), has ? el('div', { class: 'saved', text: '✎ notes enregistrées' }) : null));
      c.append(acc(head, body => {
        for (const s of st.sections) { body.append(el('div', { class: 'label', text: s.titre.toUpperCase() })); body.append(bullets(s.items)); }
        const btns = el('div', { class: 'row', style: 'flex-wrap:wrap;margin-top:10px' });
        for (const l of st.liens || []) {
          if (l === 'exegese') btns.append(el('button', { class: 'btn', onclick: () => go('#/exegese') }, '✦ Mode exégèse'));
          if (l === 'genres') btns.append(el('button', { class: 'btn', onclick: () => go('#/genres') }, 'Genres littéraires'));
          if (l === 'commentaires') btns.append(el('button', { class: 'btn', onclick: () => go('#/commentaires') }, 'Commentaires'));
        }
        if (btns.childNodes.length) body.append(btns);
        body.append(el('div', { class: 'label', text: 'MES NOTES POUR CETTE ÉTAPE' }));
        body.append(noteBox(key, 'Écrivez ici vos observations, réponses aux questions, références…', 6));
      }));
    }
  }

  function labMethods(c, data) {
    c.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: data.methodes_intro })));
    for (const fam of data.methodes) {
      c.append(el('div', { class: 'fam-h', text: fam.famille.toUpperCase() }));
      for (const m of fam.items) {
        c.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: m.nom }), el('div', { class: 'rs', text: m.ref })), body => {
          body.append(el('div', { class: 'label', text: 'PRÉSENTATION' }), el('div', { class: 'p', text: m.presentation }),
            el('div', { class: 'label', text: 'ÉTAPES' }), el('ol', { class: 'bul' }, m.etapes.map(x => el('li', null, ...kvNode(x)))),
            el('div', { class: 'label', text: 'QUESTIONS À SE POSER' }), bullets(m.questions),
            el('div', { class: 'label', text: 'APPORTS' }), el('div', { class: 'p', text: m.apports }),
            el('div', { class: 'label', text: 'LIMITES ET PRÉCAUTIONS' }), el('div', { class: 'p', text: m.limites }),
            el('div', { class: 'label', text: 'EXEMPLE D\'APPLICATION' }), el('div', { class: 'p', style: 'color:var(--fr)', text: m.exemple }));
        }));
      }
    }
  }

  function labGenres(c, data) {
    const list = el('div');
    c.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: "Pour chaque genre : sa description, comment le reconnaître, des exemples et ce que cela change pour l'interprétation (Dei Verbum 12)." }),
      el('div', { style: 'margin-top:10px' }, searchBox(genreFilter, 'Rechercher un genre (ex. parabole, psaume, oracle)', v => { genreFilter = v; fill(); }))), list);
    function fill() {
      list.innerHTML = ''; const f = norm(genreFilter.trim()); let total = 0;
      for (const fam of data.genres) {
        const keep = fam.items.filter(g => !f || norm(g.nom + ' ' + g.exemples + ' ' + g.description).includes(f));
        if (!keep.length) continue;
        list.append(el('div', { class: 'fam-h', text: fam.famille.toUpperCase() }));
        for (const g of keep) {
          total++;
          list.append(acc(el('div', { class: 'tt grow', text: g.nom }), body => {
            body.append(el('div', { class: 'label', text: 'DESCRIPTION' }), el('div', { class: 'p', text: g.description }),
              el('div', { class: 'label', text: 'COMMENT LE RECONNAÎTRE' }), el('div', { class: 'p', text: g.reconnaitre }),
              el('div', { class: 'label', text: 'EXEMPLES' }), el('div', { class: 'p', style: 'color:var(--fr)', text: g.exemples }),
              el('div', { class: 'label', text: "POUR L'INTERPRÉTATION" }), el('div', { class: 'p', style: 'color:var(--goldl)', text: g.portee }));
          }, !!f));
        }
      }
      if (!total) list.append(el('div', { class: 'muted', style: 'margin-top:16px', text: 'Aucun genre ne correspond à cette recherche.' }));
    }
    fill();
  }

  function labComments(c, data) {
    const cm = data.commentaires;
    const sel = el('select', { class: 'field' }, GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => el('option', { value: id, selected: id === commBook, text: book(id).name })))));
    const ch = el('input', { class: 'field', type: 'number', min: 1, value: '1', inputmode: 'numeric' });
    const vv = el('input', { class: 'field', type: 'number', min: 1, value: '1', inputmode: 'numeric' });
    const out = el('div');
    c.append(el('div', { class: 'card gold' }, el('div', { class: 'label', style: 'margin-top:0', text: 'COMMENTAIRES POUR MA PÉRICOPE' }),
      el('div', { class: 'form-grid' }, el('div', null, el('div', { class: 'muted', text: 'Livre' }), sel), el('div', null, el('div', { class: 'muted', text: 'Chapitre' }), ch), el('div', null, el('div', { class: 'muted', text: 'Premier verset' }), vv)),
      el('div', { class: 'muted', style: 'margin-top:8px', text: 'Vous obtenez des liens directs vers des commentaires et études en ligne pour le passage, la fiche d\'introduction du livre et les commentaires de référence à chercher en bibliothèque.' })), out);
    function fill() {
      commBook = sel.value; out.innerHTML = '';
      const b = book(sel.value), it = data.intros[b.id];
      const n = parseInt(ch.value, 10) || 1, v = parseInt(vv.value, 10) || 1;
      out.append(linksPanel(b, n, v, 'LIENS DIRECTS — ' + b.abbr + ' ' + n + ',' + v));
      if (it) {
        out.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Introduction : ' + b.name }), el('div', { class: 'rs', text: 'Contexte, plan, thèmes' })), body => {
          body.append(el('div', { class: 'label', text: 'CONTEXTE' }), el('div', { class: 'p', text: it.contexte }),
            el('div', { class: 'label', text: 'PLAN' }), el('div', { class: 'p', text: it.plan }),
            el('div', { class: 'label', text: 'THÈMES PRINCIPAUX' }), el('div', { class: 'p', text: it.themes }));
        }, true));
        out.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Commentaires de référence (bibliothèque)' }), el('div', { class: 'rs', text: it.refs.length ? it.refs.length + ' titre(s)' : 'voir les collections' })), body => {
          if (it.refs.length) body.append(bullets(it.refs));
          else body.append(el('div', { class: 'p', text: 'Pour ce livre, consultez les volumes correspondants des collections ci-dessous et les Cahiers Évangile.' }));
        }, true));
      }
    }
    [sel, ch, vv].forEach(x => x.addEventListener('change', fill));
    fill();
    c.append(el('div', { class: 'fam-h', text: 'COLLECTIONS ET INSTRUMENTS DE TRAVAIL' }));
    c.append(el('div', { class: 'card' }, el('div', { class: 'p', text: cm.note })));
    cm.series.forEach(s => c.append(acc(el('div', { class: 'tt grow', text: s.titre }), b => b.append(bullets(s.items)))));
  }

  function labGloss(c, data) {
    const list = el('div');
    c.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: "Les termes techniques de l'exégèse, par ordre alphabétique, avec leur définition et un exemple. " + data.glossaire.length + ' termes.' }),
      el('div', { style: 'margin-top:10px' }, searchBox(glossFilter, 'Rechercher un terme (ex. chiasme, péricope)', v => { glossFilter = v; fill(); }))), list);
    function fill() {
      list.innerHTML = ''; const f = norm(glossFilter.trim()); let last = '', grid = null, n = 0;
      for (const g of data.glossaire) {
        if (f && !norm(g.terme + ' ' + g.definition).includes(f)) continue;
        const L = norm(g.terme).charAt(0).toUpperCase();
        if (L !== last) { last = L; list.append(el('div', { class: 'letter', text: L })); grid = el('div', { class: 'gloss-grid' }); list.append(grid); }
        grid.append(el('div', { class: 'card' }, el('div', { class: 'term', text: g.terme }), el('div', { class: 'p', style: 'margin-top:4px', text: g.definition }),
          g.exemple ? el('div', { class: 'ex', text: 'Exemple : ' + g.exemple }) : null));
        n++;
      }
      if (!n) list.append(el('div', { class: 'muted', style: 'margin-top:16px', text: 'Aucun terme ne correspond à cette recherche.' }));
    }
    fill();
  }

  function dossierText(data) {
    const sb = ["DOSSIER D'EXÉGÈSE — " + methodName()];
    const p = store('note_passage').trim(); if (p) sb.push('Passage étudié : ' + p);
    sb.push(''); let filled = 0;
    for (const st of currentSteps(data)) {
      const note = store('note_' + (st.noteKey || 'step_' + st.num)).trim(); if (!note) continue;
      filled++; sb.push('Étape ' + st.num + ' — ' + st.titre, note, '');
    }
    const free = store('note_libre').trim(); if (free) sb.push('Notes libres', free, '');
    if (!filled && !free) return '';
    sb.push('— Préparé avec le Labo d\'exégèse de Bible Comparée');
    return sb.join('\n');
  }
  function labDossier(c, data) {
    const cp = CURP.get(), cpLab = cp ? book(cp.b).abbr + ' ' + cp.c + (cp.vr ? ',' + cp.vr : '') : '';
    const passage = el('input', { class: 'field', placeholder: 'ex. Ne 6,1-19 — titre provisoire du travail' }); passage.value = store('note_passage'); passage.addEventListener('input', () => store('note_passage', passage.value));
    const steps = currentSteps(data), filled = steps.filter(st => store('note_' + (st.noteKey || 'step_' + st.num)).trim()).length;
    const pct = Math.round(filled * 100 / steps.length);
    c.append(el('div', { class: 'card gold' },
      el('div', { class: 'p', text: 'Le Labo est votre espace de travail. Choisissez la méthode, indiquez votre passage, puis ouvrez chaque étape : vous y trouvez la consigne, les questions à se poser et une zone pour vos notes, enregistrées automatiquement. À la fin, exportez votre dossier ou générez une fiche Word qui reprend vos notes.' }),
      el('div', { class: 'label', text: 'MÉTHODE' }), methodSwitch(data),
      el('div', { class: 'label', text: 'MON PASSAGE ÉTUDIÉ' }), passage,
      cp && norm(store('note_passage')).indexOf(norm(cpLab)) < 0 ? el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => { store('note_passage', cpLab); labRender(); } }, 'Utiliser le passage en cours : ' + cpLab) : null,
      el('div', { class: 'label', text: 'AVANCEMENT' }),
      el('div', { class: 'progress' }, el('div', { class: 'progress-in', style: 'width:' + pct + '%' })),
      el('div', { class: 'muted', style: 'margin-top:4px;font-size:13px', text: filled + ' étape(s) sur ' + steps.length + ' contiennent des notes · ' + methodName() })));
    if (fat()) c.append(el('div', { class: 'card', style: 'color:var(--goldl);font-family:Georgia,serif', text: data.fat_note }));
    c.append(el('div', { class: 'fam-h', text: 'LES ÉTAPES DE MON EXÉGÈSE' }));
    labSteps(c, data);
    c.append(el('div', { class: 'fam-h', text: 'NOTES LIBRES' }));
    c.append(el('div', { class: 'card' }, noteBox('libre', 'Idées, plan provisoire, questions pour le professeur…', 6)));
    c.append(el('div', { class: 'fam-h', text: 'TERMINER ET EXPORTER' }));
    const row = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px' },
      el('button', { class: 'btn primary', onclick: () => { store('fiche_notes', '1'); const pr = parseBibleRef(store('note_passage')); if (pr) { CURP.set(curpFromRef(pr)); goCurp('fiche'); } else go('#/fiche'); } }, ico('fiche', 16), ' Fiche Word avec mes notes'),
      el('button', { class: 'btn', onclick: () => { const t = dossierText(data); if (!t) return toast('Votre dossier est encore vide : écrivez des notes dans les étapes.'); share(t, 'Dossier d\'exégèse'); } }, ANDROID ? 'Partager le dossier (texte)' : 'Copier le dossier (texte)'));
    if (!ANDROID) row.append(el('button', { class: 'btn', onclick: () => { const t = dossierText(data); if (!t) return toast('Votre dossier est encore vide.'); const a = el('a', { href: URL.createObjectURL(new Blob([t], { type: 'text/plain;charset=utf-8' })), download: 'Dossier exegese.txt' }); document.body.append(a); a.click(); a.remove(); } }, 'Fichier .txt'));
    c.append(el('div', { class: 'card' }, row));
    c.append(docxPanel(data));
    c.append(el('div', { class: 'card' }, labLinks()));
  }

  // ---------------------------------------------------------------- synopse thématique
  function ensureSyn() {
    if (window.BC_SYN) return Promise.resolve(window.BC_SYN);
    if (ensureSyn.p) return ensureSyn.p;
    return (ensureSyn.p = new Promise((res, rej) => { const s = el('script', { src: 'data/synopse.js' }); s.onload = () => res(window.BC_SYN); s.onerror = rej; document.head.append(s); }));
  }
  // « 26,57-68 », « 18,28–19,16 », « 18,15-18.25-27 », « 18 » -> segments [c1, v1, c2, v2]
  function parseRef(ref) {
    const segs = [];
    const r = ref.replace(/[–—]/g, '-').replace(/\s/g, '');
    const m = r.match(/^(\d+)(?:,(.*))?$/);
    if (!m) return segs;
    const c = parseInt(m[1], 10);
    if (!m[2]) { segs.push([c, 1, c, 9999]); return segs; }
    for (const part of m[2].split('.')) {
      const [a, z] = part.split('-');
      const v1 = parseInt(a, 10);
      if (z === undefined) segs.push([c, v1, c, v1]);
      else if (z.includes(',')) { const [c2, v2] = z.split(',').map(x => parseInt(x, 10)); segs.push([c, v1, c2, v2]); }
      else segs.push([c, v1, c, parseInt(z, 10)]);
    }
    return segs;
  }
  function passageVerses(vid, bid, ref) {
    const d = texts[vid + '/' + bid]; if (!d) return null;
    const out = [];
    const psGreek = bid === 'ps' && greekNum(vid);
    const hebCount = c => { const st = stat('hebreu', 'ps') || []; const e = st.find(x => x[0] === c); return e ? e[1] : 200; };
    for (const [c1, v1, c2, v2] of parseRef(ref)) {
      for (let c = c1; c <= c2; c++) {
        const lo = c === c1 ? v1 : 1, hi = c === c2 ? v2 : 9999;
        if (psGreek) {
          for (let n = lo; n <= Math.min(hi, hebCount(c)); n++) {
            const [C, V] = psalmToGreek(c, n);
            const x = (d[C] || []).find(y => y.n === V);
            if (x) out.push({ c: C, x });
          }
          continue;
        }
        for (const x of d[c] || []) if (x.n >= lo && x.n <= hi) out.push({ c, x });
      }
    }
    return out;
  }
  function pageSynopse(ti, pi) {
    setTop('Synopse', 'Textes parallèles par thème', true);
    view().append(el('div', { class: 'muted', text: 'Chargement…' }));
    ensureSyn().then(T => {
      view().innerHTML = '';
      if (ti === undefined || !T[ti]) return synList(T);
      const t = T[ti], per = t.pericopes[pi];
      if (!per) return synList(T);
      synView(T, +ti, +pi);
    });
  }
  const TRADS = {
    triple: ['Triple tradition', '#C9A55E', 'Mt, Mc et Lc racontent l\'épisode : selon l\'hypothèse des deux sources, Mt et Lc dépendent ici de Marc.'],
    double: ['Double tradition (Q)', '#4A8FD8', 'Mt et Lc, sans Mc : matériel attribué à la source des logia, dite « Q » (Quelle).'],
    mtmc: ['Mt-Mc', '#9B6BD3', 'Commun à Matthieu et Marc, absent de Luc.'],
    mclc: ['Mc-Lc', '#2FA59A', 'Commun à Marc et Luc, absent de Matthieu.'],
    M: ['Propre à Mt (M)', '#4CAF7A', 'Sondergut de Matthieu : matériel propre, sans parallèle synoptique.'],
    L: ['Propre à Lc (L)', '#E07B39', 'Sondergut de Luc : matériel propre, sans parallèle synoptique.'],
    mc: ['Propre à Mc', '#8C95B0', 'Rares passages que seul Marc rapporte.'],
    jn: ['Propre à Jean', '#C05E8E', 'Passages sans parallèle dans les Synoptiques.'],
    indep: ['Traditions indépendantes', '#A08060', 'Mt et Lc racontent le même fait par des récits indépendants (enfance, généalogies).']
  };
  const ECHO = { fl: ['Finale longue de Marc', 'Mc 16,9-20 est une conclusion ajoutée à l\'évangile de Marc (IIe s.) : absente des plus anciens manuscrits (Sinaïticus, Vaticanus), elle est cependant reçue comme canonique. Elle résume brièvement les apparitions racontées par les autres évangiles.'],
    ec: ['Écho', 'Parallèle éloigné : même épisode raconté autrement, même thème ou parole semblable dans un autre contexte, ou simple mention sans récit.'] };
  const echoKind = r => r[2] === 'fl' ? 'fl' : 'ec';
  const echoBadge = small => el('span', { class: 'tbadge' + (small ? ' sm' : ''), style: 'background:#7A6BD3', title: 'Ce récit a un écho ou un résumé dans un autre passage', text: '≈ Écho' });
  const refTxt = (b, r) => book(b).abbr + ' ' + r;
  const tradBadge = (t, small) => { const d = TRADS[t]; return d ? el('span', { class: 'tbadge' + (small ? ' sm' : ''), style: 'background:' + d[1], title: d[2], text: d[0] }) : null; };
  const synState = { q: '', trad: '', order: '' };
  const EVC = { mt: '#4CAF7A', mk: '#8C95B0', lc: '#E07B39', jn: '#C05E8E' };
  // ---- vocabulaire caractéristique de chaque évangéliste (synopse)
  const VOCAB = {
    mt: [['royaume des cieux', 'royaume des cieux|règne des cieux|βασιλεία τῶν οὐρανῶν|βασιλείαν τῶν οὐρανῶν|βασιλείας τῶν οὐρανῶν'], ['Père céleste / qui est aux cieux', 'Père céleste|Père qui est (?:aux|dans les) cieux|Père qui est au ciel|πατὴρ ὑμῶν ὁ οὐράνιος|πατὴρ ὁ οὐράνιος|ἐν (?:τοῖς )?οὐρανοῖς'],
      ['accomplissement des Écritures', "afin que s'accompl\\w+|pour que s'accompl\\w+|ainsi s'accompl\\w+|ἵνα πληρωθῇ|ὅπως πληρωθῇ|ἐπληρώθη"], ['justice', 'justice|δικαιοσύν\\p{L}*'], ['hypocrites', 'hypocrite\\w*|ὑποκριτ\\p{L}*'], ['gens de peu de foi', 'peu de foi|ὀλιγόπιστ\\p{L}*|ὀλιγοπιστ\\p{L}*'],
      ['pleurs et grincements de dents', 'grincements? de dents|βρυγμὸς τῶν ὀδόντων'], ['Église', 'Église|ἐκκλησί\\p{L}*'], ['fils de David', 'fils de David|υἱὸς Δαυίδ|υἱὲ Δαυίδ|υἱῷ Δαυίδ']],
    mk: [['aussitôt', 'aussitôt|sitôt|tout de suite|à l\'instant|εὐθὺς|εὐθύς'], ['Évangile', 'Évangile|Bonne Nouvelle|εὐαγγέλι\\p{L}*'], ['secret messianique', '(?:défendit|recommanda|ordonna|enjoignit|interdit)[^.;]{0,40}(?:dire|parler|savoir|raconter)|μηδενὶ εἴπωσιν|ἵνα μηδεὶς γνοῖ'],
      ['« de nouveau »', 'de nouveau|πάλιν'], ['« il se mit à »', 'se mit à|commença à|ἤρξατο|ἤρξαντο']],
    lc: [['Esprit Saint', 'Esprit Saint|Esprit-Saint|πνεύματος ἁγίου|πνεύματι ἁγίῳ|πνεῦμα ἅγιον'], ['prière', 'pri(?:er|ait|ant|ère|èrent|a|aient|ez)\\b|προσευχ\\p{L}*|προσεύχ\\p{L}*|προσηύχ\\p{L}*'], ['aujourd\'hui', "aujourd'hui|aujourd’hui|σήμερον"],
      ['salut, Sauveur', 'Sauveur|salut|σωτηρ\\p{L}*|σωτήρ'], ['louer, glorifier Dieu', '(?:glorifi|lou|bénis)\\w*\\s+Dieu|δοξάζ\\p{L}* τὸν θεόν|αἰνοῦντες τὸν θεόν|αἰνῶν τὸν θεόν'], ['joie', 'joie|réjoui\\w*|χαρ[ὰάᾶ]\\p{L}*|χαίρ\\p{L}*'], ['pauvres', 'pauvres?|πτωχ\\p{L}*'], ['il faut (dessein de Dieu)', 'il fall(?:ait|oit)|il faut|δεῖ|ἔδει']],
    jn: [['en vérité, en vérité', 'en vérité, en vérité|amen, amen|ἀμὴν ἀμὴν'], ['« Je suis »', '\\bJe suis\\b|ἐγώ εἰμι'], ['vie éternelle', 'vie éternelle|ζωὴν αἰώνιον|ζωῆς αἰωνίου|ζωὴ αἰώνιος'], ['l\'heure', "\\bl'heure|\\bmon heure|son heure|ἡ ὥρα|τὴν ὥραν"],
      ['le monde', 'le monde|du monde|au monde|ce monde|κόσμ\\p{L}*'], ['vérité', 'vérité|ἀλήθει\\p{L}*'], ['demeurer', 'demeur\\w*|μέν\\p{L}*|μείν\\p{L}*'], ['lumière', 'lumière|φῶς|φωτ\\p{L}*'],
      ['les Juifs', 'les Juifs|des Juifs|aux Juifs|Ἰουδαῖοι|Ἰουδαίων|Ἰουδαίοις'], ['signes', '\\bsignes?\\b|σημεῖ\\p{L}*'], ['témoignage', 'témoign\\w*|μαρτυρ\\p{L}*'], ['gloire, glorifier', 'gloire|glorifi\\w*|δόξα\\p{L}*|δοξάσ\\p{L}*']]
  };
  const VOCRX = []; Object.entries(VOCAB).forEach(([ev, L]) => L.forEach(([lab, rx], i) => VOCRX.push({ ev, lab, rx: new RegExp('(' + rx + ')', 'giu') })));
  function vocabHL(text, used) {
    const marks = [];
    VOCRX.forEach(V => { V.rx.lastIndex = 0; let m; while ((m = V.rx.exec(text))) { if (!m[0]) { V.rx.lastIndex++; continue; } marks.push([m.index, m.index + m[0].length, V]); } });
    marks.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    const out = []; let pos = 0;
    for (const [s0, e0, V] of marks) { if (s0 < pos) continue; if (s0 > pos) out.push(text.slice(pos, s0)); out.push(el('mark', { class: 'voc', style: 'background:' + EVC[V.ev] + '40;border-bottom:2px solid ' + EVC[V.ev], title: 'Typique de ' + { mt: 'Matthieu', mk: 'Marc', lc: 'Luc', jn: 'Jean' }[V.ev] + ' : ' + V.lab, text: text.slice(s0, e0) })); if (used) used.add(V.ev + '|' + V.lab); pos = e0; }
    if (pos < text.length) out.push(text.slice(pos));
    return el('span', null, out);
  }
  const refKey = r => { const m = /^(\d+)(?:,(\d+))?/.exec(r.replace(/[–—]/g, '-')); return m ? (+m[1]) * 1000 + (+(m[2] || 0)) : 0; };
  function synList(T) {
    setTop('Synopse', 'Textes parallèles de toute la Bible', true);
    const v = view();
    const ev = []; T.forEach((t, i) => t.pericopes.forEach((p, j) => { if (p.trad) ev.push(p); }));
    const cnt = {}; ev.forEach(p => cnt[p.trad] = (cnt[p.trad] || 0) + 1);
    const total = T.reduce((a, t) => a + t.pericopes.length, 0);
    const search = el('input', { class: 'field', placeholder: 'Chercher une péricope (titre ou référence : « Béatitudes », « Mc 4 », « 2 S 7 »)…' });
    search.value = synState.q;
    const chips = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-top:8px' });
    const orderSel = el('select', { class: 'field', style: 'width:auto' },
      el('option', { value: '', text: 'Ordre de la synopse' }),
      ['mt', 'mk', 'lc', 'jn'].map(b => el('option', { value: b, text: 'Suivre l\'ordre de ' + book(b).name.replace(/^Évangile selon /, '') })));
    orderSel.value = synState.order;
    const box = el('div');
    v.append(el('div', { class: 'card gold' },
      el('div', { class: 'p', text: 'La synopse place côte à côte les textes parallèles de toute la Bible : les quatre évangiles en entier (' + ev.length + ' péricopes dans l\'ordre du récit), les doublets et lois du Pentateuque, Samuel-Rois et Chroniques, les psaumes et oracles en double, les Actes et les lettres, l\'Apocalypse et ses sources, et les citations de l\'Ancien Testament dans le Nouveau. ' + total + ' péricopes au total.' }),
      el('div', { class: 'label', text: 'LES TRADITIONS ÉVANGÉLIQUES' }),
      el('div', { class: 'tlegend' }, Object.keys(TRADS).filter(k => cnt[k]).map(k => el('div', { class: 'trow' }, tradBadge(k), el('span', { class: 'muted', text: ' ' + cnt[k] + ' — ' + TRADS[k][2] })))),
      el('div', { class: 'muted', style: 'margin-top:6px', text: 'Le badge « + Jn » signale un parallèle dans l\'évangile de Jean. Le badge « ≈ Écho » et le signe « ≈ » signalent un texte qu\'on retrouve aussi ailleurs sous une autre forme : résumé dans la finale longue de Marc (Mc 16,9-20), récit apparenté dans un autre contexte, simple mention ou parole semblable. Ces échos sont affichés, et signalés aussi pendant la lecture, mais n\'entrent pas dans le calcul de la tradition. Hypothèse des deux sources : Marc et la source Q, utilisés indépendamment par Matthieu et Luc, qui ont chacun leur matériel propre (Sondergut).' })),
      el('div', { class: 'card' }, search, chips, el('div', { class: 'row', style: 'margin-top:8px;flex-wrap:wrap' }, el('span', { class: 'muted', text: 'Affichage :' }), orderSel)),
      box);
    const mk = (id, label) => el('button', { class: 'btn sm' + (synState.trad === id ? ' primary' : ''), onclick: e => { synState.trad = synState.trad === id ? '' : id; chips.querySelectorAll('button').forEach(b => b.classList.remove('primary')); if (synState.trad) e.target.classList.add('primary'); draw(); } }, label);
    chips.append(mk('', 'Tout'), ...Object.keys(TRADS).filter(k => cnt[k]).map(k => mk(k, TRADS[k][0])), mk('withjn', '+ Jean'), mk('echo', '≈ Échos et résumés (' + ev.filter(p => p.refs.some(r => r[2])).length + ')'));
    search.addEventListener('input', () => { synState.q = search.value; draw(); });
    orderSel.addEventListener('change', () => { synState.order = orderSel.value; draw(); });
    const row = (p, i, j) => el('a', { class: 'syn-row', href: '#/synopse/' + i + '/' + j },
      el('span', { class: 'syn-t' }, p.titre, ' ', p.trad ? tradBadge(p.trad, true) : null, p.jn ? el('span', { class: 'tbadge sm', style: 'background:#C05E8E', text: '+ Jn' }) : null, p.refs.some(r => r[2]) ? echoBadge(true) : null),
      el('span', { class: 'syn-r', text: p.refs.map(([b, r, l]) => (l ? '≈ ' : '') + book(b).abbr + ' ' + r).join(' · ') }));
    const match = p => {
      if (synState.trad === 'withjn' && !(p.jn || p.trad === 'jn')) return false;
      if (synState.trad === 'echo' && !p.refs.some(r => r[2])) return false;
      if (synState.trad && synState.trad !== 'withjn' && synState.trad !== 'echo' && p.trad !== synState.trad) return false;
      const q = norm(synState.q.trim()); if (!q) return true;
      const refs = p.refs.map(([b, r]) => norm(book(b).abbr + ' ' + r) + ' ' + norm(book(b).name)).join(' | ');
      return norm(p.titre).includes(q) || refs.includes(q) || refs.replace(/\s/g, '').includes(q.replace(/\s/g, ''));
    };
    function draw() {
      box.innerHTML = '';
      const filtering = synState.q.trim() || synState.trad;
      if (synState.order) {
        const b = synState.order, list = [];
        T.forEach((t, i) => t.pericopes.forEach((p, j) => { const r = p.refs.find(x => x[0] === b); if (r && t.kind === 'ev' && match(p)) list.push([refKey(r[1]), p, i, j]); }));
        list.sort((a, c) => a[0] - c[0]);
        box.append(el('div', { class: 'card' }, el('div', { class: 'tt', text: 'Ordre de ' + book(b).name + ' — ' + list.length + ' péricopes' }), list.map(([k, p, i, j]) => row(p, i, j))));
        return;
      }
      let part = null, shown = 0;
      T.forEach((t, i) => {
        const ps = t.pericopes.map((p, j) => [p, j]).filter(([p]) => match(p));
        if (!ps.length) return;
        if (t.part !== part) { part = t.part; box.append(el('div', { class: 'section-h', text: part.toUpperCase() })); }
        shown += ps.length;
        box.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: t.titre }), el('div', { class: 'rs', text: t.sous + ' · ' + ps.length + ' péricope' + (ps.length > 1 ? 's' : '') })),
          body => ps.forEach(([p, j]) => body.append(row(p, i, j))), !!filtering || i === 0));
      });
      if (!shown) box.append(el('div', { class: 'card', style: 'text-align:center', text: 'Aucune péricope ne correspond.' }));
    }
    draw();
  }
  // péricopes de la synopse qui touchent un chapitre donné (pour la lecture)
  function synFor(T, bid, ch) {
    const out = [];
    T.forEach((t, i) => t.pericopes.forEach((p, j) => { if (p.refs.some(([b, r]) => b === bid && parseRef(r).some(([c1, , c2]) => ch >= c1 && ch <= c2))) out.push([p, i, j, t]); }));
    return out;
  }
  // ================================================================ CITATIONS DE L'AT DANS LE NT
  function loadCit() { return loadScript('data/citations.js', () => window.BC_CIT).then(() => window.BC_CIT || []); }
  const FOLLOW = { LXX: ['suit la Septante', '#3F8FD8', 'Le texte du NT suit la traduction grecque (Septante) là où elle diffère de l\'hébreu.'], TM: ['suit l\'hébreu', '#C9A55E', 'Le texte du NT suit l\'hébreu (texte massorétique) là où la Septante diffère.'], mixte: ['citation composite', '#9B6BD3', 'Plusieurs textes fondus, ou mélange de la Septante et de l\'hébreu.'], libre: ['citation libre', '#6F8F5A', 'Citation adaptée ou abrégée par l\'auteur, sans suivre exactement une forme connue.'] };
  const followBadge = f => f && FOLLOW[f] ? el('span', { class: 'tbadge sm', style: 'background:' + FOLLOW[f][1], title: FOLLOW[f][2], text: FOLLOW[f][0] }) : null;
  const citRef = ([b, r]) => book(b) ? book(b).abbr + ' ' + r : r;
  const grNorm = s => norm(s).replace(/ς/g, 'σ').replace(/[^\p{L}\s]/gu, ' ');
  function citFlags(v, bid, ch) {
    loadCit().then(C => {
      const nt = b0 => b0 && book(b0) && book(b0).testament === 'NT';
      const inCh = r => parseRef(r).filter(([c1, , c2]) => ch >= c1 && ch <= c2).map(([c1, v1]) => c1 === ch ? v1 : 1)[0];
      const groups = {};
      C.forEach((o, i) => {
        if (o.nt[0] === bid) { const v1 = inCh(o.nt[1]); if (v1 !== undefined) (groups[v1] = groups[v1] || []).push(['nt', o, i]); }
        o.ot.forEach(s => { if (s[0] === bid && !nt(bid)) { const v1 = inCh(s[1]); if (v1 !== undefined) (groups[v1] = groups[v1] || []).push(['ot', o, i]); } });
      });
      Object.entries(groups).forEach(([v1, L]) => {
        const anchor = document.getElementById('v' + v1) || v.querySelector('.verse'); if (!anchor || anchor.parentNode !== v) return;
        const seen = new Set();
        L.forEach(([k, o, i]) => {
          if (seen.has(i)) return; seen.add(i);
          const msg = k === 'nt' ? 'Citation de ' + o.ot.map(citRef).join(' ; ') : 'Cité dans le Nouveau Testament : ' + citRef(o.nt) + ' (' + o.ot.filter(s => s[0] === bid).map(s => citRef(s)).join(' ; ') + ')';
          anchor.before(el('a', { class: 'cit-flag', href: '#/citation/' + i, title: 'Comparer la citation et sa source' }, el('span', { class: 'tbadge sm', style: 'background:#B5651D', text: '📜 AT → NT' }), ' ' + msg + ' ', followBadge(o.f), ' ›'));
        });
      });
    }).catch(() => {});
  }
  async function pageCitation(i) {
    const C = await loadCit(); i = +i; const o = C[i];
    if (!o) return pageCitations();
    setTop('Citation : ' + citRef(o.nt), o.ot.map(citRef).join(' ; '), true);
    const v = view(); v.append(el('div', { class: 'muted', text: 'Chargement des textes…' }));
    const fv = stat(store('readver'), o.nt[0]) ? store('readver') : 'jerusalem';
    const need = [['grec', o.nt[0]], [fv, o.nt[0]]]; o.ot.forEach(s => need.push(['hebreu', s[0]], ['septante', s[0]], ['jerusalem', s[0]]));
    await Promise.all(need.map(([a, b]) => ensureBook(a, b)));
    v.innerHTML = '';
    const lines = (vid, b, r, useOrig) => { const P = passageVerses(vid, b, r) || []; return P.map(({ c, x }) => ({ lab: c + ',' + (x.lab || x.n), t: useOrig ? (x.orig || x.text) : x.text })); };
    const hl = el('input', { type: 'checkbox', checked: store('cithl') !== '0' });
    const ntG = lines('grec', o.nt[0], o.nt[1], true);
    const gset = new Set(grNorm(ntG.map(l => l.t).join(' ')).split(/\s+/).filter(w => w.length > 3));
    const lxxL = o.ot.map(s => lines('septante', s[0], s[2] || s[1], true));
    const lset = new Set(grNorm(lxxL.flat().map(l => l.t).join(' ')).split(/\s+/).filter(w => w.length > 3));
    const panel = (title, sub, L, cls, mark) => el('div', { class: 'cit-col' }, el('div', { class: 'cit-h' }, el('b', { text: title }), el('div', { class: 'muted', style: 'font-size:12px', text: sub })),
      L.length ? L.map(l => el('div', { class: 'cit-v ' + (cls || '') }, el('sup', { text: l.lab + ' ' }), mark ? markWords(l.t, mark) : l.t)) : el('div', { class: 'muted', text: 'Texte non disponible dans cette version.' }));
    function markWords(t, set) { if (!hl.checked) return t; return el('span', null, t.split(/(\s+)/).map(w => set.has(grNorm(w).trim()) && grNorm(w).trim().length > 3 ? el('mark', { class: 'cit-m', text: w }) : w)); }
    const info = el('div', { class: 'card gold' }, el('div', { class: 'row', style: 'align-items:center;gap:8px;flex-wrap:wrap' }, el('b', { text: citRef(o.nt) + '  ←  ' + o.ot.map(citRef).join(' ; ') }), followBadge(o.f)),
      o.f ? el('div', { class: 'muted', style: 'margin-top:4px;font-size:13px', text: FOLLOW[o.f][2] }) : null,
      o.n ? el('div', { class: 'p', style: 'margin-top:6px;font-size:14px', text: o.n }) : null,
      el('label', { class: 'muted', style: 'display:flex;gap:6px;align-items:center;margin-top:8px;font-size:13px' }, hl, 'Surligner les mots grecs communs au NT et à la Septante'));
    hl.addEventListener('change', () => { store('cithl', hl.checked ? '1' : '0'); route(); });
    v.append(info);
    const grid = el('div', { class: 'cit-grid' });
    grid.append(panel('Nouveau Testament — grec', citRef(o.nt) + ' · SBLGNT', ntG, 'serif', lset), panel('Nouveau Testament — français', citRef(o.nt) + ' · ' + (VERSIONS.find(x => x.id === fv) || {}).name, lines(fv, o.nt[0], o.nt[1])));
    v.append(grid);
    o.ot.forEach((s, si) => {
      const g2 = el('div', { class: 'cit-grid' });
      const lx = lxxL[si];
      g2.append(panel('Source hébraïque', citRef(s) + ' · texte massorétique', lines('hebreu', s[0], s[1], true), 'orig rtl'),
        panel('Septante (grec)', (s[2] ? book(s[0]).abbr + ' ' + s[2] + ' (numérotation grecque)' : citRef(s)) + (s[0] === 'ps' ? ' · numérotation grecque des psaumes' : ''), lx, 'serif', gset),
        panel('Ancien Testament — français', citRef(s) + ' · Bible de Jérusalem', lines('jerusalem', s[0], s[1])));
      v.append(el('div', { class: 'label', text: 'SOURCE : ' + citRef(s).toUpperCase() }), g2);
    });
    v.append(el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-top:10px' },
      el('button', { class: 'btn', disabled: i <= 0, onclick: () => go('#/citation/' + (i - 1)) }, '‹ Précédente'),
      el('button', { class: 'btn', disabled: i >= C.length - 1, onclick: () => go('#/citation/' + (i + 1)) }, 'Suivante ›'),
      el('button', { class: 'btn', onclick: () => { const [c] = o.nt[1].split(','); go('#/read/' + o.nt[0] + '/' + fv + '/' + parseInt(c, 10) + '/' + parseInt(o.nt[1].split(',')[1], 10)); } }, 'Lire le contexte (NT)'),
      el('button', { class: 'btn', onclick: () => { const s = o.ot[0]; go('#/read/' + s[0] + '/jerusalem/' + parseInt(s[1], 10) + '/' + parseInt(s[1].split(',')[1], 10)); } }, 'Lire le contexte (AT)'),
      el('button', { class: 'btn', onclick: () => go('#/citations') }, 'Toutes les citations')));
    v.append(el('div', { class: 'muted', style: 'margin-top:8px;font-size:12px', text: 'Liste établie pour l\'application : citations explicites (introduites ou textuelles), sans les simples allusions. Le classement « Septante / hébreu / libre » indique la tendance reconnue par les commentaires usuels ; il reste parfois discuté.' }));
  }
  async function pageCitations() {
    setTop('Citations de l\'AT dans le NT', 'Comparer la citation et sa source', true);
    const C = await loadCit(); const v = view();
    const st = { f: '', q: '' };
    const cnt = {}; C.forEach(o => cnt[o.f || ''] = (cnt[o.f || ''] || 0) + 1);
    const q = el('input', { class: 'field', placeholder: 'Chercher : « Is 53 », « Rm », « Ps 110 »…' });
    const chips = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-top:8px' });
    const box = el('div');
    const mk = (id, lab) => el('button', { class: 'btn sm' + (st.f === id ? ' primary' : ''), onclick: e => { st.f = id; chips.querySelectorAll('button').forEach(b => b.classList.remove('primary')); e.target.classList.add('primary'); draw(); } }, lab);
    chips.append(mk('', 'Toutes (' + C.length + ')'), ...Object.keys(FOLLOW).map(k => mk(k, FOLLOW[k][0] + ' (' + (cnt[k] || 0) + ')')));
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: C.length + ' citations explicites de l\'Ancien Testament dans le Nouveau. Pour chacune : le texte grec du NT, la source hébraïque, la Septante et la traduction française côte à côte, avec les mots grecs communs surlignés. On voit ainsi si l\'auteur suit la Septante ou l\'hébreu.' }),
      el('div', { class: 'muted', style: 'margin-top:6px;font-size:13px' }, Object.keys(FOLLOW).map(k => el('div', null, followBadge(k), ' ' + FOLLOW[k][2])))), el('div', { class: 'card' }, q, chips), box);
    q.addEventListener('input', () => { st.q = q.value; draw(); });
    function draw() {
      box.innerHTML = ''; let cur = null;
      const nq = norm(st.q.trim()).replace(/\s/g, '');
      C.forEach((o, i) => {
        if (st.f && o.f !== st.f) return;
        const all = [o.nt, ...o.ot].map(r => norm(citRef(r)).replace(/\s/g, '') + norm(book(r[0]).name)).join('|');
        if (nq && !all.includes(nq)) return;
        if (o.nt[0] !== cur) { cur = o.nt[0]; box.append(el('div', { class: 'section-h', text: book(cur).name.toUpperCase() })); }
        box.append(el('a', { class: 'syn-row', href: '#/citation/' + i }, el('span', { class: 'syn-t' }, citRef(o.nt), ' ', followBadge(o.f)), el('span', { class: 'syn-r', text: '← ' + o.ot.map(citRef).join(' ; ') })));
      });
      if (!box.children.length) box.append(el('div', { class: 'muted', text: 'Aucune citation trouvée.' }));
    }
    draw();
  }
  function synView(T, ti, pi) {
    const t = T[ti], per = t.pericopes[pi];
    setTop(per.titre, t.titre, true);
    const v = view();
    if (per.trad || per.note) v.append(el('div', { class: 'card', style: 'padding:10px 14px' },
      per.trad ? el('div', null, tradBadge(per.trad), per.jn ? el('span', { class: 'tbadge', style: 'background:#C05E8E', text: '+ Jean' }) : null, el('span', { class: 'muted', text: '  ' + TRADS[per.trad][2] })) : null,
      per.note ? el('div', { class: 'p', style: 'margin-top:6px;font-size:14px', text: 'Note : ' + per.note }) : null));
    { const r0 = per.refs.find(r => !r[2]); if (r0) { const m = /^(\d+)(?:,([\d\-]+))?$/.exec(r0[1].replace(/[–—]/g, '-')); if (m) v.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin:-4px 0 8px' }, el('button', { class: 'btn sm', onclick: () => go('#/fiche/' + r0[0] + '/' + m[1] + '/' + (m[2] || '')) }, '📝 Fiche d\'exégèse (Word) : ' + book(r0[0]).abbr + ' ' + r0[1]))); } }
    const echos = per.refs.filter(r => r[2]);
    if (echos.length) {
      const main = per.refs.filter(r => !r[2]).map(([b, r]) => refTxt(b, r)).join(' ; ');
      v.append(el('div', { class: 'card echo-card' }, el('div', { class: 'row', style: 'align-items:center;gap:8px' }, echoBadge(), el('b', { text: 'On retrouve aussi ce texte ailleurs' })),
        el('div', { class: 'p', style: 'font-size:14px;margin:6px 0', text: 'Texte principal : ' + main + '. Échos :' }),
        echos.map(([b, r, k]) => { const [c, vv] = r.split(/[,-]/); return el('div', { class: 'echo-row' },
          el('button', { class: 'btn sm', onclick: () => go('#/read/' + b + '/' + (stat(store('readver'), b) ? store('readver') : 'jerusalem') + '/' + parseInt(c, 10) + '/' + (parseInt(vv, 10) || '')) }, '≈ ' + refTxt(b, r)),
          el('div', { class: 'muted', style: 'font-size:13px' }, el('b', { text: ECHO[echoKind([b, r, k])][0] + ' — ' }), ECHO[echoKind([b, r, k])][1])); })));
    }
    const avail = VERSIONS.filter(ver => per.refs.some(([b]) => stat(ver.id, b)));
    let vid = store('synver') || 'jerusalem';
    if (!avail.some(x => x.id === vid)) vid = (avail.find(x => x.id === 'jerusalem') || avail[0]).id;
    const sel = el('select', { class: 'field', style: 'width:auto;min-width:220px' }, avail.map(ver => el('option', { value: ver.id, selected: ver.id === vid, text: ver.name })));
    const flat = []; T.forEach((x, i) => x.pericopes.forEach((y, j) => flat.push([i, j])));
    const k = flat.findIndex(([i, j]) => i === ti && j === pi);
    const box = el('div');
    v.append(el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:6px' },
      el('div', { class: 'muted', text: 'Version :' }), sel,
      el('div', { class: 'grow' }),
      el('button', { class: 'btn', disabled: k <= 0, onclick: () => go('#/synopse/' + flat[k - 1].join('/')) }, '‹ Précédente'),
      el('button', { class: 'btn', disabled: k >= flat.length - 1, onclick: () => go('#/synopse/' + flat[k + 1].join('/')) }, 'Suivante ›')),
      box);
    const hlBox = el('input', { type: 'checkbox', checked: store('synhl') === '1' });
    hlBox.addEventListener('change', () => { store('synhl', hlBox.checked ? '1' : ''); draw(sel.value); });
    box.before(el('div', { class: 'row', style: 'flex-wrap:wrap;margin:-2px 0 8px' }, el('label', { class: 'muted', style: 'display:flex;gap:6px;align-items:center;font-size:13px' }, hlBox, 'Surligner les mots communs'),
      el('span', { class: 'muted' }, el('mark', { text: 'dans toutes les colonnes' }), ' ', el('mark', { class: 'c2', text: 'dans plusieurs colonnes' }))));
    const isEv = per.refs.some(([bb]) => EVC[bb]);
    const vocBox = el('input', { type: 'checkbox', checked: store('synvoc') === '1' });
    vocBox.addEventListener('change', () => { store('synvoc', vocBox.checked ? '1' : ''); draw(sel.value); });
    const vocLeg = el('div');
    if (isEv) box.before(el('div', { class: 'row', style: 'flex-wrap:wrap;margin:-2px 0 8px;gap:6px;align-items:center' }, el('label', { class: 'muted', style: 'display:flex;gap:6px;align-items:center;font-size:13px' }, vocBox, 'Vocabulaire caractéristique de chaque évangéliste'),
      el('span', { class: 'muted', style: 'font-size:12px' }, ['mt', 'mk', 'lc', 'jn'].map(e => el('mark', { class: 'voc', style: 'background:' + EVC[e] + '40;border-bottom:2px solid ' + EVC[e] + ';margin-right:4px', text: { mt: 'Mt', mk: 'Mc', lc: 'Lc', jn: 'Jn' }[e] })))), vocLeg);
    sel.addEventListener('change', () => { store('synver', sel.value); draw(sel.value); });
    async function draw(vid) {
      box.innerHTML = '';
      box.append(el('div', { class: 'muted', text: 'Chargement…' }));
      await Promise.all(per.refs.map(([b]) => ensureBook(vid, b)));
      box.innerHTML = '';
      const ver = version(vid);
      const allVs = per.refs.map(([b, r]) => passageVerses(vid, b, r));
      const hl = hlBox.checked && per.refs.length > 1, cnt = hl ? commonTokens(allVs) : null, ncol = allVs.filter(x => x && x.length).length;
      const voc = isEv && vocBox.checked, used = new Set();
      const T_ = t => voc ? vocabHL(t, used) : hl ? hlCommon(t, cnt, ncol) : t;
      const cols = per.refs.map(([b, r, loose], ci) => {
        const bk = book(b), vs = allVs[ci];
        const col = el('div', { class: 'syn-col' },
          el('div', { class: 'syn-h', style: EVC[b] ? 'border-top:4px solid ' + EVC[b] : '' }, el('div', { class: 'syn-ref', text: (loose ? '≈ ' : '') + bk.abbr + ' ' + r }), el('div', { class: 'muted', text: bk.name + (loose ? ' — parallèle éloigné' : '') })));
        if (!vs || !vs.length) col.append(el('div', { class: 'none', style: 'padding:12px', text: stat(vid, b) ? 'Passage introuvable dans cette version.' : 'Livre absent de cette version (' + ver.short + ').' }));
        else {
          let lastC = null;
          for (const { c, x } of vs) {
            const line = el('div', { class: 'syn-v' }, el('span', { class: 'syn-n', text: (c !== lastC && lastC !== null ? c + ',' : '') + x.n }));
            lastC = c;
            if (x.orig) line.append(el('span', { class: 'orig' + (isRtl(x.orig) ? ' rtl' : ''), style: 'display:block' }, T_(x.orig)), el('span', { class: 'fr', style: 'display:block;margin-top:2px', text: x.text }));
            else line.append(el('span', { class: isRtl(x.text) ? 'orig rtl' : '' }, T_(x.text)));
            if (x.orig && voc) line.lastChild.replaceWith(el('span', { class: 'fr', style: 'display:block;margin-top:2px' }, vocabHL(x.text, used)));
            col.append(line);
          }
          const first = parseRef(r)[0];
          col.append(el('div', { class: 'row', style: 'padding:8px 12px;flex-wrap:wrap' },
            el('button', { class: 'btn', style: 'padding:6px 10px;font-size:12px', onclick: () => go('#/exegese/' + b + '/' + first[0] + '/' + (first[0] === first[2] ? (first[3] === 9999 ? '' : first[1] + '-' + first[3]) : first[1] + '-200')) }, '✦ Comparer les versions'),
            el('button', { class: 'btn', style: 'padding:6px 10px;font-size:12px', onclick: () => go('#/read/' + b + '/' + vid + '/' + first[0]) }, 'Lire le chapitre')));
        }
        return col;
      });
      vocLeg.innerHTML = '';
      if (voc) { const L = [...used].map(u => u.split('|')); vocLeg.append(el('div', { class: 'card', style: 'padding:8px 12px;font-size:13px' }, el('b', { text: 'Expressions typiques repérées : ' }), L.length ? L.map(([e, lab]) => el('span', { class: 'voc-chip', style: 'border-color:' + EVC[e] }, { mt: 'Mt', mk: 'Mc', lc: 'Lc', jn: 'Jn' }[e] + ' · ' + lab)) : el('span', { class: 'muted', text: 'aucune dans ce passage.' }),
        el('div', { class: 'muted', style: 'margin-top:4px;font-size:12px', text: 'La couleur indique l\'évangéliste à qui l\'expression est propre ou chère. Quand elle apparaît dans une autre colonne, c\'est souvent un indice de dépendance ou d\'une source commune. Repérage automatique sur le français et le grec : à vérifier sur le texte.' }))); }
      box.append(el('div', { class: 'pscroll' }, el('div', { class: 'syn-grid', style: 'grid-template-columns:repeat(' + cols.length + ',minmax(' + (cols.length > 1 ? 270 : 300) + 'px,1fr))' }, cols)));
      if (cols.length > 2) box.append(el('div', { class: 'muted', style: 'margin-top:6px', text: 'Sur téléphone, faites défiler horizontalement pour voir toutes les colonnes.' }));
      const txt = [per.titre + ' (' + ver.name + ')'].concat(per.refs.map(([b, r]) => { const vs = passageVerses(vid, b, r) || []; return '\n[' + book(b).abbr + ' ' + r + ']\n' + vs.map(({ x }) => x.n + ' ' + (x.orig ? x.orig + ' / ' : '') + x.text).join('\n'); })).join('\n');
      box.append(el('div', { class: 'row', style: 'margin-top:12px;flex-wrap:wrap' }, el('button', { class: 'btn', onclick: () => share(txt, per.titre) }, ANDROID ? 'Partager la synopse' : 'Copier la synopse'),
        el('button', { class: 'btn', onclick: () => { const cols = per.refs.map(([bb, r]) => (passageVerses(vid, bb, r) || []).map(({ c, x }) => c + ',' + (x.lab || x.n) + ' ' + (x.orig ? x.orig + ' / ' : '') + x.text).join('\n')); const u8 = buildTableDocx(per.titre, 'Synopse — ' + ver.name + (per.trad ? ' — ' + TRADS[per.trad][0] : ''), per.refs.map(([bb, r]) => book(bb).abbr + ' ' + r), [cols], 'Source : ' + ver.source + '. Préparé avec Bible Comparée.'); saveBytes('Synopse - ' + per.titre.replace(/[\\/:*?"<>|«»]/g, '') + '.docx', u8, DOCX); } }, '📄 Exporter en Word')));
    }
    draw(vid);
  }

  // ---------------------------------------------------------------- guide d'utilisation
  function pageGuide() {
    setTop("Guide d'utilisation", 'Toutes les fonctions, pas à pas', true);
    const G = [
      ['home', 'L\'accueil', 'Tout part d\'ici', ['Barre de recherche : tapez une référence (« Lc 15,11-32 », « Jn 3 »), un livre, un thème ou un mot ; pour un mot, touchez « Chercher le mot dans toute la Bible ».', 'Trois boutons sur une ligne, sous la barre de recherche : « Étudier un passage » (l\'exégèse guidée), « Chercher par thème » et « Le cours d\'exégèse ».', 'Reprendre la lecture, puis les livres de la Bible rangés par grands ensembles.']],
      ['passage', 'Étudier un passage', 'Choisir sa péricope, puis « Que voulez-vous faire ? »', ['Ouvrir : accueil → « Étudier un passage », ou menu ☰, ou le bouton « Étudier » sous un verset ou sous une référence tapée.', 'Indiquez la péricope (livre, chapitre, versets) ou tapez-la : « Lc 15,11-32 ».', 'Vous arrivez sur la page du passage : le texte, le grand bouton « Faire mon exégèse pas à pas », puis tous les outils rangés comme dans le cours : lire et comparer, la Tradition et l\'Église, le monde derrière le texte, le monde dans le texte, rédiger mon travail.']],
      ['parcours', 'Les documents pour chaque étape', 'Pour chaque livre : ce qu\'il faut savoir, le cours, les commentaires, les articles', ['Ouvrir : à chaque étape de l\'exégèse pas à pas, touchez « 📚 Documents pour cette étape » ; ou, sur la page d\'un passage, la tuile « Documents du livre » ; ou, sur la page d\'un livre, « Documents pour chaque étape ».', 'Pour chaque étape (0 à 12) et pour le livre choisi : 1) ce qu\'il faut savoir sur le livre (plan, sources, histoire du texte, genres, thèmes…) ; 2) le chapitre du cours ; 3) les commentaires de référence, avec un lien pour les trouver en bibliothèque ; 4) des articles en ligne (Google Scholar, Persée, OpenEdition, Cairn) déjà réglés sur le livre et l\'étape, et pour la critique textuelle les bibliothèques de manuscrits.', 'Ne citez que ce que vous avez réellement consulté.']],
      ['parcours', 'L\'exégèse pas à pas', 'Pour celui qui n\'en a jamais fait', ['Les étapes du plan du Dr Fatchéoun, de 0 (lire et observer) à 12 (application), une par écran.', 'À chaque étape : ce qu\'il faut faire, ce que dit le cours, les outils de l\'application déjà réglés sur votre passage, et une zone pour vos notes.', '« Étape suivante » pour avancer ; les ronds numérotés permettent d\'aller à une étape ; un rond vert signale une étape où vous avez écrit.', 'À la fin : « Créer ma fiche Word » reprend toutes vos notes, aux normes ICMA.']],
      ['menu', 'Le menu ☰', 'Court et simple', ['Accueil, Étudier un passage, Chercher par thème ; Mon travail (Mon dossier, Ma fiche Word, Favoris) ; Se former (le cours, les documents de l\'Église, réviser) ; Aide (guide, mise à jour, réglages, écrire à l\'auteur).', 'Les outils d\'analyse ne sont plus dans le menu : ils apparaissent quand vous choisissez votre passage.', 'La recherche se fait directement dans la barre de l\'accueil.']],
      ['cours', 'Le cours d\'exégèse', 'La méthodologie biblique en leçons', ['Ouvrir : accueil ou menu ☰ → Se former → « Le cours d\'exégèse ».', 'Les parties du cours du Dr Fatchéoun : pourquoi l\'exégèse, son histoire, critique textuelle, des sources, des formes, le monde dans le texte, l\'analyse narrative, les livres du cours, le plan officiel du travail, la feuille de route, l\'examen, le glossaire, la bibliographie.', 'Partie 13 : les documents de l\'Église (Providentissimus Deus, Divino afflante Spiritu, Dei Verbum, Catéchisme, CBP 1993, Verbum Domini), avec les liens vers vatican.va.']],
      ['themes', 'Chercher par thème', 'Les passages sur un sujet', ['Personnages : tapez par exemple « souffrance de saint Paul », « prière de Jésus » ou « reniement de Pierre » : l\'application trouve le personnage et le sujet, et donne tous les passages dans l\'ordre de la Bible. Plus de 50 personnages (Abraham, Moïse, David, les prophètes, Marie, les apôtres…), classés par sujet : souffrances, prières, vocation, miracles, mission, vertus, fautes, mort, visions, famille, prophéties.', 'Ouvrir : accueil → « Chercher par thème », ou tapez un sujet dans la barre de recherche (pardon, prière, pauvres…) : les thèmes correspondants s\'affichent.', 'Plus de 200 thèmes rangés par grands ensembles : Dieu, le Christ, l\'Esprit Saint, l\'Église et les sacrements, le salut, la prière, la Parole et l\'Alliance, les vertus, le péché, les fins dernières, la société, les personnages, les lieux.', 'Chaque thème donne ses passages avec leur texte ; touchez un passage pour l\'étudier.', 'Source : Nave\'s Topical Bible (index thématique classique, domaine public).']],
      ['peres', 'Les Pères de l\'Église (comme Clerus)', 'La Tradition, verset par verset', ['Ouvrir : sur la page d\'un passage → « Les Pères de l\'Église », ou sous un verset → « 🕊️ Les Pères ».', 'Pour chaque verset : saint Augustin, saint Jean Chrysostome, saint Jérôme, saint Ambroise, saint Thomas d\'Aquin (Chaîne d\'or), saint Bède… avec l\'œuvre citée.', 'Les extraits sont dans la traduction anglaise du domaine public : « Traduire » les ouvre en français (Internet), « Source » donne l\'œuvre entière, « Copier » les met dans votre travail.']],
      ['eglise', 'L\'Église et ce passage', 'Documents, homélies, articles', ['Ouvrir : page du passage → « Documents, homélies, articles », ou sous un verset → « ⛪ L\'Église ».', 'Six recherches prêtes : le Catéchisme, les documents officiels du Saint-Siège, les homélies et messages des papes, Biblia Clerus, les articles scientifiques (Google Scholar), la liturgie (AELF).', 'Elles s\'ouvrent dans le navigateur (Internet) et trouvent les pages où votre passage est cité.']],
      ['maj', 'Mise à jour', 'Installer la dernière édition', ['À chaque ouverture (connexion Internet), l\'application vérifie s\'il existe une nouvelle édition : un bandeau « Nouvelle mise à jour disponible » s\'affiche et un point rouge apparaît sur le menu ☰.', 'Un clic sur « Installer » suffit : la mise à jour se télécharge et s\'applique aussitôt, sur Android comme sur Windows, sans réinstaller l\'application. Vous pouvez aussi passer par menu ☰ → Aide → « Mise à jour ».', 'Rarement, une édition demande une nouvelle installation complète : l\'application vous le dit.', 'Sécurité : si une mise à jour empêchait l\'application de démarrer, elle est annulée automatiquement à l\'ouverture suivante.', 'Vos notes, favoris et réglages sont conservés.']],

      ['motscles', 'Mots-clés et notes verset par verset', 'L\'hébreu et le grec traduits', ['Mots-clés du passage dans la langue originale, translittérés et traduits en français ; touchez-en un pour voir tous ses emplois.', 'Notes exégétiques verset par verset (avec sources) et toutes les notes de la TOB sur le passage.']],
      ['biblio', 'Commentaires et bibliographie', 'Lire les spécialistes', ['Ouvrir : menu ☰ → Se former → « Le cours d\'exégèse » → « Commentaires par livre ».', 'Pour chaque livre, les grands commentaires avec leur référence complète et un lien « Trouver en bibliothèque ».', 'Ressources libres (domaine public) : Fillion, Vigouroux, Calmet, Keil-Delitzsch ; liens vers les commentaires en ligne et Sefaria.']],
      ['book', 'Ouvrir un livre', 'La présentation avant la lecture', ['Fiche du livre : auteur, date, contexte historique, personnages, lieux.', 'Liens : carte des lieux et situation dans la chronologie ; introduction de la TOB.', 'Lecture : choisissez ensuite une version et un chapitre.']],
      ['read', 'Lire un chapitre', 'Le cœur de l\'application', ['Version : changez-la en haut ; glissez à gauche ou à droite pour changer de chapitre.', 'Toucher un verset : surligner, favori, note, copier, comparer, mot à mot, variantes, concordance, mémoriser, projeter.', 'Bandeaux : ≈ signale un écho (texte retrouvé ailleurs), 📜 une citation de l\'Ancien Testament.', 'Outils : écouter, mode lecture, carte, fiche d\'exégèse, structure, projeter.']],
      ['search', 'Rechercher', 'Un mot, une expression', ['Version et étendue : toute la Bible, un Testament ou un livre.', 'Options : mot entier ; les accents sont ignorés.', 'Résultat : touchez un verset pour le lire dans son contexte.']],
      ['exeg', 'Mode exégèse', 'Comparer les versions', ['Passage : livre, chapitre, versets ; cochez les versions voulues.', 'Comparer : chaque verset s\'affiche dans toutes les versions ; le formulaire se replie et l\'écran se place sur les résultats.', 'Affichage : versions empilées ou en colonnes (tableau) ; « Copier le résultat » pour un travail.']],
      ['analyse', 'Mot à mot', 'Grec et hébreu analysés', ['Ouvrir : depuis un verset, « 🔍 Mot à mot ».', 'Chaque mot : forme, lemme, analyse grammaticale, numéro Strong, définition.', 'Occurrences : tous les emplois du mot dans la Bible.']],
      ['synlist', 'La synopse', 'Toute la Bible en parallèles', ['Péricopes : évangiles, doublets internes, Pentateuque, Samuel-Rois / Chroniques, citations.', 'Traditions : triple, double (Q), propre à Mt, Mc, Lc ou Jn.', 'Filtres : par tradition, « + Jean », « ≈ Échos et résumés ».']],
      ['synview', 'Une péricope en synopse', 'Colonnes côte à côte', ['Colonnes : les textes parallèles côte à côte.', 'Mots communs : à surligner pour voir l\'accord entre les évangiles.', 'Écho : l\'encadré ≈ signale un texte retrouvé ailleurs (ex. Emmaüs résumé en Mc 16,12-13).', 'Fiche : bouton 📝 pour générer la fiche d\'exégèse de la péricope.']],
      ['voc', 'Vocabulaire caractéristique', 'Le style de chaque évangéliste', ['Activer : cochez « Vocabulaire caractéristique » dans une péricope.', 'Couleurs : Mt vert, Mc gris-bleu, Lc orange, Jn rose.', 'Exemples : « royaume des cieux » (Mt), « aussitôt » (Mc), prière et joie (Lc), « Je suis » (Jn).']],
      ['dss', 'Manuscrits de Qumrân et plus anciens manuscrits grecs', 'Les témoins les plus anciens, pour toute la Bible', ['Ancien Testament : chaque rouleau biblique de la mer Morte est comparé mot à mot au texte massorétique (lettres réellement conservées seulement) ; plus, moins, leçons différentes, orthographe, chaque mot traduit.', 'Nouveau Testament : papyrus et grands codex antérieurs à 400 (𝔓66, 𝔓75, Sinaïticus, Vaticanus…) comparés au texte critique ; versets absents signalés (ex. Mc 16,9-20 ; Jn 7,53-8,11).', 'Sources : Abegg-Bowley-Cook (ETCBC) et Center for New Testament Restoration.']],
      ['intro', 'Introduction exégétique de chaque livre', 'Tout savoir sur un livre', ['Pour les 73 livres : plan, genres et formes, sources et formation, auteur-date-milieu, histoire du texte, questions disputées, thèmes, apports de chaque méthode, réception.', 'Ouvrir : menu ☰ → Se former → « Le cours d\'exégèse » → « Outils pour étudier », ou depuis la page d\'un livre ; reprise dans les étapes de l\'exégèse pas à pas.']],
      ['critx', 'Critique textuelle : l\'apparat détaillé', 'Chaque mot étranger traduit', ['Pour chaque lieu variant : le mot hébreu, sa translittération et sa traduction ; les leçons du texte massorétique (TM), de la Septante (LXX) et de la Vulgate (Vg), chacune traduite.', 'Pour tous les livres : les grands lieux variants rédigés et commentés (leçons vérifiées dans les témoins), et un commentaire automatique pour chaque autre variante (Qumrân, manuscrits grecs, apparat de la SBLGNT, ketiv/qeré). Exemple très détaillé : Ne 6,1-19.']],
      ['temoins', 'Les trois grands témoins', 'Hébreu, grec, latin traduits', ['Verset par verset : le texte massorétique, la Septante et la Vulgate, chacun avec sa traduction française.', '⚑ signale une différence de longueur notable entre l\'hébreu et la Septante (indice automatique à vérifier).', 'Ketiv/qeré et variantes du NT traduits mot à mot.']],
      ['crit', 'Critique textuelle', 'Variantes et fautes de copie', ['Nouveau Testament : apparat de la SBLGNT (Westcott-Hort, Tregelles, NA28, texte byzantin).', 'Ancien Testament : ketiv et qeré du texte massorétique, notes de la TOB.', 'Fautes de copie : haplographie, dittographie, homéotéleute… avec les critères de choix.']],
      ['critiques', 'Les critiques', 'Une page par méthode, pour votre passage', ['Ouvrir : page de votre passage → « Le monde derrière le texte » (critique textuelle, des sources, rédactionnelle, genre littéraire, contexte historique, traditions) ou « Le monde dans le texte » (délimitation et structure, analyse narrative, rhétorique, mots-clés, intertextualité).', 'Données calculées : doublets et ruptures, noms divins YHWH / Elohim, formules typiques, synopse avec les mots propres à chaque évangéliste, lieux et personnages, temps et dialogues, correspondances en miroir (chiasme).', 'Chaque page rappelle la méthode du cours (objectif, étapes, questions, limites) et garde vos notes.']],
      ['techniques', 'Techniques d\'explication du texte', 'Intertextualité, mots-clés, figures…', ['Ouvrir : page de votre passage (mots-clés, intertextualité) ou à l\'étape 10 du pas à pas.', 'Huit techniques : intertextualité, mots-clés, champs lexicaux, grammaire, contexte, figures de style, typologie, conclusion théologique ; chacune avec définition, étapes, exemple et piège à éviter.']],
      ['fautes', 'Fautes des copistes et critères', 'Se former à la critique textuelle', ['Fautes des copistes : 17 types en trois familles — fautes involontaires (rouge), modifications volontaires (orange), ce qui n\'est pas une faute (vert) — avec définition, repérage, exemple classique et exemples de l\'application à toucher.', 'Choisir entre deux leçons : la démarche en six étapes, critères externes (âge, qualité, familles de textes) et internes (lectio difficilior, lectio brevior, style de l\'auteur), particularités de l\'AT et du NT, exemples travaillés.', 'Dans chaque apparat, un diagnostic coloré indique clairement la faute — ou qu\'il n\'y en a pas.']],
      ['cit', 'Citations de l\'AT dans le NT', 'La citation et sa source', ['Ouvrir : menu ☰ → Se former → « Le cours d\'exégèse » → « Citations AT → NT », ou sur la page de votre passage → « Intertextualité ».', 'Quatre textes : grec du NT, hébreu, Septante, français.', 'Surlignage : les mots grecs communs au NT et à la Septante.', 'Badge : suit la Septante, suit l\'hébreu, composite ou libre.']],
      ['struct', 'Structure littéraire', 'Répétitions, inclusion, chiasme', ['Langue : sur le français ou sur l\'original (lemmes grecs, racines hébraïques).', 'Carte des répétitions : les mots répétés verset par verset.', 'Indices : inclusion, reprises en miroir, mots-crochets.']],
      ['fiche', 'Fiche d\'exégèse (Word)', 'Un plan prêt à compléter', ['En 4 étapes : passage, méthode, options, page de titre ; puis « Aperçu » pour relire à l\'écran avant de télécharger.', 'Méthode : plan ICMA, méthode générale, méthode du Dr Fatchéoun ou l\'une des 15 méthodes de la Commission biblique.', 'Options : fiche guidée (conseils en gris, à effacer) ou épurée ; vos notes du Labo intégrées ; sommaire automatique ; versions françaises au choix.', 'Normes ICMA : notes de bas de page, « Idem. », pas de « Cf. » devant le Magistère ; les parties à rédiger sont surlignées en jaune.']],
      ['labo', 'Le Labo : mon dossier', 'Votre carnet de travail', ['Mon dossier : le Labo est votre espace de travail. Choisissez la méthode (générale ou Dr Fatchéoun), indiquez votre passage, ouvrez chaque étape et écrivez vos notes.', 'Avancement : la barre indique combien d\'étapes sont remplies.', 'Export : « Fiche Word avec mes notes » place vos notes dans la fiche ; dossier aussi en texte ou en Word.', 'Ressources : méthodes, genres littéraires, glossaire et commentaires sont dans menu ☰ → Se former → « Le cours d\'exégèse » → « Outils pour étudier ».']],
      ['histoire', 'Histoire de l\'exégèse', 'Un cours complet', ['Ouvrir : menu ☰ → Se former → « Le cours d\'exégèse » → « Histoire de l\'exégèse ».', 'Contenu : définition, sens de l\'Écriture, histoire de l\'Antiquité à nos jours, méthodes, étapes, instruments, chronologie.', 'Lecture : sommaire cliquable, mots-clés en gras, encadrés « À retenir ».']],
      ['atlas', 'L\'atlas biblique', 'Lieux et cartes historiques', ['Ouvrir : sur la page de votre passage → « Carte », ou menu ☰ → Se former → « Le cours d\'exégèse » → « Atlas biblique ».', 'Cartes : patriarches, Exode, tribus, royaumes, empires, temps de Jésus, voyages de Paul…', 'Zoom : boutons + et −, molette ou deux doigts ; glissez pour vous déplacer.', 'Lieu : touchez un point pour voir le site actuel, le degré de certitude et les versets.', 'Image : téléchargez la carte en PNG ou SVG pour un exposé.']],
      ['itin', 'Carte animée', 'Les déplacements de Jésus', ['Évangile : choisissez Mt, Mc, Lc ou Jn.', 'Lecture : le trajet se dessine étape par étape, avec le verset de chaque étape.']],
      ['chrono', 'Chronologie', 'Situer les livres et les événements', ['Ouvrir : menu ☰ → Se former → « Le cours d\'exégèse » → « Chronologie ».', 'Frise : des origines à l\'Église naissante, dates approximatives.', 'Lien : touchez un événement pour lire le passage.']],
      ['memo', 'Mémoriser', 'Répétition espacée', ['Ajouter : touchez un verset puis « 🧠 Mémoriser », ou ajoutez les 25 versets classiques.', 'Réviser : récitez, affichez, puis « Je savais » ou « À revoir ».', 'Texte à trous : pour s\'entraîner.']],
      ['proj', 'Projeter en classe', 'Mode présentation', ['Lancer : bouton 📽 Projeter en lecture ou sur un verset.', 'Avancer : flèches du clavier, espace, ou toucher à droite / à gauche ; Échap pour quitter.', 'Deux versions : une seconde version peut s\'afficher sous la première.']],
      ['zoom', 'Zoom et réglages', 'Adapter l\'affichage', ['Zoom : menu ☰ → Réglages → Zoom ; agrandir l\'écran entier ou seulement le texte biblique.', 'Raccourcis : sur Android, écartez deux doigts ; sur Windows, Ctrl + / Ctrl − / Ctrl 0.', 'Réglages : thème (sombre, clair, sépia), taille du texte, sauvegarde et restauration de vos notes.']],
      ['help', 'La bulle d\'aide', 'Toujours en bas à droite', ['Contenu : guide d\'utilisation, visite guidée, écrire à l\'auteur.', 'Discrète : elle se cache pendant la lecture d\'un chapitre et en projection.']],
      ['contact', 'Écrire à l\'auteur', 'Sans quitter l\'application', ['Formulaire : votre adresse, l\'objet, votre message, puis « Envoyer ».', 'Hors ligne : le message est gardé et part automatiquement plus tard.']]];
    const v = view();
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'tt', text: 'Bienvenue dans Bible Comparée' }),
      el('div', { class: 'p', style: 'margin-top:6px', text: NV + ' versions de la Bible, des langues originales aux grandes traductions françaises, et un laboratoire d\'exégèse complet. Tout fonctionne sans connexion (sauf l\'envoi de messages et les liens vers des sites).' }),
      el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin-top:10px' }, el('button', { class: 'btn sm primary', onclick: () => tour(true) }, '▶ Visite guidée'), el('button', { class: 'btn sm', onclick: () => go('#/histoire') }, '🏛 Histoire de l\'exégèse'), el('button', { class: 'btn sm', onclick: () => go('#/sources') }, 'ⓘ Sources'))));
    const toc = el('div', { class: 'card course-toc' }, el('div', { class: 'label', style: 'margin-top:0', text: 'SOMMAIRE' }));
    const ol = el('ol'); toc.append(ol); v.append(toc);
    const secs = [];
    G.forEach(([img, t, sub, pts], i) => {
      const s2 = el('div', { class: 'card guide-sec' },
        el('div', { class: 'guide-k', text: sub.toUpperCase() }), el('div', { class: 'guide-t', text: (i + 1) + '. ' + t }),
        el('div', { class: 'guide-body' }, el('ul', { class: 'bul' }, pts.map(p => el('li', null, ...kvNode(p)))),
          el('img', { class: 'guide-img', src: 'img/guide/' + img + '.jpg', loading: 'lazy', alt: t, title: 'Agrandir', onclick: e => { const ov = el('div', { class: 'img-zoom', onclick: () => ov.remove() }, el('img', { src: e.target.src })); document.body.append(ov); } })));
      secs.push(s2); v.append(s2);
      ol.append(el('li', null, el('a', { href: '#', onclick: e => { e.preventDefault(); scrollToEl(s2, 8); } }, t)));
    });
    v.append(el('div', { class: 'card' }, el('div', { class: 'guide-t', text: 'Les ' + NV + ' versions' }), el('ol', { class: 'bul' }, VERSIONS.map(x => el('li', null, el('b', { class: 'kw', text: x.name }), ' : ' + x.source)))),
      el('div', { class: 'card' }, el('div', { class: 'guide-t', text: 'Conseils' }), bullets(['Lire d\'abord : lisez le texte vous-même, dans plusieurs versions, avant les commentaires.', 'Commentaires en ligne : ils sont de confessions et de niveaux différents ; vérifiez l\'auteur.', 'Sauvegarde : vos notes restent sur l\'appareil ; exportez-les dans ⚙ Réglages avant de changer d\'appareil.'])),
      el('div', { class: 'signature footer-sign', text: SIGN }));
  }
  // ================================================================ lacunes signalées
  const GAPS = window.BC_GAPS || [];
  const vsIn = (spec, n) => { if (!spec || /tout|prologue/.test(spec)) return true; return spec.split(/[,;]/).some(p => { const [a, b] = p.split('-').map(Number); return b ? n >= a && n <= b : n === a; }); };
  function gapsFor(vid, bid, ch) { return GAPS.filter(g => (g.v === vid || g.v === '*') && g.b === bid && g.c === ch); }
  function gapFor(vid, bid, ch, n) { return GAPS.find(g => (g.v === vid || g.v === '*') && g.b === bid && g.c === ch && vsIn(g.vs, n)); }
  function gapBox(g) {
    const b = book(g.b);
    const ref = b.abbr + (g.c ? ' ' + g.c : '') + (g.vs && !/tout|prologue/.test(g.vs) ? ',' + g.vs : '');
    return el('div', { class: 'gap-note' }, el('b', { text: (g.crit ? 'Critique textuelle — ' : 'Lacune signalée — ') + ref + ' : ' }), g.m);
  }
  function missingChapters(vid, bid) {
    const have = new Set((stat(vid, bid) || []).map(x => x[0]));
    return GAPS.filter(g => g.v === vid && g.b === bid && g.c && /tout/.test(g.vs) && !have.has(g.c)).map(g => g.c);
  }

  // ================================================================ réglages (taille du texte, thème)
  const PREF = { ts: parseFloat(store('ts')) || 1, ui: parseFloat(store('ui')) || 1, theme: store('theme') || 'dark' };
  function applyPrefs() {
    document.documentElement.style.setProperty('--ts', PREF.ts);
    document.body.classList.toggle('light', PREF.theme === 'light');
    document.body.classList.toggle('sepia', PREF.theme === 'sepia');
    document.documentElement.classList.toggle('light', PREF.theme === 'light');
    document.documentElement.classList.toggle('sepia', PREF.theme === 'sepia');
    document.getElementById('app').style.zoom = PREF.ui === 1 ? '' : PREF.ui;
  }
  applyPrefs();
  // ---- zoom rapide (accessible partout depuis la barre du haut)
  function zoomPanel() {
    const old = document.getElementById('zoomPanel'); if (old) { old.remove(); return; }
    const pct = x => Math.round(x * 100) + ' %';
    const row = (lab, key, min, max) => {
      const val = el('b', { style: 'min-width:58px;text-align:center', text: pct(PREF[key]) });
      const set = x => { PREF[key] = Math.round(Math.min(max, Math.max(min, x)) * 100) / 100; store(key, PREF[key]); val.textContent = pct(PREF[key]); applyPrefs(); };
      return el('div', { class: 'row', style: 'align-items:center;gap:8px;margin:6px 0' }, el('span', { style: 'flex:1', text: lab }),
        el('button', { class: 'btn sm', style: 'width:42px;font-size:18px', onclick: () => set(PREF[key] - 0.1) }, 'A−'), val,
        el('button', { class: 'btn sm', style: 'width:42px;font-size:18px', onclick: () => set(PREF[key] + 0.1) }, 'A+'));
    };
    const p = el('div', { id: 'zoomPanel', class: 'zoom-panel' }, el('div', { class: 'tt', text: 'Zoom' }),
      row('Écran entier', 'ui', 0.7, 2), row('Texte biblique', 'ts', 0.8, 2.2),
      el('div', { class: 'row', style: 'gap:6px;margin-top:6px' }, el('button', { class: 'btn sm', onclick: () => { PREF.ui = 1; PREF.ts = 1; store('ui', 1); store('ts', 1); applyPrefs(); p.remove(); } }, 'Réinitialiser'), el('button', { class: 'btn sm primary', onclick: () => p.remove() }, 'Fermer')),
      el('div', { class: 'muted', style: 'margin-top:6px;font-size:12px', text: ANDROID ? 'Vous pouvez aussi écarter deux doigts pour agrandir l\'écran.' : 'Raccourcis : Ctrl + / Ctrl − / Ctrl 0, ou Ctrl + molette.' }));
    document.body.append(p);
  }
  // ---- menu latéral (remplace les boutons de la barre du haut)
  const MENU = [['', 0, [['home', 'Accueil', 'Lire la Bible, chercher un passage', '#/'], ['parcours', 'Étudier un passage', 'Choisir ma péricope et faire mon exégèse', '#/etudier'], ['themes', 'Chercher par thème', 'Les passages sur un sujet : pardon, prière…', '#/themes']]],
    ['Mon travail', 0, [['labo', 'Mon dossier', 'Mes notes, étape par étape', '#/labo'], ['fiche', 'Ma fiche Word', 'Document aux normes ICMA', '#/fiche'], ['favoris', 'Favoris et notes', 'Mes versets marqués', '#/favoris']]],
    ['Se former', 0, [['cours', 'Le cours d\'exégèse', 'L\'exégèse, son histoire, les méthodes, l\'examen', '#/cours'], ['docs', 'Documents de l\'Église', 'Dei Verbum, Divino afflante Spiritu, CBP 1993…', '#/cours/14'], ['quiz', 'Réviser', 'Quiz et mémorisation de versets', '#/quiz']]],
    ['Aide', 0, [['guide', 'Guide d\'utilisation', 'Toutes les fonctions expliquées', '#/guide'], ['maj', 'Mise à jour', 'Installer la dernière édition', '#/maj'], ['reglages', 'Réglages', 'Thème, taille du texte, zoom, sauvegarde', '#/reglages'], ['contact', 'Écrire à l\'auteur', 'Une question, une idée ?', '#/contact']]]];
  function toggleMenu(force) {
    let d = document.getElementById('sideMenu');
    if (d && force !== true) { d.classList.remove('open'); setTimeout(() => d.remove(), 180); return; }
    if (d) return;
    const cur = location.hash.split('/').slice(0, location.hash.startsWith('#/m/') ? 3 : 2).join('/') || '#/';
    d = el('div', { id: 'sideMenu', class: 'side-menu' });
    const cp = CURP.get(), PASSK = ['parcours', 'exegese', 'synopse', 'critique', 'structure', 'fiche', 'atlas'];
    const panel = el('nav', { class: 'side-panel' }, el('div', { class: 'side-head' }, el('img', { src: 'img/logo.png', class: 'top-logo' }), el('div', null, el('b', { text: 'Bible Comparée' }), el('div', { class: 'muted', style: 'font-size:12px', text: 'Menu' })), el('button', { class: 'nav-btn', title: 'Fermer', onclick: () => toggleMenu() }, '✕')),
      cp ? el('div', { class: 'side-cur' }, el('div', { class: 'grow' }, el('div', { class: 'muted', style: 'font-size:11px;letter-spacing:1px', text: 'PASSAGE EN COURS' }), el('b', { text: book(cp.b).name + ' ' + cp.c + (cp.vr ? ',' + cp.vr : '') })),
        el('button', { class: 'btn sm', onclick: e => { e.stopPropagation(); toggleMenu(); go(pRoute(cp)); } }, 'Ouvrir'), el('button', { class: 'btn sm', title: 'Oublier ce passage', onclick: e => { e.stopPropagation(); CURP.clear(); toggleMenu(); setTimeout(() => toggleMenu(true), 200); } }, '✕')) : null,
      MENU.map(([g, numbered, items]) => el('div', { class: 'side-group' }, g ? el('div', { class: 'side-gt', text: g.toUpperCase() + (numbered ? ' — dans l\'ordre' : '') }) : null,
        items.map(([ic, lab, desc, to], i) => el('button', { class: 'side-item' + (to === cur ? ' on' : ''), 'data-k': lab + ' ' + desc, onclick: e => { e.stopPropagation(); toggleMenu(); const k = to.slice(2); if (to === 'zoom') setTimeout(zoomPanel, 200); else if (to === 'tour') setTimeout(() => tour(true), 200); else if (cp && PASSK.includes(k)) goCurp(k); else if (cp && k.startsWith('m/')) go('#/' + k + '/' + cp.b + '/' + cp.c + '/' + (cp.vr || '')); else if (cp && k === 'intro') go('#/intro/' + cp.b); else go(to); } },
          el('span', { class: 'side-ic' }, icoC(ic), numbered && i > 0 ? el('span', { class: 'side-num', text: i }) : null),
          el('span', { class: 'side-txt' }, el('span', { class: 'side-lab', text: lab }), el('span', { class: 'side-desc', text: desc })),
          cp && (PASSK.includes(to.slice(2)) || to.startsWith('#/m/')) ? el('span', { class: 'side-tag', text: cp.label }) : null)))),
      el('div', { class: 'side-foot', text: 'Powered by Frère Amour de Marie, fdp' }));
    d.append(panel); d.addEventListener('click', e => { if (e.target === d) toggleMenu(); });
    document.body.append(d); requestAnimationFrame(() => d.classList.add('open'));
  }
  document.getElementById('menuBtn').addEventListener('click', e => { e.stopPropagation(); toggleMenu(); });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!document.getElementById('sideMenu')) toggleMenu(true); setTimeout(() => { const i = document.querySelector('.side-find input'); if (i) i.focus(); }, 60); } });
  helpBubble();
  try { if (window.BC_OV_BUILD) localStorage.setItem('bc_ov_started', String(window.BC_OV_BUILD)); } catch (e) {}
  setTimeout(() => { try { autoUpdateCheck(); } catch (e) {} }, 4000); setInterval(() => { try { if (!UPD_NEW) autoUpdateCheck(); } catch (e) {} }, 6 * 3600000);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('sideMenu')) { e.stopImmediatePropagation(); toggleMenu(); } }, true);
  document.addEventListener('click', e => { const p = document.getElementById('zoomPanel'); if (p && !p.contains(e.target)) p.remove(); });
  const BACKUP_KEYS = k => /^(note_|marks|plan_|dossier_|ts$|ui$|theme$|method$|synver$|synhl$|readver$)/.test(k);
  function backupData() {
    const o = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('bc_') && BACKUP_KEYS(k.slice(3))) o[k.slice(3)] = localStorage.getItem(k); } } catch (e) { Object.assign(o, store_); }
    return JSON.stringify({ app: 'Bible Comparée', version: 2, date: new Date().toISOString(), data: o });
  }
  function pageSettings() {
    setTop('Réglages', 'Affichage et sauvegarde de vos données', true);
    const v = view();
    v.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin-bottom:10px' }, el('button', { class: 'btn sm', onclick: e => { e.stopPropagation(); zoomPanel(); } }, ico('zoom', 16), ' Zoom de l\'écran'), el('button', { class: 'btn sm', onclick: () => tour(true) }, ico('tour', 16), ' Visite guidée'), el('button', { class: 'btn sm', onclick: () => go('#/sources') }, ico('sources', 16), ' Sources des textes'), el('button', { class: 'btn sm', onclick: () => go('#/plan') }, ico('plan', 16), ' Plan de lecture'), el('button', { class: 'btn sm', onclick: () => go('#/memo') }, ico('memo', 16), ' Mémoriser des versets'), el('button', { class: 'btn sm', onclick: () => go('#/recherche') }, ico('recherche', 16), ' Recherche avancée')));
    const prev = el('div', { class: 'verse' }, el('div', { class: 'vnum', text: '1' }),
      el('div', { class: 'orig rtl', text: 'בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם וְאֵ֥ת הָאָֽרֶץ׃' }),
      el('div', { class: 'fr', text: 'Au commencement, Dieu créa le ciel et la terre.' }));
    const pct = x => Math.round(x * 100) + ' %';
    const tsLab = el('span', { text: pct(PREF.ts) }), uiLab = el('span', { text: pct(PREF.ui) });
    const ts = el('input', { type: 'range', class: 'range', min: 0.8, max: 2.2, step: 0.05, value: PREF.ts });
    const ui = el('input', { type: 'range', class: 'range', min: 0.7, max: 2, step: 0.05, value: PREF.ui });
    ts.addEventListener('input', () => { PREF.ts = +ts.value; store('ts', PREF.ts); tsLab.textContent = pct(PREF.ts); applyPrefs(); });
    ui.addEventListener('change', () => { PREF.ui = +ui.value; store('ui', PREF.ui); uiLab.textContent = pct(PREF.ui); applyPrefs(); });
    const themes = [['dark', 'Sombre (nuit)'], ['light', 'Clair'], ['sepia', 'Sépia (papier)']];
    const seg = el('div', { class: 'seg' }, themes.map(([id, t]) => el('button', { class: 'btn' + (PREF.theme === id ? ' primary' : ''), onclick: () => { PREF.theme = id; store('theme', id); applyPrefs(); route(); } }, t)));
    const ta = el('textarea', { class: 'field', rows: 4, placeholder: 'Collez ici une sauvegarde pour la restaurer…' });
    v.append(
      el('div', { class: 'card gold' }, el('div', { class: 'label', style: 'margin-top:0', text: 'TAILLE DU TEXTE BIBLIQUE — ' }, tsLab), ts,
        el('div', { class: 'label', text: 'TAILLE DE L\'INTERFACE — ' }, uiLab), ui,
        el('div', { class: 'label', text: 'THÈME' }), seg,
        el('div', { class: 'label', text: 'APERÇU' }), prev),
      el('div', { class: 'card' }, el('div', { class: 'tt', text: 'Sauvegarder mes données' }),
        el('div', { class: 'p', style: 'margin:6px 0', text: 'Vos notes du Labo, surlignages, favoris, notes de versets et votre plan de lecture sont enregistrés sur cet appareil. Faites régulièrement une sauvegarde : elle permet aussi de transférer vos données du téléphone vers le PC (et inversement).' }),
        el('div', { class: 'row', style: 'flex-wrap:wrap' },
          el('button', { class: 'btn primary', onclick: () => share(backupData(), 'Sauvegarde Bible Comparée') }, ANDROID ? 'Partager la sauvegarde' : 'Copier la sauvegarde'),
          ANDROID && ANDROID.saveFile ? el('button', { class: 'btn', onclick: () => saveBytes('Sauvegarde-BibleComparee.json', new TextEncoder().encode(backupData()), 'application/json') }, 'Enregistrer en fichier')
            : el('button', { class: 'btn', onclick: () => saveBytes('Sauvegarde-BibleComparee.json', new TextEncoder().encode(backupData()), 'application/json') }, 'Enregistrer en fichier')),
        el('div', { class: 'label', text: 'RESTAURER' }), ta,
        el('button', { class: 'btn', style: 'margin-top:8px', onclick: () => {
          try {
            const o = JSON.parse(ta.value.trim()); if (!o || !o.data) throw 0;
            let n = 0; for (const k in o.data) if (BACKUP_KEYS(k)) { store(k, o.data[k]); n++; }
            toast(n + ' élément(s) restauré(s).'); ta.value = '';
            PREF.ts = parseFloat(store('ts')) || 1; PREF.ui = parseFloat(store('ui')) || 1; PREF.theme = store('theme') || 'dark'; applyPrefs();
          } catch (e) { toast('Sauvegarde illisible : collez le texte complet.'); }
        } }, 'Restaurer cette sauvegarde')),
      el('div', { class: 'signature footer-sign', text: SIGN }));
  }

  // ================================================================ notes des éditions (TOB, liturgique) et introductions TOB
  const NOTEV = ['tob', 'liturgique'];
  const notesD = {};
  window.BC_NOTES = (vid, bid, d) => { notesD[vid + '/' + bid] = d; };
  window.BC_TOBINTRO = d => { window._tobIntro = d; };
  function loadNotes(vid, bid) { return loadScript('data/n/' + vid + '/' + bid + '.js', () => notesD[vid + '/' + bid]).then(() => notesD[vid + '/' + bid] || null); }
  function loadTobIntro() { return loadScript('data/n/tob_intro.js', () => window._tobIntro).then(() => window._tobIntro || null); }

  // ================================================================ surlignages, favoris, notes de versets
  function marks() { try { return JSON.parse(store('marks') || '{}'); } catch (e) { return {}; } }
  function saveMarks(m) { store('marks', JSON.stringify(m)); }
  const mkey = (bid, ch, n) => bid + '.' + ch + '.' + n;
  function applyMark(box, m) {
    box.classList.remove('m-y', 'm-g', 'm-b', 'm-r');
    box.querySelectorAll('.vmark,.vnote').forEach(x => x.remove());
    if (!m) return;
    if (m.c) box.classList.add('m-' + m.c);
    if (m.fav || m.note) box.append(el('div', { class: 'vmark', text: (m.fav ? '★' : '') + (m.note ? ' ✎' : '') }));
    if (m.note) box.append(el('div', { class: 'vnote', text: m.note }));
  }
  function verseActions(bid, vid, ch, x, box, host) {
    host.innerHTML = '';
    const key = mkey(bid, ch, x.n);
    const get = () => marks()[key];
    const upd = f => { const all = marks(); const m = Object.assign({ v: vid, t: Date.now() }, all[key] || {}); f(m); if (!m.c && !m.fav && !(m.note || '').trim()) delete all[key]; else all[key] = m; saveMarks(all); applyMark(box, all[key]); };
    const b = book(bid), ver = version(vid);
    const noteArea = el('textarea', { class: 'field hidden', rows: 3, placeholder: 'Votre note sur ce verset…', style: 'flex-basis:100%' });
    noteArea.value = (get() || {}).note || '';
    noteArea.addEventListener('input', () => upd(m => { m.note = noteArea.value; }));
    const concBox = el('div', { class: 'hidden', style: 'flex-basis:100%' }, el('div', { class: 'muted', text: 'Touchez un mot pour voir tous ses emplois dans cette version :' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px;margin-top:4px' }, [...new Set((x.text || '').split(/[^\p{L}'’-]+/u).filter(w => w.length > 2))].map(w => el('button', { class: 'btn sm', onclick: () => { SRCH.q = w.replace(/^[ldjmtsnc]['’]/i, ''); SRCH.vid = vid; SRCH.whole = true; SRCH.scope = 'all'; SRCH.res = null; SRCH.auto = true; go('#/recherche'); } }, w))));
    const bar = el('div', { class: 'vbar' },
      el('span', { class: 'muted', style: 'font-weight:bold;color:var(--gold)', text: b.abbr + ' ' + ch + ',' + x.n }),
      ['y', 'g', 'b', 'r'].map(c => el('span', { class: 'sw ' + c, title: 'Surligner', onclick: () => upd(m => { m.c = m.c === c ? '' : c; }) })),
      el('span', { class: 'sw x', title: 'Effacer le surlignage', text: '✕', onclick: () => upd(m => { m.c = ''; }) }),
      el('button', { class: 'btn sm', onclick: () => upd(m => { m.fav = !m.fav; }) }, '★ Favori'),
      el('button', { class: 'btn sm', onclick: () => { noteArea.classList.toggle('hidden'); if (!noteArea.classList.contains('hidden')) noteArea.focus(); } }, '✎ Note'),
      el('button', { class: 'btn sm', onclick: () => copy(b.name + ' ' + ch + ',' + x.n + ' (' + ver.name + ')\n' + (x.orig ? x.orig + '\n' : '') + x.text) }, 'Copier'),
      el('button', { class: 'btn sm primary', onclick: () => go('#/p/' + bid + '/' + ch + '/' + x.n) }, 'Étudier'),
      el('button', { class: 'btn sm', onclick: () => go('#/peres/' + bid + '/' + ch + '/' + x.n) }, '🕊️ Les Pères'),
      el('button', { class: 'btn sm', onclick: () => go('#/eglise/' + bid + '/' + ch + '/' + x.n) }, '⛪ L\'Église'),
      el('button', { class: 'btn sm', onclick: e => { e.target.nextElementSibling.classList.toggle('hidden'); e.target.textContent = e.target.textContent === 'Plus…' ? 'Moins' : 'Plus…'; } }, 'Plus…'),
      el('span', { class: 'hidden vmore' }, el('button', { class: 'btn sm', onclick: () => go('#/exegese/' + bid + '/' + ch + '/' + x.n) }, '✦ Comparer'),
      hasMorph(bid, vid) ? el('button', { class: 'btn sm', onclick: () => go('#/analyse/' + bid + '/' + ch + '/' + x.n + '/' + vid) }, '🔍 Mot à mot') : null,
      el('button', { class: 'btn sm', onclick: () => go('#/critique/' + bid + '/' + ch + '/' + x.n) }, '🔬 Variantes'),
      el('button', { class: 'btn sm', onclick: () => { concBox.classList.toggle('hidden'); } }, '📚 Concordance'),
      el('button', { class: 'btn sm', onclick: () => memoAdd(bid, ch + ',' + x.n, vid) }, '🧠 Mémoriser'),
      el('button', { class: 'btn sm', onclick: () => go('#/projection/' + bid + '/' + vid + '/' + ch + '/' + x.n) }, '📽 Projeter')),
      el('button', { class: 'btn sm', onclick: () => { host.innerHTML = ''; box.classList.remove('sel'); } }, 'Fermer'),
      noteArea, concBox);
    host.append(bar);
  }
  function pageFavoris() {
    setTop('Favoris et notes', 'Vos versets surlignés, favoris et annotés', true);
    const v = view(); const all = marks();
    const ord = id => BOOKS.findIndex(b => b.id === id);
    let keys = Object.keys(all).sort((a, b) => { const [ba, ca, na] = a.split('.'), [bb, cb, nb] = b.split('.'); return ord(ba) - ord(bb) || ca - cb || na - nb; });
    let filt = 'all';
    const list = el('div');
    const fbtn = (id, t) => el('button', { class: 'btn sm' + (filt === id ? ' primary' : ''), onclick: e => { filt = id; [...e.target.parentNode.children].forEach(x => x.classList.remove('primary')); e.target.classList.add('primary'); fill(); } }, t);
    v.append(el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:10px' }, fbtn('all', 'Tout'), fbtn('fav', '★ Favoris'), fbtn('note', '✎ Avec note'), fbtn('hl', 'Surlignés'),
      el('div', { class: 'grow' }),
      el('button', { class: 'btn sm', onclick: exportAll }, ANDROID ? 'Partager la liste' : 'Copier la liste')), list);
    if (!keys.length) { list.append(el('div', { class: 'card', style: 'text-align:center' }, el('div', { class: 'tt', text: 'Aucun verset marqué pour l\'instant' }), el('div', { class: 'p', text: 'En lecture, touchez un verset : vous pourrez le surligner (4 couleurs), le mettre en favori ou lui ajouter une note.' }))); return; }
    async function fill() {
      list.innerHTML = '';
      const ks = keys.filter(k => { const m = all[k]; return filt === 'all' || (filt === 'fav' && m.fav) || (filt === 'note' && (m.note || '').trim()) || (filt === 'hl' && m.c); });
      list.append(el('div', { class: 'muted', text: ks.length + ' verset(s)' }));
      for (const k of ks) {
        const [bid, ch, n] = k.split('.'); const m = all[k]; const b = book(bid); if (!b) continue;
        const vid = stat(m.v, bid) ? m.v : 'jerusalem';
        const txt = el('div', { class: 'verse-text', style: 'font-size:calc(16px*var(--ts))', text: '…' });
        const box = el('div', { class: 'verse' + (m.c ? ' m-' + m.c : '') },
          el('div', { class: 'row' }, el('div', { class: 'vnum grow', text: b.name + ' ' + ch + ',' + n + ' — ' + (version(vid) || {}).short + (m.fav ? '  ★' : '') }),
            el('button', { class: 'btn sm', onclick: e => { e.stopPropagation(); go('#/read/' + bid + '/' + vid + '/' + ch + '/' + n); } }, 'Ouvrir'),
            el('button', { class: 'btn sm', onclick: e => { e.stopPropagation(); const a = marks(); delete a[k]; saveMarks(a); delete all[k]; keys = keys.filter(x => x !== k); box.remove(); } }, 'Supprimer')),
          txt, m.note ? el('div', { class: 'vnote', text: m.note }) : null);
        list.append(box);
        ensureBook(vid, bid).then(d => { const x = d && d[ch] && d[ch].find(y => y.n === +n); txt.textContent = x ? x.text : '(texte indisponible)'; });
      }
    }
    async function exportAll() {
      const out = ['MES VERSETS — Bible Comparée', ''];
      for (const k of keys) {
        const [bid, ch, n] = k.split('.'); const m = all[k]; const vid = stat(m.v, bid) ? m.v : 'jerusalem';
        const d = await ensureBook(vid, bid); const x = d && d[ch] && d[ch].find(y => y.n === +n);
        out.push(book(bid).name + ' ' + ch + ',' + n + ' (' + version(vid).short + ')' + (m.fav ? ' ★' : ''), x ? x.text : '', m.note ? 'Note : ' + m.note : '', '');
      }
      share(out.join('\n'), 'Mes versets');
    }
    fill();
  }

  // ================================================================ recherche plein texte
  const SRCH = { q: '', vid: 'jerusalem', scope: 'all', whole: false, res: null };
  function tokenHL(text, terms, whole) {
    const frag = document.createDocumentFragment();
    const parts = text.split(/([\p{L}\p{M}'’-]+)/u);
    for (const p of parts) {
      const n = norm(p);
      if (p && /\p{L}/u.test(p) && terms.some(t => whole ? n === t : n.includes(t))) frag.append(el('mark', { text: p }));
      else frag.append(document.createTextNode(p));
    }
    return frag;
  }
  function pageSearch() {
    setTop('Recherche', 'Chercher un mot ou une expression dans la Bible', true);
    const v = view();
    const inp = el('input', { class: 'field', placeholder: 'ex. miséricorde, « pain de vie », λόγος, אֱלֹהִים', value: SRCH.q });
    const vsel = el('select', { class: 'field' }, VERSIONS.map(x => el('option', { value: x.id, selected: x.id === SRCH.vid, text: x.name })));
    const scope = el('select', { class: 'field' },
      el('option', { value: 'all', text: 'Toute la Bible' }), el('option', { value: 'AT', text: 'Ancien Testament' }), el('option', { value: 'NT', text: 'Nouveau Testament' }),
      GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => el('option', { value: id, text: book(id).name })))));
    scope.value = SRCH.scope;
    const whole = el('input', { type: 'checkbox', checked: SRCH.whole });
    const status = el('div', { class: 'muted', style: 'margin:8px 0' }), out = el('div');
    v.append(el('div', { class: 'card' },
      el('div', { class: 'label', style: 'margin-top:0', text: 'MOT(S) OU EXPRESSION' }), inp,
      el('div', { class: 'form-grid', style: 'margin-top:8px' }, el('div', null, el('div', { class: 'muted', text: 'Version' }), vsel), el('div', null, el('div', { class: 'muted', text: 'Étendue' }), scope)),
      el('label', { class: 'muted', style: 'display:flex;gap:6px;align-items:center;margin-top:8px' }, whole, 'Mot entier uniquement'),
      el('div', { class: 'muted', style: 'margin-top:6px', text: 'Accents et majuscules ignorés. Plusieurs mots : versets contenant tous les mots. Entre guillemets : expression exacte. L\'hébreu, le grec et le latin se cherchent aussi (avec ou sans voyelles/accents).' }),
      el('button', { class: 'btn primary', style: 'margin-top:10px;height:46px;width:100%', onclick: run }, 'Rechercher')), status, out);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
    if (SRCH.res) show(SRCH.res); else if (SRCH.auto) { SRCH.auto = false; whole.checked = true; run(); } else if (!ANDROID) inp.focus();
    async function run() {
      SRCH.q = inp.value.trim(); SRCH.vid = vsel.value; SRCH.scope = scope.value; SRCH.whole = whole.checked;
      if (SRCH.q.length < 2) return toast('Tapez au moins 2 lettres.');
      const pr = parseBibleRef(SRCH.q); if (pr) { out.innerHTML = ''; status.textContent = ''; out.append(refAction(pr)); return; }
      const vid = SRCH.vid;
      const bids = BOOKS.filter(b => stat(vid, b.id) && (SRCH.scope === 'all' || SRCH.scope === b.testament || SRCH.scope === b.id)).map(b => b.id);
      if (!bids.length) { status.textContent = 'Cette version ne contient pas cette partie de la Bible.'; return; }
      const phrases = [], words = [];
      SRCH.q.replace(/[«"“]([^»"”]+)[»"”]|(\S+)/g, (_, ph, w) => { if (ph) phrases.push(norm(ph.trim())); else words.push(norm(w)); });
      const terms = words.concat(phrases.flatMap(p => p.split(/\s+/)));
      const wre = words.map(w => new RegExp('(^|[^\\p{L}])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^\\p{L}]|$)', 'u'));
      out.innerHTML = '';
      const res = []; let done = 0;
      for (let i = 0; i < bids.length; i += 6) {
        await Promise.all(bids.slice(i, i + 6).map(id => ensureBook(vid, id)));
        done = Math.min(bids.length, i + 6); status.textContent = 'Recherche… ' + done + '/' + bids.length + ' livres';
      }
      for (const bid of bids) {
        const d = texts[vid + '/' + bid]; if (!d) continue;
        for (const c in d) for (const x of d[c]) {
          const hay = norm(x.text + ' ' + (x.orig || ''));
          if (phrases.some(p => !hay.includes(p))) continue;
          if (SRCH.whole ? wre.some(r => !r.test(hay)) : words.some(w => !hay.includes(w))) continue;
          res.push({ bid, c: +c, x });
        }
      }
      SRCH.res = { vid, res, terms, whole: SRCH.whole, q: SRCH.q };
      show(SRCH.res);
    }
    function show(R) {
      out.innerHTML = '';
      const per = {}; R.res.forEach(r => per[r.bid] = (per[r.bid] || 0) + 1);
      status.textContent = R.res.length + ' verset(s) trouvé(s) pour « ' + R.q + ' » dans ' + version(R.vid).name + (R.res.length > 400 ? ' — 400 premiers affichés ; affinez avec l\'étendue ou un livre.' : '');
      if (!R.res.length) return;
      let only = null;
      const chips = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-bottom:8px' }, Object.keys(per).map(id => el('button', { class: 'btn sm', onclick: e => { only = only === id ? null : id; chips.querySelectorAll('button').forEach(x => x.classList.remove('primary')); if (only) e.target.classList.add('primary'); draw(); } }, book(id).abbr + ' (' + per[id] + ')')));
      const box = el('div', { class: 'card', style: 'padding:0' });
      out.append(chips, box);
      function draw() {
        box.innerHTML = '';
        R.res.filter(r => !only || r.bid === only).slice(0, 400).forEach(r => {
          const line = el('div', { class: 'res', onclick: () => go('#/read/' + r.bid + '/' + R.vid + '/' + r.c + '/' + r.x.n) },
            el('div', { class: 'rr', text: book(r.bid).name + ' ' + r.c + ',' + (r.x.lab || r.x.n) }));
          if (r.x.orig) line.append(el('div', { class: 'orig' + (isRtl(r.x.orig) ? ' rtl' : ''), style: 'font-size:calc(16px*var(--ts))' }, tokenHL(r.x.orig, R.terms, R.whole)));
          line.append(el('div', { class: r.x.orig ? 'fr' : 'verse-text', style: 'font-size:calc(15px*var(--ts));margin-top:2px' }, tokenHL(r.x.text, R.terms, R.whole)));
          box.append(line);
        });
      }
      draw(); scrollToEl(status);
      out.append(el('div', { class: 'row', style: 'margin-top:10px' }, el('button', { class: 'btn', onclick: () => share(R.res.map(r => book(r.bid).abbr + ' ' + r.c + ',' + r.x.n + ' ' + r.x.text).join('\n'), 'Recherche : ' + R.q) }, ANDROID ? 'Partager les résultats' : 'Copier les résultats')));
    }
  }

  // ================================================================ analyse mot à mot (hébreu OSHB, grec MorphGNT, lexique Strong)
  const morphs = {}, lexs = {};
  window.BC_MORPH = (l, bid, d) => { morphs[l + '/' + bid] = d; };
  window.BC_LEX = (l, d) => { lexs[l] = d; };
  const loadScript = (src, ok) => new Promise(res => { if (ok()) return res(true); const s = el('script', { src: (window.BC_OV && window.BC_OV[src]) || src }); s.onload = () => { s.remove(); res(ok()); }; s.onerror = () => { s.remove(); res(false); }; document.head.append(s); });
  const NTB = new Set(BOOKS.filter(b => b.testament === 'NT').map(b => b.id));
  const HEBB = new Set('gn ex lv nb dt jos jg rt 1sa 2sa 1re 2re 1ch 2ch es ne est jb ps prv qo sg is jr lm ez dn os jl am abd jon mi na hab so ag za ml'.split(' '));
  function hasMorph(bid, vid) { return NTB.has(bid) ? vid !== 'hebreu' && vid !== 'septante' : HEBB.has(bid) && vid !== 'grec'; }
  const HS = { q: 'qal', N: 'niphal', p: 'piel', P: 'pual', h: 'hiphil', H: 'hophal', t: 'hithpael', o: 'polel', O: 'polal', r: 'hithpolel', m: 'poel', M: 'poal', k: 'palel', K: 'pulal', Q: 'qal passif', l: 'pilpel', L: 'polpal', f: 'hithpalpel', D: 'nithpael', j: 'pealal', i: 'pilel', u: 'hothpaal', c: 'tiphil', v: 'hishtaphel', w: 'nithpalel', y: 'nithpoel', z: 'hithpoel' };
  const AS = { q: 'peal', Q: 'peil', u: 'hithpeel', p: 'pael', P: 'ithpaal', M: 'hithpaal', a: 'aphel', h: 'haphel', s: 'saphel', e: 'shaphel', H: 'hophal', i: 'ithpeel', t: 'hishtaphel', v: 'ishtaphel', w: 'hithaphel', o: 'polel', z: 'ithpoel', r: 'hithpolel', f: 'hithpalpel', b: 'hephal', c: 'tiphel', m: 'poel', l: 'palpel', L: 'ithpalpel', O: 'ithpolel', G: 'ittaphal' };
  const HC = { p: 'accompli (parfait)', q: 'accompli consécutif (weqatal)', i: 'inaccompli (imparfait)', w: 'inaccompli consécutif (wayyiqtol)', h: 'cohortatif', j: 'jussif', v: 'impératif', r: 'participe actif', s: 'participe passif', a: 'infinitif absolu', c: 'infinitif construit' };
  const GEN = { m: 'masculin', f: 'féminin', b: 'masc. ou fém.', c: 'commun' }, NUM = { s: 'singulier', p: 'pluriel', d: 'duel' }, ST = { a: 'état absolu', c: 'état construit', d: 'déterminé' };
  const PER = { 1: '1re pers.', 2: '2e pers.', 3: '3e pers.' };
  function hebSeg(code, aram) {
    const t = code[0], r = code.slice(1), out = [];
    const pgn = s => [PER[s[0]], GEN[s[1]], NUM[s[2]]].filter(Boolean);
    const gns = s => [GEN[s[0]], NUM[s[1]], ST[s[2]]].filter(Boolean);
    if (t === 'V') { out.push('verbe', (aram ? AS : HS)[r[0]] || r[0], HC[r[1]] || r[1]); out.push(...('rs'.includes(r[1]) ? gns(r.slice(2)) : pgn(r.slice(2)))); }
    else if (t === 'N') { out.push({ c: 'nom commun', g: 'nom gentilé', p: 'nom propre' }[r[0]] || 'nom', ...gns(r.slice(1))); }
    else if (t === 'A') { out.push({ a: 'adjectif', c: 'nombre cardinal', g: 'adjectif gentilé', o: 'nombre ordinal' }[r[0]] || 'adjectif', ...gns(r.slice(1))); }
    else if (t === 'P') { out.push({ d: 'pronom démonstratif', f: 'pronom indéfini', i: 'pronom interrogatif', p: 'pronom personnel', r: 'pronom relatif' }[r[0]] || 'pronom', ...pgn(r.slice(1))); }
    else if (t === 'S') { out.push({ d: 'hé directionnel', h: 'hé paragogique', n: 'noun paragogique', p: 'suffixe pronominal' }[r[0]] || 'suffixe', ...pgn(r.slice(1))); }
    else if (t === 'T') { out.push({ a: 'particule d\'affirmation', d: 'article défini', e: 'particule d\'exhortation', i: 'particule interrogative', j: 'interjection', m: 'particule démonstrative', n: 'négation', o: 'marque de l\'objet direct (’et)', r: 'particule relative' }[r[0]] || 'particule'); }
    else if (t === 'R') out.push('préposition' + (r[0] === 'd' ? ' + article' : ''));
    else if (t === 'C') out.push('conjonction');
    else if (t === 'D') out.push('adverbe');
    else out.push(code);
    return out.join(', ');
  }
  function hebMorph(m) { if (!m) return ''; const aram = m[0] === 'A'; return (aram ? 'Araméen — ' : '') + m.slice(1).split('/').map(s => hebSeg(s, aram)).join('  +  '); }
  const GP = { 'A-': 'adjectif', 'C-': 'conjonction', 'D-': 'adverbe', 'I-': 'interjection', 'N-': 'nom', 'P-': 'préposition', RA: 'article', RD: 'pronom démonstratif', RI: 'pronom interrogatif/indéfini', RP: 'pronom personnel', RR: 'pronom relatif', 'V-': 'verbe', 'X-': 'particule' };
  const GT = { P: 'présent', I: 'imparfait', F: 'futur', A: 'aoriste', X: 'parfait', Y: 'plus-que-parfait' }, GV = { A: 'actif', M: 'moyen', P: 'passif' };
  const GM = { I: 'indicatif', D: 'impératif', S: 'subjonctif', O: 'optatif', N: 'infinitif', P: 'participe' }, GC = { N: 'nominatif', G: 'génitif', D: 'datif', A: 'accusatif', V: 'vocatif' };
  const GG = { M: 'masculin', F: 'féminin', N: 'neutre' }, GD = { C: 'comparatif', S: 'superlatif' };
  function grkMorph(c) {
    const p = c.slice(0, 2), r = c.slice(2);
    return [GP[p] || p, PER[r[0]], GT[r[1]], GV[r[2]], GM[r[3]], GC[r[4]], NUM[(r[5] || '').toLowerCase()], GG[r[6]], GD[r[7]]].filter(Boolean).join(', ');
  }
  const HPRE = { b: 'בְּ « dans, par »', c: 'וְ « et »', d: 'הַ article « le »', k: 'כְּ « comme »', l: 'לְ « à, pour »', m: 'מִן « de, depuis »', s: 'שֶׁ relatif « que »', i: 'הֲ interrogatif' };
  async function pageAnalyse(bid, ch, n, vid) {
    const b = book(bid); ch = +ch; n = +n; if (!b) return go('#/');
    const nt = NTB.has(bid), L = nt ? 'g' : 'h';
    setTop('Analyse mot à mot — ' + b.abbr + ' ' + ch + ',' + n, nt ? 'Grec du NT (SBLGNT, morphologie MorphGNT)' : 'Hébreu (texte de Leningrad, morphologie OSHB)', true);
    const v = view(); v.append(el('div', { class: 'muted', text: 'Chargement de l\'analyse…' }));
    const okM = await loadScript('data/m/' + L + '/' + bid + '.js', () => morphs[L + '/' + bid]);
    const okL = await loadScript('data/m/lex_' + L + '.js', () => lexs[L]);
    v.innerHTML = '';
    if (!okM || !HEBB.has(bid) && !nt) { v.append(el('div', { class: 'card', text: 'L\'analyse mot à mot existe pour l\'Ancien Testament hébreu et le Nouveau Testament grec. Ce livre (deutérocanonique, transmis en grec) n\'a pas encore de morphologie libre de droits intégrée.' })); return; }
    const words = ((morphs[L + '/' + bid] || {})[ch] || {})[n];
    const nav = el('div', { class: 'chap-nav' },
      el('button', { class: 'btn', disabled: n <= 1, onclick: () => go('#/analyse/' + bid + '/' + ch + '/' + (n - 1) + '/' + (vid || '')) }, '‹ Verset précédent'),
      el('button', { class: 'btn', onclick: () => go('#/exegese/' + bid + '/' + ch + '/' + n) }, '✦ Comparer'),
      el('button', { class: 'btn', disabled: !((morphs[L + '/' + bid] || {})[ch] || {})[n + 1], onclick: () => go('#/analyse/' + bid + '/' + ch + '/' + (n + 1) + '/' + (vid || '')) }, 'Verset suivant ›'));
    v.append(nav);
    if (!words) { v.append(el('div', { class: 'card', text: 'Pas de données pour ce verset' + (bid === 'ps' || bid === 'ml' || bid === 'jl' ? ' (attention : la numérotation suit la Bible hébraïque).' : '.') })); return; }
    // traduction(s) française(s) du verset pour mémoire
    const trv = nt ? ['jerusalem', 'grec'] : ['jerusalem', 'hebreu'];
    const ctx = el('div', { class: 'card' });
    v.append(ctx);
    for (const t of trv) { const d = await ensureBook(t, bid); const x = d && d[ch] && d[ch].find(y => y.n === n); if (x) ctx.append(el('div', { class: 'muted', style: 'margin-top:4px', text: version(t).name }), el('div', { class: 'fr', style: 'margin-top:2px', text: x.text })); }
    const det = el('div', { class: 'wdet', text: 'Touchez un mot pour voir son analyse.' });
    const row = el('div', { class: 'wrow' + (nt ? ' ltr' : '') });
    const lex = lexs[L] || {};
    const strongOf = w => nt ? w[3] : ((w[1] || '').split('/').map(s => s.trim()).find(s => /^\d/.test(s)) || '').replace(/\s*[a-z+]$/, '').replace(/\s.*/, '');
    words.forEach((w, i) => {
      const sn = strongOf(w), e = lex[sn];
      const gloss = e ? (e[5] ? e[5].split(',')[0] : (e[2] || e[3] || '').split(/[;,(]/)[0]).slice(0, 28) : '';
      const chip = el('div', { class: 'wchip', onclick: () => { row.querySelectorAll('.wchip').forEach(x => x.classList.remove('on')); chip.classList.add('on'); show(w); } },
        el('div', { class: 'wo', style: nt ? 'font-family:Georgia,serif' : '', text: nt ? w[0] : w[0].replace(/\//g, '') }),
        el('div', { class: 'wl', text: gloss }));
      row.append(chip);
    });
    v.append(el('div', { class: 'wpanel' }, el('div', { class: 'label', style: 'margin-top:0', text: nt ? 'TEXTE GREC — MOT PAR MOT' : 'TEXTE HÉBREU — MOT PAR MOT (de droite à gauche)' }), row, det),
      el('div', { class: 'muted', style: 'margin-top:10px', text: 'Sources : ' + (nt ? 'SBLGNT et MorphGNT (CC BY-SA)' : 'Open Scriptures Hebrew Bible, texte de Leningrad (WLC) et morphologie OSHB (CC BY)') + ' ; lexique : Strong, Dictionary of the Hebrew/Greek words (1890, domaine public — définitions en anglais) ; équivalents français calculés par l\'application à partir des traductions Rabbinat, Crampon, Segond et Jérusalem (le mot français qui rend le plus souvent ce terme). Les analyses grammaticales sont traduites en français dans l\'application.' }));
    function show(w) {
      det.innerHTML = '';
      const sn = strongOf(w), e = lex[sn];
      const K = (k, val) => val ? el('div', { style: 'margin-top:6px' }, el('div', { class: 'k', text: k }), el('div', { text: val })) : null;
      if (nt) {
        det.append(el('div', { class: 'serif', style: 'font-size:22px', text: w[0] }),
          K('LEMME (forme du dictionnaire)', w[1] + (e && e[1] ? '  —  ' + e[1] : '')),
          K('ANALYSE GRAMMATICALE', grkMorph(w[2])));
      } else {
        const segs = w[0].split('/'), lems = (w[1] || '').split('/'), mor = (w[2] || '').slice(1).split('/');
        det.append(el('div', { class: 'orig rtl', style: 'text-align:right', text: w[0].replace(/\//g, ' + ') }),
          K('DÉCOMPOSITION', segs.map((s, i) => s + ' : ' + (/^\d/.test(lems[i] || '') ? 'mot principal' : HPRE[lems[i]] || hebSeg(mor[i] || '', w[2][0] === 'A'))).join('  |  ')),
          K('ANALYSE GRAMMATICALE', hebMorph(w[2])),
          K('RACINE / LEMME', e ? e[0] + (e[1] ? '  —  ' + e[1] : '') : (w[1] || '')));
      }
      if (e) det.append(K('NUMÉRO STRONG', (nt ? 'G' : 'H') + sn), K('EN FRANÇAIS (rendu le plus fréquent dans les traductions françaises)', e[5] || null), K('SENS (Strong, anglais)', e[2]), K('TRADUCTIONS DANS LA KJV (anglais)', e[3]), K('ÉTYMOLOGIE (anglais)', e[4]));
      else if (nt) det.append(K('NUMÉRO STRONG', 'non identifié pour ce lemme'));
      if (sn) det.append(el('div', { class: 'row', style: 'flex-wrap:wrap;margin-top:10px' },
        el('button', { class: 'btn sm', onclick: () => openUrl('https://www.lueur.org/bible/strong/' + (nt ? 'g' : 'h') + sn) }, 'Définition en français (lueur.org)'),
        el('button', { class: 'btn sm', onclick: () => openUrl('https://biblehub.com/' + (nt ? 'greek' : 'hebrew') + '/' + sn + '.htm') }, 'Concordance (BibleHub)'),
        el('button', { class: 'btn sm', onclick: () => go('#/occurrences/' + L + '/' + sn) }, 'Occurrences dans ' + (nt ? 'le NT' : 'l\'AT'))));
    }
  }
  async function pageOccurrences(L, sn) {
    if (!(L === 'g' || L === 'h') || !sn) { setTop('Occurrences', 'Strong', true); view().append(el('div', { class: 'card' }, el('div', { class: 'p', text: 'Ouvrez un verset, touchez « 🔍 Analyse mot à mot », puis choisissez un mot et « Occurrences » pour voir tous ses emplois.' }))); return; }
    const nt = L === 'g';
    setTop('Occurrences de ' + (nt ? 'G' : 'H') + sn, nt ? 'Nouveau Testament grec' : 'Bible hébraïque', true);
    const v = view(); const st = el('div', { class: 'muted', text: 'Recherche dans tous les livres…' }); v.append(st);
    await loadScript('data/m/lex_' + L + '.js', () => lexs[L]);
    const e = (lexs[L] || {})[sn];
    if (e) v.append(el('div', { class: 'card gold' }, el('div', { class: nt ? 'serif' : 'orig rtl', style: 'font-size:24px;text-align:' + (nt ? 'left' : 'right'), text: e[0] }), el('div', { class: 'muted', text: e[1] + ' — ' + e[2] })));
    const bids = BOOKS.filter(b => nt ? NTB.has(b.id) : HEBB.has(b.id)).map(b => b.id);
    const hits = [];
    for (const bid of bids) {
      await loadScript('data/m/' + L + '/' + bid + '.js', () => morphs[L + '/' + bid]);
      const d = morphs[L + '/' + bid] || {};
      for (const c in d) for (const n in d[c]) d[c][n].forEach(w => { const s = nt ? w[3] : (w[1] || '').split('/').map(x => x.trim().replace(/\s*[a-z+]$/, '').replace(/\s.*/, '')).find(x => /^\d/.test(x)); if (s === sn) hits.push({ bid, c, n, w: w[0].replace(/\//g, '') }); });
      st.textContent = 'Recherche… ' + book(bid).abbr;
    }
    st.textContent = hits.length + ' occurrence(s)' + (hits.length > 600 ? ' — 600 premières affichées' : '');
    const box = el('div', { class: 'card', style: 'padding:0' });
    hits.slice(0, 600).forEach(h => box.append(el('div', { class: 'res', onclick: () => go('#/analyse/' + h.bid + '/' + h.c + '/' + h.n) },
      el('span', { class: 'rr', text: book(h.bid).abbr + ' ' + h.c + ',' + h.n + '   ' }), el('span', { class: nt ? 'serif' : 'orig', style: 'font-size:18px', text: h.w }))));
    v.append(box);
  }

  // ================================================================ plan de lecture
  function planDays() {
    if (planDays.c) return planDays.c;
    const vid = 'jerusalem';
    const seq = t => { const out = []; BOOKS.filter(b => b.testament === t && b.id !== 'ps').forEach(b => (stat(vid, b.id) || stat('liturgique', b.id) || []).forEach(([c, n]) => out.push([b.id, c, n]))); return out; };
    const split = (arr, k) => { const tot = arr.reduce((a, x) => a + x[2], 0); const days = Array.from({ length: k }, () => []); let acc = 0; arr.forEach(x => { const d = Math.min(k - 1, Math.floor(acc / tot * k)); days[d].push(x); acc += x[2]; }); return days; };
    const at = split(seq('AT'), 365), nt = split(seq('NT'), 365);
    const lab = chs => { if (!chs.length) return ''; const g = []; chs.forEach(([b, c]) => { const l = g[g.length - 1]; if (l && l.b === b && l.e === c - 1) l.e = c; else g.push({ b, s: c, e: c }); }); return g.map(x => book(x.b).abbr + ' ' + x.s + (x.e > x.s ? '-' + x.e : '')).join(' ; '); };
    planDays.c = Array.from({ length: 365 }, (_, i) => ({ at: at[i], nt: nt[i], ps: (i % 150) + 1, label: [lab(at[i]), lab(nt[i]), 'Ps ' + ((i % 150) + 1)].filter(Boolean).join('  ·  ') }));
    return planDays.c;
  }
  function pagePlan() {
    setTop('Plan de lecture', 'La Bible en un an et les lectures du jour', true);
    const v = view();
    const today = new Date(); const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'tt', text: 'Lectures du jour' }),
      el('div', { class: 'p', style: 'margin:6px 0', text: 'Les lectures de la messe et la liturgie des Heures du jour (calendrier romain) sur le site officiel de l\'AELF (connexion internet nécessaire).' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap' },
        el('button', { class: 'btn primary', onclick: () => openUrl('https://www.aelf.org/' + iso(today) + '/romain/messe') }, 'Messe du jour'),
        el('button', { class: 'btn', onclick: () => openUrl('https://www.aelf.org/' + iso(today) + '/romain/laudes') }, 'Laudes'),
        el('button', { class: 'btn', onclick: () => openUrl('https://www.aelf.org/' + iso(today) + '/romain/vepres') }, 'Vêpres'),
        el('button', { class: 'btn', onclick: () => { const t = new Date(today); t.setDate(t.getDate() + 1); openUrl('https://www.aelf.org/' + iso(t) + '/romain/messe'); } }, 'Messe de demain'))));
    const days = planDays();
    let start = store('plan_start');
    let done; try { done = new Set(JSON.parse(store('plan_done') || '[]')); } catch (e) { done = new Set(); }
    const vid = store('readver') && stat(store('readver'), 'gn') ? store('readver') : 'jerusalem';
    const card = el('div', { class: 'card' });
    v.append(card);
    if (!start) {
      card.append(el('div', { class: 'tt', text: 'La Bible en un an' }),
        el('div', { class: 'p', style: 'margin:6px 0', text: 'Chaque jour : une portion de l\'Ancien Testament (deutérocanoniques compris), une portion du Nouveau Testament et un psaume. Toute la Bible catholique (73 livres) en 365 jours, environ 15 minutes par jour.' }),
        el('button', { class: 'btn primary', onclick: () => { store('plan_start', iso(today)); route(); } }, 'Commencer aujourd\'hui'));
      return;
    }
    const d0 = new Date(start + 'T00:00:00'); const dayIdx = Math.max(0, Math.min(364, Math.floor((new Date(iso(today) + 'T00:00:00') - d0) / 864e5)));
    const pct = Math.round(done.size / 365 * 100);
    card.append(el('div', { class: 'row' }, el('div', { class: 'tt grow', text: 'La Bible en un an — jour ' + (dayIdx + 1) }), el('div', { class: 'muted', text: pct + ' % lu (' + done.size + '/365)' })),
      el('div', { class: 'gauge', style: 'width:100%;margin:8px 0' }, el('div', { class: 'gauge-fill', style: 'width:' + pct + '%' })),
      el('div', { class: 'muted', text: 'Commencé le ' + d0.toLocaleDateString('fr-FR') + ' · lecture dans : ' + version(vid).name + ' (modifiable dans la lecture : la dernière version lue est retenue)' }));
    const list = el('div', { class: 'card', style: 'padding:0' });
    v.append(list);
    const save = () => store('plan_done', JSON.stringify([...done]));
    days.forEach((d, i) => {
      const cb = el('input', { type: 'checkbox', checked: done.has(i) });
      const row = el('div', { class: 'plan-day' + (done.has(i) ? ' done' : ''), id: 'pd' + i, style: i === dayIdx ? 'background:var(--card2);border-left:4px solid var(--gold)' : '' }, cb,
        el('div', { class: 'grow' }, el('div', { style: 'font-weight:bold;font-size:13px;color:var(--gold)', text: 'Jour ' + (i + 1) + ' — ' + new Date(d0.getTime() + i * 864e5).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) }),
          el('div', { class: 'serif', style: 'font-size:15px', text: d.label })),
        el('button', { class: 'btn sm', onclick: () => { const f = d.at[0] || d.nt[0]; go('#/read/' + f[0] + '/' + (stat(vid, f[0]) ? vid : 'liturgique') + '/' + f[1]); } }, 'Lire'));
      cb.addEventListener('change', () => { if (cb.checked) done.add(i); else done.delete(i); row.classList.toggle('done', cb.checked); save(); });
      list.append(row);
    });
    v.append(el('div', { class: 'row', style: 'margin-top:10px' }, el('button', { class: 'btn', onclick: () => { if (confirmBox('Recommencer le plan à partir d\'aujourd\'hui ? Les cases cochées seront effacées.')) { store('plan_start', iso(today)); store('plan_done', '[]'); route(); } } }, 'Recommencer le plan')));
    setTimeout(() => { const r = document.getElementById('pd' + dayIdx); if (r) r.scrollIntoView({ block: 'center' }); }, 50);
  }
  function confirmBox(msg) { try { return window.confirm(msg); } catch (e) { return true; } }

  // ================================================================ synopse : mots communs
  const STOP = new Set(norm('alors aussi autre avec avait avaient avoir cela celui celle ceux cette comme dans depuis donc elle elles entre était étaient être leur leurs lorsque mais même mêmes nous notre nos parce pour quand quel quelle quels quelles sans selon sera seront sont sous suis tout tous toute toutes très vers vous votre vos voici voilà afin ainsi après avant chez dont ici ils lui moi soit encore point plus moins rien ceci celles quoi quiconque était fait faire dit disait disant voici καὶ αὐτοῦ αὐτὸν αὐτῷ αὐτῶν αὐτοῖς τοῦ τὸν τῷ τῆς τὴν τῶν τοῖς τὰς τὰ οὐκ ἐστιν εἰς ἐπὶ πρὸς ὅτι ἀπὸ').split(' '));
  function commonTokens(cols) {
    const sets = cols.map(vs => { const s = new Set(); (vs || []).forEach(({ x }) => (norm(x.orig || x.text).match(/[\p{L}]+/gu) || []).forEach(t => { if (t.length >= 4 && !STOP.has(t)) s.add(t); })); return s; });
    const cnt = {}; sets.forEach(s => s.forEach(t => cnt[t] = (cnt[t] || 0) + 1));
    return cnt;
  }
  function hlCommon(text, cnt, total) {
    const frag = document.createDocumentFragment();
    text.split(/([\p{L}\p{M}]+)/u).forEach(p => {
      const n = norm(p), k = cnt[n] || 0;
      if (p && k >= 2 && n.length >= 4 && !STOP.has(n)) frag.append(el('mark', { class: k === total ? '' : 'c2', text: p }));
      else frag.append(document.createTextNode(p));
    });
    return frag;
  }

  // ================================================================ export Word (.docx) — normes ICMA
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  const PPR_ORDER = ['pStyle', 'keepNext', 'keepLines', 'pageBreakBefore', 'framePr', 'widowControl', 'numPr', 'suppressLineNumbers', 'pBdr', 'shd', 'tabs', 'suppressAutoHyphens', 'kinsoku', 'wordWrap', 'overflowPunct', 'topLinePunct', 'autoSpaceDE', 'autoSpaceDN', 'bidi', 'adjustRightInd', 'snapToGrid', 'spacing', 'ind', 'contextualSpacing', 'mirrorIndents', 'suppressOverlap', 'jc', 'textDirection', 'textAlignment', 'textboxTightWrap', 'outlineLvl', 'divId', 'cnfStyle', 'rPr', 'sectPr', 'pPrChange'];
  function fixPPr(xml) {
    return xml.replace(/<w:pPr>([\s\S]*?)<\/w:pPr>/g, (all, inner) => {
      const kids = []; const re = /<w:(\w+)\b[^>]*?\/>|<w:(\w+)\b[^>]*>[\s\S]*?<\/w:\2>/g; let m, rest = inner;
      while ((m = re.exec(inner))) kids.push([m[1] || m[2], m[0]]);
      if (kids.map(k => k[1]).join('') !== inner) return all;
      kids.sort((a, b) => PPR_ORDER.indexOf(a[0]) - PPR_ORDER.indexOf(b[0]));
      return '<w:pPr>' + kids.map(k => k[1]).join('') + '</w:pPr>';
    });
  }
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    const now = new Date(), dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)), dd = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate());
    for (const [name, content] of files) {
      const data = typeof content === 'string' ? enc.encode(/^word\/(document|styles)\.xml$/.test(name) ? fixPPr(content) : content) : content, nm = enc.encode(name), crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true);
      h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nm, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, dt, true); c.setUint16(14, dd, true);
      c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), nm);
      off += 30 + nm.length + data.length;
    }
    const csize = central.reduce((a, x) => a + x.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    const all = parts.concat(central, [new Uint8Array(e.buffer)]);
    const out = new Uint8Array(all.reduce((a, x) => a + x.length, 0)); let p = 0; all.forEach(x => { out.set(x, p); p += x.length; });
    return out;
  }
  const xesc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function buildDocx(o) {
    // o: {font,size,line,title:{...}, sections:[{h, paras:[...]}], annex:{title, lines}}
    const F = o.font, S = o.size * 2, LINE = Math.round(o.line * 240);
    const run = (t, rp) => '<w:r>' + (rp ? '<w:rPr>' + rp + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + xesc(t) + '</w:t></w:r>';
    const para = (t, pp, rp) => '<w:p><w:pPr>' + (pp || '') + '</w:pPr>' + (t ? run(t, rp) : '') + '</w:p>';
    const center = '<w:jc w:val="center"/>';
    const body = [];
    const T = o.title;
    // page de titre
    if (T.etab) body.push(para(T.etab.toUpperCase(), center + '<w:spacing w:after="0" w:line="276" w:lineRule="auto"/>', '<w:b/>'));
    if (T.cycle) body.push(para(T.cycle, center + '<w:spacing w:after="0"/>'));
    if (T.annee) body.push(para('Année académique ' + T.annee, center + '<w:spacing w:after="0"/>'));
    body.push(para('', '<w:spacing w:before="2400"/>'));
    if (T.cours) body.push(para(T.cours, center, '<w:i/>'));
    body.push(para(T.titre || 'Dossier d\'exégèse', center + '<w:spacing w:before="240" w:after="240"/>', '<w:b/><w:sz w:val="' + (S + 12) + '"/><w:szCs w:val="' + (S + 12) + '"/>'));
    if (T.passage) body.push(para(T.passage, center, '<w:b/>'));
    body.push(para('', '<w:spacing w:before="2400"/>'));
    if (T.auteur) body.push(para('Présenté par : ' + T.auteur, '<w:jc w:val="right"/><w:spacing w:after="0"/>'));
    if (T.prof) body.push(para('Sous la direction de : ' + T.prof, '<w:jc w:val="right"/><w:spacing w:after="0"/>'));
    if (T.lieu) body.push(para(T.lieu, center + '<w:spacing w:before="1200"/>'));
    body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    o.sections.forEach((sec, i) => {
      body.push('<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr>' + run(sec.h) + '</w:p>');
      sec.paras.forEach(p => body.push('<w:p><w:pPr><w:pStyle w:val="Corps"/></w:pPr>' + run(p) + '</w:p>'));
    });
    if (o.annex && o.annex.lines.length) {
      body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
      body.push('<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr>' + run(o.annex.title) + '</w:p>');
      o.annex.lines.forEach(([n, t]) => body.push('<w:p><w:pPr><w:pStyle w:val="Corps"/><w:ind w:firstLine="0"/></w:pPr>' + run(n + ' ', '<w:b/><w:vertAlign w:val="superscript"/>') + run(t) + '</w:p>'));
      if (o.annex.src) body.push('<w:p><w:pPr><w:pStyle w:val="Corps"/><w:ind w:firstLine="0"/></w:pPr>' + run(o.annex.src, '<w:i/><w:sz w:val="' + (S - 4) + '"/>') + '</w:p>');
    }
    if (o.toc === 'fin') { body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>'); tocBlock(); body.pop(); }
    const sect = '<w:sectPr><w:footerReference w:type="default" r:id="rIdF"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1701" w:header="709" w:footer="709" w:gutter="0"/><w:titlePg/></w:sectPr>';
    const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    const doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + NS + '><w:body>' + body.join('') + sect + '</w:body></w:document>';
    const rpr = '<w:rFonts w:ascii="' + F + '" w:hAnsi="' + F + '" w:cs="' + F + '" w:eastAsia="' + F + '"/><w:sz w:val="' + S + '"/><w:szCs w:val="' + S + '"/><w:lang w:val="fr-FR"/>';
    const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ' + NS + '>' +
      '<w:docDefaults><w:rPrDefault><w:rPr>' + rpr + '</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="' + LINE + '" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Corps"><w:name w:val="Corps de texte ICMA"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:firstLine="567"/><w:spacing w:after="120" w:line="' + LINE + '" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Corps"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="120"/><w:jc w:val="left"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:caps/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/></w:pPr></w:style></w:styles>';
    const footer = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr ' + NS + '><w:p><w:pPr><w:pStyle w:val="Footer"/><w:jc w:val="center"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>';
    const ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
    const rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>';
    const drels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdF" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>';
    const core = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>' + xesc(T.titre || 'Dossier d\'exégèse') + '</dc:title><dc:creator>' + xesc(T.auteur || '') + '</dc:creator><cp:keywords>Bible Comparée</cp:keywords><dcterms:created xsi:type="dcterms:W3CDTF">' + new Date().toISOString().slice(0, 19) + 'Z</dcterms:created></cp:coreProperties>';
    return zip([['[Content_Types].xml', ct], ['_rels/.rels', rels], ['word/document.xml', doc], ['word/styles.xml', styles], ['word/footer1.xml', footer], ['word/_rels/document.xml.rels', drels], ['docProps/core.xml', core]]);
  }
  function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
  function saveBytes(name, u8, mime) {
    if (ANDROID && ANDROID.saveFile) { const r = ANDROID.saveFile(name, b64(u8), mime); if (r && !String(r).startsWith('ERR')) toast('Enregistré : ' + r); else toast('Échec de l\'enregistrement' + (r ? ' (' + r + ')' : '')); return; }
    const a = el('a', { href: URL.createObjectURL(new Blob([u8], { type: mime })), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    toast('Fichier « ' + name + ' » créé.');
  }
  function findBookRef(s) {
    const m = /^\s*((?:[1-3]\s?)?[A-Za-zÀ-ÿ]+\.?)\s*(\d.*)$/.exec(s || ''); if (!m) return null;
    const k = norm(m[1].replace(/\.$/, '')).replace(/\s/g, '');
    const b = BOOKS.find(x => norm(x.abbr).replace(/\s/g, '') === k) || BOOKS.find(x => norm(shortName(x)).replace(/\s/g, '').startsWith(k) && k.length >= 3);
    return b ? { b, ref: m[2].replace(/\s/g, '') } : null;
  }
  async function exportDocx(data, opts) {
    const T = {}; ['etab', 'cycle', 'annee', 'cours', 'prof', 'auteur', 'titre', 'lieu'].forEach(k => T[k] = store('dossier_' + k).trim());
    T.passage = store('note_passage').trim();
    const sections = [];
    for (const st of currentSteps(data)) {
      const note = store('note_' + (st.noteKey || 'step_' + st.num)).trim(); if (!note) continue;
      sections.push({ h: st.num + '. ' + st.titre, paras: note.split(/\n+/).map(x => x.trim()).filter(Boolean) });
    }
    const free = store('note_libre').trim(); if (free) sections.push({ h: 'Notes', paras: free.split(/\n+/).map(x => x.trim()).filter(Boolean) });
    if (!sections.length) return toast('Votre dossier est encore vide : écrivez des notes dans les étapes.');
    let annex = null;
    const pr = findBookRef(T.passage), avid = opts.annex;
    if (pr && avid && avid !== 'none' && stat(avid, pr.b.id)) {
      await ensureBook(avid, pr.b.id);
      const vs = passageVerses(avid, pr.b.id, pr.ref) || [];
      const ver = version(avid);
      if (vs.length) annex = { title: 'Annexe : texte de ' + pr.b.abbr + ' ' + pr.ref + ' (' + ver.name + ')', lines: vs.map(({ c, x }) => [String(x.n), x.text]), src: 'Texte : ' + ver.source + '.' };
    }
    const u8 = buildDocx({ font: opts.font, size: opts.size, line: opts.line, title: T, sections, annex });
    const fn = 'Dossier exegese' + (T.passage ? ' - ' + T.passage.replace(/[\\/:*?"<>|]/g, '_') : '') + '.docx';
    saveBytes(fn, u8, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }
  function docxPanel(data) {
    const f = (k, lab, ph) => { const i = el('input', { class: 'field', placeholder: ph || '' }); i.value = store('dossier_' + k); i.addEventListener('input', () => store('dossier_' + k, i.value)); return el('div', null, el('div', { class: 'muted', text: lab }), i); };
    const font = el('select', { class: 'field' }, ['Times New Roman', 'Garamond', 'Cambria'].map(x => el('option', { value: x, text: x })));
    const size = el('select', { class: 'field' }, [12, 11, 13].map(x => el('option', { value: x, text: x + ' pt' })));
    const line = el('select', { class: 'field' }, [['1.5', 'Interligne 1,5'], ['2', 'Interligne double'], ['1.15', 'Interligne 1,15']].map(([v, t]) => el('option', { value: v, text: t })));
    const annex = el('select', { class: 'field' }, el('option', { value: 'none', text: 'Sans annexe' }), VERSIONS.filter(x => !['hebreu', 'septante', 'grec'].includes(x.id)).map(x => el('option', { value: x.id, text: 'Annexe : texte (' + x.name + ')', selected: x.id === 'jerusalem' })));
    [[font, 'font'], [size, 'size'], [line, 'line'], [annex, 'annex']].forEach(([s, k]) => { const v = store('dossier_opt_' + k); if (v) s.value = v; s.addEventListener('change', () => store('dossier_opt_' + k, s.value)); });
    return acc('Dossier Word : mes notes seules, présentées selon les normes ICMA', body => body.append(el('div', null,
      el('div', { class: 'p', style: 'margin-bottom:8px', text: 'Le dossier est exporté en document Word : page de titre, une partie par étape remplie, texte justifié, numéros de page, et en annexe le texte de la péricope. Remplissez la page de titre (les champs sont mémorisés).' }),
      el('div', { class: 'form-grid' }, f('etab', 'Établissement', 'ex. ICMA'), f('cycle', 'Cycle / niveau', 'ex. Théologie I'), f('annee', 'Année académique', 'ex. 2026-2027')),
      el('div', { class: 'form-grid', style: 'margin-top:6px' }, f('cours', 'Cours', 'ex. Exégèse de l\'Ancien Testament'), f('prof', 'Professeur', 'ex. Dr Rémi Fatchéoun'), f('auteur', 'Étudiant', 'Votre nom')),
      el('div', { class: 'form-grid', style: 'margin-top:6px' }, f('titre', 'Titre du travail', 'ex. Étude exégétique de Ne 6,1-19'), f('lieu', 'Lieu et date', 'ex. Abidjan, novembre 2026')),
      el('div', { class: 'form-grid', style: 'margin-top:6px' }, el('div', null, el('div', { class: 'muted', text: 'Police' }), font), el('div', null, el('div', { class: 'muted', text: 'Taille' }), size), el('div', null, el('div', { class: 'muted', text: 'Interligne' }), line)),
      el('div', { style: 'margin-top:6px' }, annex),
      el('div', { class: 'gap-note', style: 'margin-top:10px' }, el('b', { text: 'Rappel des normes ICMA à appliquer dans vos notes : ' }),
        'pour une référence répétée immédiatement, écrire « Idem » (et non « Ibidem ») ; pas de « Cf. » devant un document du Magistère. Les notes de bas de page et la bibliographie se finalisent dans Word (Références › Insérer une note). Vérifiez les autres exigences de mise en page (marges, police, interligne) avec le guide de rédaction de l\'école.'),
      el('button', { class: 'btn primary', style: 'margin-top:10px;height:46px;width:100%', onclick: () => exportDocx(data, { font: font.value, size: +size.value, line: +line.value, annex: annex.value }) }, 'Créer le document Word'))), false);
  }


  // ================================================================ PRÉSENTATION DU LIVRE (auteur, contexte historique, personnages, lieux)
  function loadBookInfo() { return loadScript('data/bookinfo.js', () => window.BC_BOOKINFO).then(() => window.BC_BOOKINFO || {}); }
  function bookInfoCard(bid) {
    const box = el('div');
    loadBookInfo().then(I => {
      const it = I[bid]; if (!it) return;
      box.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Présentation du livre' }), el('div', { class: 'rs', text: 'Auteur et date, contexte historique, personnages, lieux' })), body => {
        body.append(el('div', { class: 'label', text: 'AUTEUR ET DATE' }), el('div', { class: 'p', text: it.auteur }),
          el('div', { class: 'label', text: 'CONTEXTE HISTORIQUE' }), el('div', { class: 'p', text: it.histoire }),
          el('div', { class: 'label', text: 'PERSONNAGES' }),
          el('div', { class: 'perso' }, it.personnages.map(([n, d]) => el('div', { class: 'prow' }, el('b', { text: n }), d ? el('span', { class: 'muted', text: ' — ' + d }) : null))),
          el('div', { class: 'label', text: 'LIEUX PRINCIPAUX' }), el('div', { class: 'p', text: it.lieux.join(' · ') }),
          el('div', { class: 'row', style: 'flex-wrap:wrap;margin-top:10px' },
            el('button', { class: 'btn sm', onclick: () => go('#/atlas/' + bid) }, '🗺 Carte des lieux du livre'),
            el('button', { class: 'btn sm', onclick: () => go('#/chrono/' + bid) }, '⏳ Situer dans la chronologie')),
          el('div', { class: 'muted', style: 'margin-top:8px', text: 'Synthèse rédigée pour l\'application d\'après les introductions bibliques récentes (BJ, TOB, introductions universitaires). Les dates sont approximatives.' }));
      }, true));
    });
    return box;
  }

  // ================================================================ CRITIQUE TEXTUELLE
  const tcD = {};
  window.BC_TC = (k, bid, d) => { tcD[k + '/' + bid] = d; };
  const EDS = { WH: 'Westcott-Hort (1881)', Treg: 'Tregelles (1857-1879)', NA28: 'Nestle-Aland, 28e éd. (2012)', RP: 'Robinson-Pierpont, texte byzantin (2005)', NIV: 'texte grec sous-jacent à la NIV', Holmes: 'choix propre de M. W. Holmes (SBLGNT)', WHmarg: 'Westcott-Hort, marge', Tregmarg: 'Tregelles, marge' };
  const KIND = { omission: ['Omission', '#d8554a'], addition: ['Ajout', '#4caf7a'], substitution: ['Substitution', '#4a8fd8'], transposition: ['Transposition (ordre des mots)', '#9b6bd3'], itacisme: ['Itacisme possible (voyelles confondues)', '#e0a030'] };
  const FAUTES = [
    ['Haplographie', 'Une lettre, une syllabe ou un mot écrit deux fois dans le modèle n\'est copié qu\'une fois.', 'En Jg 20,13 l\'hébreu lit « les fils de Benjamin » sans le mot « fils » (bny bnymn → bnymn) : le copiste a sauté l\'une des deux séquences identiques.'],
    ['Dittographie', 'Le copiste répète par erreur une lettre, un mot ou une ligne.', 'En Is 30,30 le grand rouleau de Qumrân (1QIsaᵃ) répète un groupe de mots ; en 1 Th 2,7 « nous avons été doux (ēpioi) » / « petits enfants (nēpioi) » : le n final du mot précédent a pu être doublé ou perdu.'],
    ['Homéotéleute (saut du même au même)', 'L\'œil du copiste saute d\'un mot à un mot identique ou à une fin semblable plus loin : tout ce qui est entre les deux disparaît.', 'En 1 Jn 2,23, certains manuscrits omettent la seconde moitié du verset (« qui confesse le Fils a aussi le Père ») parce que les deux moitiés finissent par « a le Père ».'],
    ['Homéoarcton', 'Même mécanisme que l\'homéotéleute, mais à partir de débuts de mots ou de lignes semblables.', 'Saut entre deux lignes commençant par « et il dit » ou par le même nom propre.'],
    ['Métathèse', 'Inversion de deux lettres ou de deux mots.', 'En hébreu, confusion possible de ksb / kbs (« agneau ») ; en grec, ordre « Christ Jésus » / « Jésus Christ » (variante fréquente chez Paul).'],
    ['Confusion de lettres semblables', 'Lettres graphiquement proches confondues à la copie.', 'Hébreu : daleth ד / resh ר (Aram / Édom en 2 S 8,12-13 et 1 Ch 18,11-12), beth ב / kaph כ, waw ו / yod י, he ה / heth ח. Grec onciale : Ε / Θ / Ο / Σ, ΛΛ / Μ.'],
    ['Itacisme', 'Confusion de voyelles prononcées de la même façon en grec tardif (η, ι, υ, ει, οι).', 'ἡμῖν « à nous » / ὑμῖν « à vous » ; ἔχομεν « nous avons » / ἔχωμεν « ayons » en Rm 5,1.'],
    ['Mauvaise séparation des mots', 'Écriture continue (scriptio continua) mal découpée.', 'En Mc 10,40, ἀλλ᾽ οἷς / ἄλλοις ; en hébreu, regroupement différent des consonnes (Am 6,12).'],
    ['Glose et ajout explicatif', 'Une note marginale ou une explication passe dans le texte.', 'Jn 5,3b-4 (l\'ange qui agite l\'eau), 1 Jn 5,7-8 (le « comma johannique »).'],
    ['Harmonisation', 'Le copiste aligne un texte sur un passage parallèle mieux connu.', 'Notre Père de Lc 11,2-4 complété d\'après Mt 6,9-13 dans les manuscrits byzantins ; Mt 17,21 importé de Mc 9,29.'],
    ['Correction doctrinale ou de convenance', 'Modification volontaire pour éviter une difficulté.', 'Lc 2,33 « son père et sa mère » devenu « Joseph et sa mère » ; corrections des scribes (tiqqunê sopherim) en Gn 18,22.'],
    ['Leçon conflate', 'Combinaison de deux leçons connues du copiste.', 'Lc 24,53 « louant et bénissant Dieu » combine « louant Dieu » et « bénissant Dieu ».']];
  const CRITERES = ['Préférer la leçon la plus difficile (lectio difficilior), qui explique l\'apparition des autres.', 'Préférer souvent la leçon la plus courte (lectio brevior), sauf accident de copie (homéotéleute).',
    'Peser les manuscrits (âge, qualité, familles) plutôt que les compter.', 'Préférer la leçon conforme au style et à la pensée de l\'auteur.', 'Rejeter les harmonisations avec les passages parallèles.',
    'Expliquer l\'origine de chaque variante : accident (involontaire) ou correction (volontaire).'];
  const TCRX = /manuscrit|hébreu|grec|syriaque|latin|araméen|samaritain|Qumr|texte (massorétique|obscur|incertain|difficile|corrompu|probablement)|corrig|conjectur|leçon|ancienne version|versions anciennes|Septante|LXX|Vulgate|autre lecture|autre traduction|littéralement|litt\./i;
  async function pageCritique(pb, pc, pv) {
    const b0 = book(pb) || book('jn');
    setTop('Critique textuelle', 'Variantes, accidents de copie et témoins du texte', true);
    const v = view();
    const sel = el('select', { class: 'field' }, GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => el('option', { value: id, selected: id === b0.id, text: book(id).name })))));
    const ch = el('input', { class: 'field', type: 'number', min: 0, value: pc || 1 }), vs = el('input', { class: 'field', value: pv || '', placeholder: 'ex. 1-18 (vide = tout le chapitre)' });
    const out = el('div');
    v.append(el('div', { class: 'card' }, el('div', { class: 'form-grid' },
      el('div', null, el('div', { class: 'muted', text: 'Livre' }), sel), el('div', null, el('div', { class: 'muted', text: 'Chapitre' }), ch), el('div', null, el('div', { class: 'muted', text: 'Versets' }), vs)),
      el('button', { class: 'btn primary', style: 'margin-top:10px;width:100%;height:44px', onclick: () => go('#/critique/' + sel.value + '/' + ch.value + '/' + vs.value.trim()) }, 'Analyser ce passage')), out);
    if (!pb) { out.append(guideCritique()); return; }
    scrollToEl(out);
    const b = book(pb), c = +pc, nt = NTB.has(b.id);
    const wanted = parseVerses(pv || '');
    const inR = n => !wanted || wanted.includes(n);
    out.append(el('div', { class: 'muted', text: 'Analyse en cours…' }));
    const [okTc] = await Promise.all([(nt || HEBB.has(b.id) ? loadScript('data/tc/' + (nt ? 'nt_' : 'ot_') + b.id + '.js', () => tcD[(nt ? 'nt/' : 'ot/') + b.id]) : Promise.resolve(false)), loadTcx(),
      ...VERSIONS.map(x => ensureBook(x.id, b.id)), ...NOTEV.map(x => loadNotes(x, b.id))]);
    out.innerHTML = '';
    const ref = b.abbr + ' ' + c + (pv ? ',' + pv : '');
    // 0. apparat détaillé (établi pour l'application)
    const X = (window.BC_TCX || {})[b.id] || {}, XI = X.intro && X.intro[c], XC = X[c] || {};
    const xk = Object.keys(XC).map(Number).filter(inR).sort((a, z) => a - z).filter(n => XC[n].some(e => e.t === 'tc'));
    if (xk.length || XI) {
      const s0 = el('div', { class: 'card gold' }, el('div', { class: 'tt', text: 'Apparat critique détaillé' + (XI ? ' — ' + XI.titre : '') }),
        el('div', { class: 'muted', style: 'margin:4px 0 8px;font-size:13px', text: nt ? 'Rédigé pour l\'application ; chaque leçon citée a été vérifiée automatiquement sur la transcription du manuscrit (papyrus, Sinaïticus, Vaticanus…) ou sur le texte de l\'édition. Chaque mot grec est translittéré et traduit.' : 'Rédigé pour l\'application par comparaison directe des témoins (texte massorétique, Septante, Vulgate, Qumrân), avec les notes de la TOB ; chaque leçon citée a été vérifiée automatiquement dans le texte du témoin. Chaque mot étranger est translittéré et traduit.' }));
      if (XI) s0.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Les témoins du texte pour ce chapitre' }), el('div', { class: 'rs', text: 'Quels manuscrits et quelles versions ?' })), bd => { bd.append(bullets(XI.temoins), el('div', { class: 'retenir' }, el('b', { text: 'Bilan : ' }), XI.bilan)); }, false));
      xk.forEach(n => XC[n].filter(e => e.t === 'tc').forEach(e => s0.append(tcxNode(b, c, n, e))));
      out.append(s0);
    }
    // 1. variantes / ketiv-qeré
    const tc = (tcD[(nt ? 'nt/' : 'ot/') + b.id] || {})[c] || {};
    const sec1 = el('div', { class: 'card' }, el('div', { class: 'tt', text: nt ? '1. Variantes du texte grec (apparat de la SBLGNT)' : '1. Ketiv et qeré (texte massorétique)' }));
    const keys = Object.keys(tc).map(Number).filter(inR).sort((a, x) => a - x);
    if (nt) {
      sec1.append(el('div', { class: 'muted', style: 'margin:4px 0 8px', text: 'Pour chaque lieu variant : la leçon retenue par la SBLGNT (avant le crochet) et les autres leçons, avec les éditions qui les soutiennent. ' + Object.entries(EDS).slice(0, 5).map(([k, d]) => k + ' = ' + d).join(' ; ') + '.' }));
      if (!keys.length) sec1.append(el('div', { class: 'p', text: 'Aucune variante significative signalée par l\'apparat de la SBLGNT dans ce passage (les éditions critiques concordent).' }));
      keys.forEach(n => tc[n].forEach(u => {
        const hint = tcHint(u, b.id, c, n);
        sec1.append(el('div', { class: 'tcu' },
          el('div', { class: 'tcref', text: b.abbr + ' ' + c + ',' + n }),
          el('div', null, el('span', { class: 'serif', style: 'font-size:17px', text: u.l }), el('span', { class: 'muted', text: '  ' + u.e.join(', ') })),
          u.r.map(r => el('div', { class: 'tcr' }, el('span', { class: 'tbadge sm', style: 'background:' + KIND[r.k][1], text: KIND[r.k][0] }),
            el('span', { class: 'serif', style: 'font-size:16px', text: ' ' + r.t }), el('span', { class: 'muted', text: '  ' + r.e.join(', ') }), r.g ? el('div', { class: 'tcg', text: 'Mot à mot : ' + r.g }) : null)),
          u.g ? el('div', { class: 'tcg', text: 'Leçon retenue, mot à mot : ' + u.g }) : null,
          el('div', { class: 'tchint' }, chipFor(hint || sblNote(u)), ' ', hint || sblNote(u))));
      }));
    } else {
      sec1.append(el('div', { class: 'muted', style: 'margin:4px 0 8px', text: 'Le ketiv (« écrit ») est la forme consonantique transmise ; le qeré (« à lire ») est la lecture recommandée par les massorètes en marge. Ces doublets signalent souvent une correction de copie, une forme ancienne ou une lecture par respect (euphémisme).' }));
      if (!keys.length) sec1.append(el('div', { class: 'p', text: 'Aucun ketiv/qeré dans ce passage.' }));
      keys.forEach(n => tc[n].forEach(([k, q, g, sn, lem]) => sec1.append(el('div', { class: 'tcu' }, el('div', { class: 'tcref', text: b.abbr + ' ' + c + ',' + n }),
        el('div', { class: 'row', style: 'gap:18px;flex-wrap:wrap;direction:rtl;justify-content:flex-end' },
          el('div', null, el('div', { class: 'muted', style: 'direction:ltr', text: 'Ketiv (écrit)' }), el('div', { class: 'orig rtl', text: k })),
          el('div', null, el('div', { class: 'muted', style: 'direction:ltr', text: 'Qeré (à lire)' }), el('div', { class: 'orig rtl', text: q }))),
        g ? el('div', { class: 'tcg' }, el('b', { text: 'Sens : « ' + g + ' »' }), ' — racine ', el('span', { class: 'orig', style: 'font-size:16px', text: lem || '' }), sn ? ' (Strong H' + sn + ')' : '', '. ', chipFor(kqWhy(k, q)), ' ', kqWhy(k, q)) : el('div', { class: 'tcg' }, chipFor(kqWhy(k, q)), ' ', kqWhy(k, q))))));
    }
    out.append(sec1);
    out.append(await msSection(b, c, inR, nt));
    // 1 bis. les témoins anciens verset par verset, chacun traduit
    {
      const W = nt ? [['grec', 'Grec (SBLGNT)', 'Crampon'], ['vulgate', 'Vulgate latine', 'Glaire']] : [['hebreu', 'Hébreu (texte massorétique)', 'Rabbinat'], ['septante', 'Septante grecque', 'Giguet'], ['vulgate', 'Vulgate latine', 'Glaire']];
      const getV = (id, n) => ((texts[id + '/' + b.id] || {})[c] || []).find(z => z.n === n);
      const nn0 = [...new Set(((texts[W[0][0] + '/' + b.id] || {})[c] || []).map(y => y.n))].filter(inR).sort((a, z) => a - z);
      const wc = t => (t || '').split(/\s+/).filter(Boolean).length;
      const box = el('div');
      let nflag = 0;
      nn0.forEach(n => {
        const rows = W.map(([id, lab, trad]) => { const y = getV(id, n); return y ? [id, lab, trad, y] : null; }).filter(Boolean);
        let flag = '';
        if (!nt) { const m = getV('hebreu', n), l = getV('septante', n); if (m && l) { const r = wc(l.text) / Math.max(1, wc(m.text)); if (r < 0.75) flag = 'La Septante est nettement plus courte : à comparer'; else if (r > 1.33) flag = 'La Septante est nettement plus longue : à comparer'; } else if (m && !l) flag = 'Verset absent de la Septante (ou numéroté autrement)'; }
        if (flag) nflag++;
        box.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', style: 'font-size:15px', text: b.abbr + ' ' + c + ',' + n }), flag ? el('div', { class: 'rs', style: 'color:var(--gold)', text: '⚑ ' + flag }) : el('div', { class: 'rs', text: rows.map(r => r[1].split(' ')[0]).join(' · ') })), bd => {
          if (flag) bd.append(el('div', { class: 'msv-n', style: 'margin-bottom:6px' }, el('b', { text: 'Commentaire : ' }), /courte/.test(flag) ? 'La Septante a moins de mots que l\'hébreu : soit le traducteur grec a abrégé ou omis (parfois par saut du même au même), soit il traduisait un texte hébreu plus court que le TM (cas fréquent en Jérémie, Job, Samuel), soit le TM a reçu des ajouts. Comparez phrase par phrase les deux traductions françaises ci-dessous, puis consultez la Vulgate.' : /longue/.test(flag) ? 'La Septante a plus de mots : traduction explicative, ajout d\'une précision, harmonisation avec un passage voisin, ou texte hébreu de départ plus long que le TM. Repérez ce qui est en plus dans la traduction française de la Septante.' : 'La numérotation diffère souvent entre l\'hébreu et la Septante : vérifiez le verset voisin avant de conclure à une absence.'));
          rows.forEach(([id, lab, trad, y]) => bd.append(el('div', { class: 'wit' }, el('div', { class: 'wit-h', text: lab }), el('div', { class: id === 'hebreu' ? 'orig rtl' : 'serif', style: id === 'hebreu' ? 'text-align:right' : 'font-size:16px', text: y.orig || '' }), el('div', { class: 'wit-fr' }, el('span', { class: 'muted', text: 'Traduction (' + trad + ') : ' }), y.text))));
        }, !!flag && nflag <= 6));
      });
      out.append(el('div', { class: 'card' }, el('div', { class: 'tt', text: nt ? 'Le grec et la Vulgate, verset par verset' : 'Les trois grands témoins, verset par verset' }),
        el('div', { class: 'muted', style: 'margin:4px 0 8px;font-size:13px', text: nt ? 'Le texte grec et la traduction latine de saint Jérôme, chacun avec sa traduction française, pour repérer les différences.' : 'Le texte hébreu massorétique, la Septante (traduction grecque, IIIe-Ier s. av. J.-C.) et la Vulgate (traduction latine de saint Jérôme), chacun avec sa traduction française. ⚑ signale, par un calcul automatique, une différence de longueur notable entre l\'hébreu et la Septante : un indice à vérifier, pas une conclusion.' }), box));
    }
    // 2. témoins : présence et longueur des versets dans chaque version
    const vers = VERSIONS.filter(x => stat(x.id, b.id));
    const allN = new Set(); vers.forEach(x => ((texts[x.id + '/' + b.id] || {})[c] || []).forEach(y => { if (inR(y.n)) allN.add(y.n); }));
    const nums = [...allN].sort((a, x) => a - x);
    const flags = [];
    const table = el('table', { class: 'ptable', style: 'min-width:' + (80 + vers.length * 90) + 'px' },
      el('thead', null, el('tr', null, el('th', { class: 'vcol', text: 'v.' }), vers.map(x => el('th', { style: 'border-top:3px solid ' + x.color, text: x.short })))),
      el('tbody', null, nums.map(n => el('tr', null, el('td', { class: 'vcol', text: c + ',' + n }), vers.map(x => {
        const y = ((texts[x.id + '/' + b.id] || {})[c] || []).find(z => z.n === n);
        const g = gapFor(x.id, b.id, c, n);
        if (!y) { flags.push([n, x, g]); return el('td', { class: 'tcabs', title: g ? g.m : 'absent', text: g && g.crit ? 'omis (crit.)' : '—' }); }
        const w = (y.orig || y.text).split(/\s+/).length;
        return el('td', { style: 'text-align:center', text: w + ' mots' });
      })))));
    out.append(el('div', { class: 'card' }, el('div', { class: 'tt', text: '2. Les témoins : le passage dans chaque version' }),
      el('div', { class: 'muted', style: 'margin:4px 0 8px', text: 'Nombre de mots par verset dans chaque version. Un « — » signale un verset absent : omission d\'un témoin, numérotation différente, ou ajout dans les autres. Comparez l\'hébreu, la Septante et la Vulgate pour l\'Ancien Testament, le grec et les traductions pour le Nouveau.' }),
      el('div', { class: 'pscroll' }, table),
      flags.length ? el('div', { class: 'p', style: 'margin-top:8px', text: 'Absences relevées : ' + flags.map(([n, x]) => x.short + ' ' + c + ',' + n).join(' ; ') + '.' }) : el('div', { class: 'p', style: 'margin-top:8px', text: 'Tous les versets sont présents dans toutes les versions disponibles.' }),
      el('div', { class: 'row', style: 'margin-top:8px' }, el('button', { class: 'btn sm', onclick: () => go('#/exegese/' + b.id + '/' + c + '/' + (pv || '')) }, '✦ Lire les versions côte à côte'))));
    // 3. accidents de copie possibles (détection automatique)
    const pistes = [];
    const orig = (texts[(nt ? 'grec' : 'hebreu') + '/' + b.id] || {})[c] || [];
    orig.filter(y => inR(y.n)).forEach(y => {
      const ws = (y.orig || y.text).split(/\s+/).map(w => w.replace(/[^\p{L}\p{M}]/gu, '')).filter(Boolean);
      for (let i = 1; i < ws.length; i++) if (norm(ws[i]) === norm(ws[i - 1]) && ws[i].length > 1) pistes.push(['Dittographie possible', c + ',' + y.n, 'mot répété deux fois de suite : « ' + ws[i] + ' » (peut aussi être une répétition voulue, emphatique).']);
    });
    flags.forEach(([n, x, g]) => {
      if (g && g.crit) { pistes.push(['Omission ou ajout (critique textuelle)', c + ',' + n, x.short + ' ne lit pas ce verset : ' + g.m]); return; }
      const prev = ((texts[x.id + '/' + b.id] || {})[c] || []).find(z => z.n === n - 1);
      const full = vers.map(z => ((texts[z.id + '/' + b.id] || {})[c] || []).find(q => q.n === n)).find(Boolean);
      if (prev && full) {
        const last = s => norm((s.orig || s.text).trim().split(/\s+/).pop() || '').replace(/[^\p{L}]/gu, '');
        if (last(prev) && last(prev) === last(full)) pistes.push(['Homéotéleute possible', c + ',' + n, x.short + ' omet ce verset ; il finit comme le verset précédent (« ' + last(full) + ' ») : saut du même au même ?']);
      }
    });
    if (nt) keys.forEach(n => tc[n].forEach(u => { const h = tcHint(u, b.id, c, n); if (h) pistes.push([h.split(' :')[0], c + ',' + n, h]); }));
    out.append(el('div', { class: 'card' }, el('div', { class: 'tt', text: '3. Accidents de copie : pistes à vérifier' }),
      el('div', { class: 'muted', style: 'margin:4px 0 8px', text: 'Repérage automatique de cas typiques (mots répétés, omissions dont la fin rappelle le verset voisin, variantes d\'ordre ou de voyelles). Ce sont des hypothèses de travail : vérifiez-les dans l\'apparat critique (BHS/BHQ, NA28) et les commentaires.' }),
      pistes.length ? el('ul', { class: 'bul' }, pistes.map(([t, r, d]) => el('li', null, el('b', { text: t + ' — ' + b.abbr + ' ' + r + ' : ' }), d))) : el('div', { class: 'p', text: 'Aucun cas typique détecté automatiquement dans ce passage.' })));
    // 4. notes critiques des éditions
    const nn = [];
    const nAll = [];
    NOTEV.forEach(vid => { const d = (notesD[vid + '/' + b.id] || {})[c] || {}; Object.keys(d).forEach(k => { const n = parseInt(k, 10); if (!inR(n)) return; d[k].forEach(t => { if (TCRX.test(t)) nn.push([vid, k, t]); else nAll.push([vid, k, t]); }); }); });
    nAll.sort((a, x) => parseInt(a[1], 10) - parseInt(x[1], 10));
    nn.sort((a, x) => parseInt(a[1], 10) - parseInt(x[1], 10));
    out.append(el('div', { class: 'card' }, el('div', { class: 'tt', text: '4. Ce que disent les notes des éditions' }),
      el('div', { class: 'muted', style: 'margin:4px 0 8px', text: 'Notes de la TOB et de la traduction liturgique qui portent sur le texte (manuscrits, versions anciennes, hébreu ou grec obscur, autre lecture possible).' }),
      nn.length ? nn.map(([vid, k, t]) => el('div', { class: 'tcu' }, el('div', { class: 'tcref', text: (vid === 'tob' ? 'TOB' : 'Liturgique') + ' — ' + b.abbr + ' ' + c + ',' + k }), el('div', { class: 'p', style: 'font-size:14px', text: t }))) : el('div', { class: 'p', text: 'Aucune note de critique textuelle dans ce passage.' })));
    if (nAll.length) out.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Toutes les autres notes des éditions sur ce passage (' + nAll.length + ')' }), el('div', { class: 'rs', text: 'Histoire, géographie, renvois bibliques, sens des mots' })), bd => nAll.forEach(([vid, k, t]) => bd.append(el('div', { class: 'tcu' }, el('div', { class: 'tcref', text: (vid === 'tob' ? 'TOB' : 'Liturgique') + ' — ' + b.abbr + ' ' + c + ',' + k }), el('div', { class: 'p', style: 'font-size:14px', text: t })))), false));
    // 5. ressources
    const osisB = OSIS_EN[b.id] || b.en || b.id;
    out.append(el('div', { class: 'card' }, el('div', { class: 'tt', text: '5. Aller plus loin : manuscrits et apparats' }),
      el('div', { class: 'links' }, [
        nt ? ['NT.VMR (Münster) : manuscrits grecs en images', 'https://ntvmr.uni-muenster.de/manuscript-workspace'] : ['Manuscrits de la mer Morte (Leon Levy Digital Library)', 'https://www.deadseascrolls.org.il/explore-the-archive'],
        nt ? ['Codex Sinaiticus en ligne', 'https://codexsinaiticus.org/fr/'] : ['Codex de Leningrad (Internet Archive)', 'https://archive.org/details/Leningrad_Codex'],
        ['BibleHub : textes originaux et versions du passage', 'https://biblehub.com/text/' + (b.en || '').toLowerCase().replace(/\s+/g, '_') + '/' + c + '-' + ((wanted && wanted[0]) || 1) + '.htm'],
        ['NET Bible : notes de critique textuelle (anglais)', 'https://netbible.org/bible/' + encodeURIComponent((b.en || '') + ' ' + c)],
        ...(b.sef ? [['Sefaria : texte hébreu, Targum et commentaires juifs (Rashi, Ibn Ezra…) de ce chapitre', 'https://www.sefaria.org/' + b.sef.replace(/ /g, '_') + '.' + c + '?lang=bi']] : []),
        ['Deutsche Bibelgesellschaft : ' + (nt ? 'Nestle-Aland 28' : 'BHS') + ' en ligne (texte)', 'https://www.academic-bible.com/en/online-bibles/']
      ].map(([t, u]) => el('a', { class: 'link', href: '#', onclick: e => { e.preventDefault(); openUrl(u); } }, el('span', { text: t }), el('span', { class: 'muted', text: u.replace(/^https:\/\//, '') }))))));
    out.append(el('div', { class: 'card' }, el('div', { class: 'tt', text: 'Bibliographie : éditions critiques de référence' }), bullets(nt ? ED_NT : ED_OT)));
    out.append(guideCritique());
    out.append(el('div', { class: 'row', style: 'margin-top:10px' }, el('button', { class: 'btn', onclick: () => share(critiqueText(ref, sec1, pistes, nn), 'Critique textuelle ' + ref) }, ANDROID ? 'Partager l\'analyse' : 'Copier l\'analyse')));
  }
  const loadTcx = () => loadScript('data/tcx.js', () => window.BC_TCX && window.BC_TCX.ne).then(() => Promise.all([loadScript('data/tcx_at.js', () => window.BC_TCX && window.BC_TCX.gn), loadScript('data/tcx_nt.js', () => window.BC_TCX && window.BC_TCX.mt)]));
  const OSIS_EN = {};
  // ---- manuscripts : Qumrân (AT) et plus anciens manuscrits grecs (NT)
  window.BC_DSS = (b, d) => { (window.DSSD = window.DSSD || {})[b] = d; };
  window.BC_NTMS = (b, d) => { (window.NTMSD = window.NTMSD || {})[b] = d; };
  const MSN = { '01': ['א', 'Codex Sinaïticus', 'IVe s.'], '02': ['A', 'Codex Alexandrinus', 'Ve s.'], '03': ['B', 'Codex Vaticanus', 'IVe s.'], '04': ['C', 'Codex Ephraemi rescriptus', 'Ve s.'], '05': ['D', 'Codex Bezae', 'Ve s.'], '032': ['W', 'Codex Washingtonianus', 'IVe-Ve s.'], '029': ['T', 'Codex Borgianus', 'Ve s.'], P45: ['𝔓45', 'papyrus Chester Beatty I', 'IIIe s.'], P46: ['𝔓46', 'papyrus Chester Beatty II', 'vers 200'], P47: ['𝔓47', 'papyrus Chester Beatty III', 'IIIe s.'], P52: ['𝔓52', 'papyrus Rylands', 'IIe s.'], P66: ['𝔓66', 'papyrus Bodmer II', 'vers 200'], P72: ['𝔓72', 'papyrus Bodmer VII-VIII', 'IIIe-IVe s.'], P75: ['𝔓75', 'papyrus Bodmer XIV-XV', 'IIIe s.'], P4: ['𝔓4', 'papyrus', 'IIIe s.'], P64: ['𝔓64', 'papyrus Magdalen', 'vers 200'], P1: ['𝔓1', 'papyrus d\'Oxyrhynque', 'IIIe s.'], P115: ['𝔓115', 'papyrus d\'Oxyrhynque', 'IIIe-IVe s.'] };
  const msName = s => { const m = MSN[s]; if (m) return m[0] + ' (' + s + ') — ' + m[1] + ', ' + m[2]; if (/^P\d/.test(s)) return '𝔓' + s.slice(1) + ' — papyrus antérieur à 400'; if (/^0\d/.test(s)) return 'Onciale ' + s + ' (antérieure à 400)'; return s; };
  const scrollName = s => { if (s === '1Qisaa') return '1QIsᵃ — grand rouleau d\'Isaïe (grotte 1, IIe s. av. J.-C.)'; const m = /^(\d+)Q(\d+\w*)$/.exec(s); if (m) return s + ' — grotte ' + m[1] + ' de Qumrân, manuscrit n° ' + m[2]; if (/^Mur/.test(s)) return s + ' — Wadi Murabbaʿat'; if (/Hev|Se/.test(s)) return s + ' — Naḥal Ḥever / Seʾelim'; if (/^Mas/.test(s)) return s + ' — Massada'; return s; };
  const DSS_BOOKS = new Set(['1re','1sa','2ch','2re','2sa','abd','ag','am','dn','dt','es','ex','ez','gn','hab','is','jb','jg','jl','jon','jos','jr','lm','lv','mi','ml','na','nb','os','prv','ps','qo','rt','sg','so','za']), NTMS_BOOKS = new Set(['1co','1jn','1pe','1th','1ti','2co','2jn','2pe','2th','2ti','3jn','ac','col','eph','ga','he','jas','jn','jude','lc','mk','mt','ph','phm','re','ro','ti']);
  const VK = { sub: ['Leçon différente', '#E07B39'], add: ['Plus (mots en plus)', '#4CAF7A'], om: ['Moins (mots absents)', '#C05E8E'], tr: ['Ordre des mots différent', '#9B6BD3'], gr: ['Petite différence grammaticale', '#4A8FD8'], or: ['Orthographe ou prononciation', '#8C95B0'] };
  // ---- commentaire automatique de chaque variante (règles de la critique textuelle)
  const gN = t => norm(t || '').replace(/[^a-zα-ωא-ת ]/g, '').replace(/ς/g, 'σ').trim();
  const hCons = t => (t || '').normalize('NFD').replace(/[^א-ת ]/g, '').replace(/[ךםןףץ]/g, c => 'כמנפצ'['ךםןףץ'.indexOf(c)]);
  const CONF = [['ד', 'ר', 'daleth et resh'], ['ו', 'י', 'waw et yod'], ['ב', 'כ', 'beth et kaph'], ['ה', 'ח', 'hé et heth'], ['ה', 'ת', 'hé et taw'], ['מ', 'ס', 'mem et samek'], ['נ', 'כ', 'noun et kaph'], ['ע', 'צ', 'ayin et tsadé']];
  const GSMALL = new Set(['ο', 'η', 'το', 'τον', 'την', 'του', 'τησ', 'τω', 'τη', 'οι', 'αι', 'τα', 'των', 'τοισ', 'ταισ', 'τουσ', 'τασ', 'και', 'δε', 'γαρ', 'ουν', 'τε', 'αυτου', 'αυτω', 'αυτον', 'αυτοισ', 'αυτων', 'μου', 'σου', 'ημων', 'υμων']);
  const DIAGK = { acc: ['Faute involontaire', '#D9534F'], vol: ['Modification volontaire', '#E08A2E'], non: ['Pas de faute de copie', '#3FA36B'], min: ['Diagnostic', '#6C7A99'] };
  const diagChip = (k, lab) => el('span', { class: 'diag diag-' + k, title: DIAGK[k][0] }, el('b', { text: (k === 'min' ? '' : DIAGK[k][0] + ' · ') }), lab);
  function autoNote(x, ctx) {
    const nt = ctx.nt, out = []; let D = ['min', 'Cause à déterminer'];
    const same = ctx.all.filter(e => (e.v || []).some(y => y.k === x.k && gN(y.q) === gN(x.q) && gN(y.m) === gN(x.m))).length;
    if (x.k === 'or') return { d: ['non', 'Pas de faute de sens : orthographe'], t: nt ? 'Différence d\'orthographe (itacisme : ει/ι, αι/ε, ο/ω prononcés de même ; abréviation ou chiffre) : sans incidence sur le sens.' : 'Différence d\'orthographe ou de prononciation (lettres gutturales א ה ח ע, lettres-voyelles) : sans incidence sur le sens ; typique de l\'orthographe de Qumrân.' };
    if (x.k === 'gr') D = ['min', 'Variation grammaticale mineure'], out.push('Variation grammaticale mineure (' + (x.d || '') + ') : les copistes ajoutent ou omettent facilement ces petits mots ; le sens change peu.');
    if (x.k === 'tr') D = ['min', 'Ordre des mots'], out.push('Ordre des mots différent : variation fréquente, souvent stylistique ; elle touche rarement le sens.');
    const NZ = nt ? gN : (t => hCons(t).replace(/[וי]/g, '')), mw = NZ(x.m).split(' ').filter(Boolean), qw = NZ(x.q).split(' ').filter(Boolean);
    if (x.k === 'om' || x.k === 'add') {
      const seg = x.k === 'om' ? mw : qw, base = ctx.baseW || [];
      const last = seg[seg.length - 1], first = seg[0];
      const occ = w => base.filter(b => b === w).length;
      if (nt && seg.length && seg.every(w => GSMALL.has(w))) D = ['min', 'Petit mot ajouté ou omis'], out.push('Petit mot (article, conjonction, pronom) ' + (x.k === 'om' ? 'absent' : 'ajouté') + ' : variation stylistique courante chez les copistes.');
      else if (seg.length >= 2 && last && occ(last) >= 2) D = ['acc', 'Faute probable : homéotéleute'], out.push((x.k === 'om' ? 'Omission' : 'Ajout') + ' d\'un segment qui finit par « ' + last + ' », mot qui revient dans le verset : saut du même au même (homéotéleute) possible, l\'œil du copiste ayant glissé d\'une occurrence à l\'autre.');
      else if (seg.length >= 2 && first && occ(first) >= 2) D = ['acc', 'Faute probable : homéoarcton'], out.push((x.k === 'om' ? 'Omission' : 'Ajout') + ' d\'un segment qui commence comme un autre passage du verset : homéoarcton possible.');
      else if (x.k === 'add') D = ['vol', 'Ajout probable (explicatif ou harmonisant)'], out.push('Le manuscrit a des mots en plus : ajout explicatif ou harmonisation (avec un passage parallèle ou le contexte), ou bien omission accidentelle dans les autres témoins. Critère habituel : la leçon la plus courte est souvent préférable, sauf si l\'omission s\'explique par un accident.');
      else D = ['min', 'Omission : accidentelle ou volontaire'], out.push('Le manuscrit n\'a pas ces mots : omission accidentelle ou volontaire, ou bien ajout plus tardif dans le texte de base. Comparer avec les autres témoins anciens.');
    }
    if (x.k === 'sub') {
      if (!nt) {
        const a = hCons(x.m).replace(/[ וי]/g, ''), b = hCons(x.q).replace(/[ וי]/g, '');
        let conf = null;
        if (a.length === b.length) { const d = [...a].map((c, i) => [c, b[i]]).filter(([c, z]) => c !== z); if (d.length === 1) conf = CONF.find(([p, q2]) => (d[0][0] === p && d[0][1] === q2) || (d[0][0] === q2 && d[0][1] === p)); }
        if (conf) D = ['acc', 'Faute probable : confusion de lettres (' + conf[2] + ')'], out.push('Les deux leçons ne diffèrent que par une lettre de forme voisine (' + conf[2] + ') : confusion graphique probable de la part d\'un copiste.');
        else if (a && b && a.length === b.length && [...a].sort().join('') === [...b].sort().join('')) D = ['acc', 'Faute probable : métathèse'], out.push('Mêmes lettres dans un ordre différent : métathèse (inversion de lettres).');
        else if (a.slice(-3) && (a.includes(b.slice(1, 4)) || b.includes(a.slice(1, 4))) && a.length > 2) D = ['min', 'Autre forme grammaticale'], out.push('Même racine, forme grammaticale différente (personne, nombre, préfixe ou suffixe) : à examiner selon le contexte.');
        else D = ['min', 'Leçon différente : cause à déterminer'], out.push('Mot ou expression différente : variante de sens. Critères : la leçon la plus difficile, celle qui explique l\'apparition des autres, l\'accord avec la Septante ou les autres témoins.');
      } else {
        const st = w => w.slice(0, Math.max(3, Math.min(5, w.length - 2)));
        if (mw.length === 1 && qw.length === 1 && st(mw[0]) === st(qw[0])) D = ['min', 'Autre forme grammaticale'], out.push('Même mot sous une autre forme (temps, mode, cas, nombre) : correction grammaticale ou accord avec le contexte.');
        else D = ['min', 'Leçon différente : cause à déterminer'], out.push('Leçon différente : variante de sens à examiner. Critères : la leçon la plus difficile, la plus courte, celle qui explique les autres, l\'accord des témoins les plus anciens et le style de l\'auteur.');
      }
    }
    out.push(same <= 1 ? 'Leçon isolée (un seul témoin ancien ici) : souvent une particularité ou une faute de ce copiste.' : 'Leçon partagée par ' + same + ' témoins anciens : elle mérite d\'être prise au sérieux.');
    return { d: D, t: out.join(' ') };
  }
  function varNode(x, rtl, ctx) {
    const big = rtl ? 'orig rtl' : 'serif';
    return el('div', { class: 'msv' }, el('span', { class: 'tbadge sm', style: 'background:' + VK[x.k][1], text: VK[x.k][0] }),
      x.m ? el('div', { class: 'msv-l' }, el('span', { class: 'muted', text: (rtl ? 'TM' : 'Texte critique') + ' : ' }), el('span', { class: big, style: 'font-size:16px', text: x.m }), x.gm ? el('span', { class: 'tcx-fr', text: ' « ' + x.gm + ' »' }) : null) : null,
      x.q ? el('div', { class: 'msv-l' }, el('span', { class: 'muted', text: 'Manuscrit : ' }), el('span', { class: big, style: 'font-size:16px', text: x.q }), x.gq ? el('span', { class: 'tcx-fr', text: ' « ' + x.gq + ' »' }) : null) : null,
      x.d ? el('div', { class: 'muted', style: 'font-size:13px', text: x.d }) : null,
      ctx ? (A => el('div', { class: 'msv-n' }, diagChip(A.d[0], A.d[1]), ' ', A.t))(autoNote(x, ctx)) : null);
  }
  async function msSection(b, c, inR, nt) {
    const okD = !(nt ? NTMS_BOOKS : DSS_BOOKS).has(b.id) ? false : await loadScript('data/' + (nt ? 'ntms/' : 'dss/') + b.id + '.js', () => (nt ? window.NTMSD : window.DSSD) && (nt ? window.NTMSD : window.DSSD)[b.id]);
    const D = ((nt ? window.NTMSD : window.DSSD) || {})[b.id], C = D && D[c];
    const card = el('div', { class: 'card' }, el('div', { class: 'tt', text: nt ? 'Les plus anciens manuscrits grecs (avant 400)' : 'Les manuscrits de la mer Morte (Qumrân)' }),
      el('div', { class: 'muted', style: 'margin:4px 0 8px;font-size:13px', text: nt ? 'Chaque papyrus et chaque grand codex antérieur à l\'an 400 est comparé mot à mot au texte grec critique (SBLGNT). Seules les lettres réellement conservées comptent ; les différences de pure orthographe (itacisme, abréviations) sont mises à part. Comparaison automatique à vérifier sur les reproductions.' : 'Chaque rouleau biblique de Qumrân (IIIe s. av. J.-C. – Ier s. ap. J.-C.) est comparé mot à mot au texte massorétique. Seules les lettres réellement conservées comptent (les reconstitutions des éditeurs sont écartées) ; l\'orthographe longue de Qumrân (lettres-voyelles) est mise à part. Comparaison automatique à vérifier dans l\'édition DJD.' }));
    if (!C) { card.append(el('div', { class: 'p', text: nt ? 'Aucun manuscrit antérieur à 400 ne contient ce chapitre dans les données disponibles.' : (D ? 'Aucun fragment de Qumrân ne contient ce chapitre.' : 'Aucun manuscrit de ce livre n\'a été retrouvé (ou identifié avec certitude) à Qumrân.') })); return card; }
    const vs = Object.keys(C).map(Number).filter(inR).sort((a, z) => a - z);
    if (!vs.length) { card.append(el('div', { class: 'p', text: 'Aucun manuscrit pour ces versets.' })); return card; }
    let tot = 0;
    vs.forEach(n => {
      const L = C[n], real = L.reduce((a, e) => a + (e.v || []).filter(x => x.k !== 'or').length, 0), abs = L.filter(e => e.abs);
      tot += real + abs.length;
      card.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', style: 'font-size:15px', text: b.abbr + ' ' + c + ',' + n }),
        el('div', { class: 'rs', style: real || abs.length ? 'color:var(--gold)' : '', text: L.length + ' témoin(s) · ' + (abs.length ? abs.length + ' sans ce verset · ' : '') + (real ? real + ' différence(s)' : 'accord avec le texte de base') })), bd => {
        const bv = ((texts[(nt ? 'grec' : 'hebreu') + '/' + b.id] || {})[c] || []).find(y => y.n === n), ctx = { nt, all: L, baseW: nt ? gN(bv ? (bv.orig || bv.text) : '').split(' ') : hCons(bv ? (bv.orig || '') : '').replace(/[וי]/g, '').split(' ').filter(Boolean) };
        if (abs.length) bd.append(el('div', { class: 'msv-n', style: 'margin:4px 0 8px' }, el('b', { text: 'Commentaire : ' }), abs.length >= 2 ? 'Verset absent de ' + abs.length + ' témoins anciens (' + abs.map(e => e.s).join(', ') + ') : il est probablement un ajout postérieur dans les autres manuscrits ; les éditions critiques le mettent entre crochets ou en note, sans nier sa valeur canonique éventuelle.' : 'Verset absent d\'un témoin ancien (' + abs[0].s + ') : omission propre à ce manuscrit ou trace d\'un texte plus court ; comparer avec les autres témoins.'));
        L.forEach(e => {
          const box = el('div', { class: 'ms' }, el('div', { class: 'ms-h' }, el('b', { text: nt ? msName(e.s) : scrollName(e.s) }), e.abs ? null : el('span', { class: 'muted', text: ' · ' + e.n + ' mot(s) lisible(s) sur ' + e.w })));
          if (e.abs) box.append(el('div', { class: 'msv' }, el('span', { class: 'tbadge sm', style: 'background:#C05E8E', text: 'Verset absent' }), el('span', { class: 'muted', text: ' Ce manuscrit ne contient pas ce verset.' })));
          const V = (e.v || []), main = V.filter(x => x.k !== 'or'), orr = V.filter(x => x.k === 'or');
          main.forEach(x => box.append(varNode(x, !nt, ctx)));
          if (!e.abs && !main.length) box.append(el('div', { class: 'muted', style: 'font-size:13px', text: 'Aucune différence de sens dans les mots conservés.' + (e.o || orr.length ? ' ' + ((e.o || 0) + orr.length) + ' variante(s) d\'orthographe.' : '') }));
          else if (orr.length || e.o) box.append(el('div', { class: 'muted', style: 'font-size:12.5px', text: ((e.o || 0) + orr.length) + ' variante(s) d\'orthographe ou de prononciation en plus.' }));
          bd.append(box);
        });
      }, false));
    });
    card.append(el('div', { class: 'tcx-src', text: nt ? 'Source : A. BUNNING, Center for New Testament Restoration, transcriptions électroniques des manuscrits antérieurs à 400 (CC BY-SA 4.0), comparées par Bible Comparée au SBLGNT.' : 'Source : M. G. ABEGG, J. E. BOWLEY et E. M. COOK, transcriptions des rouleaux bibliques de la mer Morte, ETCBC / Text-Fabric (CC BY-NC 4.0), comparées par Bible Comparée au texte de Leningrad (WLC).' }));
    return card;
  }

  const ED_OT = ['Biblia Hebraica Stuttgartensia, éd. K. ELLIGER et W. RUDOLPH, Stuttgart, Deutsche Bibelgesellschaft, 1967-1977 (5e éd. 1997) : texte massorétique et apparat critique de référence.',
    'Biblia Hebraica Quinta, Stuttgart, Deutsche Bibelgesellschaft, 2004- (en cours ; fascicule 20 : Ezra and Nehemiah, éd. D. MARCUS, 2006) : apparat commenté.',
    'Septuaginta, éd. A. RAHLFS, rév. R. HANHART, Stuttgart, Deutsche Bibelgesellschaft, 2006 ; édition critique de Göttingen (Septuaginta. Vetus Testamentum Graecum), en cours.',
    'Biblia Sacra iuxta Vulgatam versionem, éd. R. WEBER et R. GRYSON, Stuttgart, Deutsche Bibelgesellschaft, 5e éd., 2007.',
    'E. TOV, Textual Criticism of the Hebrew Bible, Minneapolis, Fortress, 3e éd., 2012 (manuel de référence).',
    'D. BARTHÉLEMY, Critique textuelle de l\'Ancien Testament, Fribourg / Göttingen, Éditions universitaires / Vandenhoeck & Ruprecht, OBO 50, 5 vol., 1982-2015 (en français ; Esdras-Néhémie au t. 1).'];
  const ED_NT = ['Novum Testamentum Graece, NESTLE-ALAND, 28e éd., Stuttgart, Deutsche Bibelgesellschaft, 2012 : texte et apparat de référence.',
    'The Greek New Testament, United Bible Societies, 5e éd., Stuttgart, 2014 : apparat sélectif avec degré de certitude (A-D).',
    'M. W. HOLMES (éd.), The Greek New Testament: SBL Edition, Atlanta / Bellingham, SBL / Logos, 2010 (texte et apparat utilisés par l\'application).',
    'B. M. METZGER, A Textual Commentary on the Greek New Testament, Stuttgart, Deutsche Bibelgesellschaft, 2e éd., 1994 : justification des choix du comité.',
    'L. VAGANAY et C.-B. AMPHOUX, Initiation à la critique textuelle du Nouveau Testament, Paris, Cerf, 1986 (en français).'];
  const chipFor = t => /homéotéleute|homéoarcton|saut du même/i.test(t) ? diagChip('acc', 'Saut du même au même') : /itacisme/i.test(t) ? diagChip('acc', 'Itacisme') : /métathèse/i.test(t) ? diagChip('acc', 'Métathèse') : /séparation fautive|coupe autrement/i.test(t) ? diagChip('acc', 'Mauvaise coupure des mots') : /confusion/i.test(t) ? diagChip('acc', 'Confusion de lettres') : /haplographie/i.test(t) ? diagChip('acc', 'Haplographie') : /dittographie/i.test(t) ? diagChip('acc', 'Dittographie') : /byzantin|harmonis|ajout/i.test(t) ? diagChip('vol', 'Ajout ou harmonisation probable') : /transposition|ordre/i.test(t) ? diagChip('min', 'Ordre des mots') : diagChip('min', 'Choix des éditions');
  function kqWhy(k, q) {
    const ck = (k || '').replace(/[^א-ת]/g, ''), cq = (q || '').replace(/[^א-ת]/g, '');
    if (/\s/.test(q.trim()) && !/\s/.test(k.trim())) return 'Le qeré coupe autrement les mots : séparation fautive dans le texte écrit (accident de copie).';
    if (ck.length === cq.length && ck.split('').sort().join('') === cq.split('').sort().join('') && ck !== cq) return 'Mêmes lettres dans un autre ordre : métathèse (inversion de lettres par le copiste).';
    if (ck.replace(/[וי]/g, '') === cq.replace(/[וי]/g, '')) return 'Différence de lettres-voyelles (waw / yod) : orthographe ou confusion de lettres de forme voisine (ו / י).';
    if (ck.replace(/[דר]/g, 'D') === cq.replace(/[דר]/g, 'D')) return 'Confusion de lettres de forme voisine (ד daleth / ר resh).';
    if (cq.length > ck.length) return 'Le qeré ajoute une lettre : correction d\'une haplographie possible (lettre écrite une seule fois au lieu de deux).';
    if (cq.length < ck.length) return 'Le qeré supprime une lettre : correction d\'une dittographie possible ou orthographe ancienne.';
    return 'Correction massorétique de la lecture.';
  }
  const SIGX = { TM: 'texte massorétique', LXX: 'Septante', Vg: 'Vulgate', SBLGNT: 'texte grec de l\'application (SBLGNT)', RP: 'texte byzantin (Robinson-Pierpont)', WH: 'Westcott-Hort', '1Qisaa': '1QIsᵃ (Qumrân)' };
  const sigExpand = sg => sg.split(/\s+/).map(t => SIGX[t] || (MSN[t] ? MSN[t][0] + ' ' + MSN[t][1] : /^P\d/.test(t) ? '𝔓' + t.slice(1) : /^\dQ/.test(t) ? t + ' (Qumrân)' : t)).join(', ');
  const sigShort = sg => sg.split(/\s+/).map(t => MSN[t] ? MSN[t][0] : /^P\d/.test(t) ? '𝔓' + t.slice(1) : t).join(' ');
  function tcxNode(b, c, n, e) {
    return el('div', { class: 'tcx' },
      el('div', { class: 'tcref', text: b.abbr + ' ' + c + ',' + n }),
      el('div', { class: 'tcx-lem' }, el('span', { class: /[֐-׿]/.test(e.l) ? 'orig rtl' : 'serif', style: 'font-size:20px', text: e.l }), e.tr ? el('span', { class: 'tcx-tr', text: ' ' + e.tr }) : null, el('span', { class: 'tcx-fr', text: ' « ' + e.fr + ' »' })),
      e.w ? el('div', { class: 'tcx-w' }, e.w.map(([sg, t, f]) => el('div', { class: 'tcx-row' }, el('span', { class: 'tbadge sm', title: sigExpand(sg), style: 'background:' + ({ TM: '#C9A55E', LXX: '#4A8FD8', Vg: '#9B6BD3', SBLGNT: '#C9A55E', RP: '#8C95B0' }[sg] || '#4CAF7A'), text: sigShort(sg) }),
        el('div', { class: 'grow' }, t === '-' ? el('div', { class: 'muted', text: 'verset absent' }) : /^—/.test(t) ? null : el('div', { class: /[\u0590-\u05FF]/.test(t) ? 'orig rtl' : 'serif', style: /[\u0590-\u05FF]/.test(t) ? 'text-align:right;font-size:18px' : 'font-size:15.5px', text: t }), el('div', { class: 'wit-fr', text: f }), (/\s/.test(sg) || MSN[sg] || /^P\d/.test(sg)) ? el('div', { class: 'tcx-src', style: 'margin-top:1px', text: sigExpand(sg) }) : null)))) : null,
      e.f ? el('div', { class: 'tcx-diag' }, el('span', { class: 'muted', style: 'font-size:11px;letter-spacing:1px', text: 'DIAGNOSTIC  ' }), diagChip(e.f.k, e.f.t)) : null,
      el('div', { class: 'p', style: 'margin-top:6px', text: e.n }),
      e.s && e.s.length ? el('div', { class: 'tcx-src', text: 'Sources : ' + e.s.join(' ; ') + '.' }) : null);
  }
  function critiqueText(ref, sec1, pistes, nn) {
    return ['CRITIQUE TEXTUELLE — ' + ref, '', sec1.innerText, '', 'Accidents de copie (pistes) :', ...pistes.map(([t, r, d]) => '- ' + t + ' (' + r + ') : ' + d), '', 'Notes des éditions :', ...nn.map(([v, k, t]) => '- ' + (v === 'tob' ? 'TOB' : 'Liturgique') + ' v. ' + k + ' : ' + t), '', '— Bible Comparée'].join('\n');
  }
  function sblNote(u) {
    const crit = u.e.filter(x => /WH|Treg|NA2/.test(x)).length, byz = u.r.some(r => r.e.length === 1 && r.e[0] === 'RP');
    const parts = [];
    if (crit >= 2) parts.push('La leçon retenue est soutenue par les grandes éditions critiques (' + u.e.join(', ') + ').');
    else parts.push('Les éditions critiques sont partagées : la SBLGNT tranche ici, avec ' + u.e.join(', ') + '.');
    u.r.forEach(r => {
      if (r.k === 'addition') parts.push('L\'ajout « ' + r.t.replace(/^\+\s*/, '') + ' » (' + r.e.join(', ') + ') est une précision ou une harmonisation probable ; selon le critère de la leçon la plus courte, il est jugé secondaire.');
      else if (r.k === 'omission') parts.push('L\'omission (' + r.e.join(', ') + ') peut être accidentelle ou viser à simplifier le texte.');
      else if (r.k === 'substitution') parts.push('La leçon « ' + r.t + ' » (' + r.e.join(', ') + ') ' + (r.e.length === 1 && r.e[0] === 'RP' ? 'est celle du texte byzantin, souvent plus lisse et harmonisée.' : 'est une autre possibilité ancienne à peser selon les critères internes.'));
    });
    if (byz) parts.push('Rappel : le texte byzantin (RP), majoritaire au Moyen Âge, est généralement jugé plus tardif que les témoins alexandrins.');
    return parts.join(' ');
  }
  function tcHint(u, bid, c, n) {
    for (const r of u.r) {
      if (r.k === 'transposition') return 'Transposition : les éditions placent les mêmes mots dans un ordre différent (accident ou style).';
      if (r.k === 'itacisme') return 'Itacisme possible : « ' + u.l + ' » / « ' + r.t + ' » ne diffèrent que par des voyelles prononcées pareil en grec tardif.';
      if (r.k === 'omission' || r.k === 'addition') {
        const seg = r.k === 'addition' ? r.t.replace(/^\+\s*/, '') : u.l;
        const lastSeg = norm(seg.split(/\s+/).pop() || ''), firstSeg = norm(seg.split(/\s+/)[0] || '');
        const vtext = (((texts['grec/' + bid] || {})[c] || []).find(y => y.n === n) || {}).orig || '';
        const w = vtext.split(/\s+/).map(x => norm(x.replace(/[^\p{L}\p{M}]/gu, '')));
        if (lastSeg && w.filter(x => x === lastSeg).length >= 2) return (r.k === 'omission' ? 'Omission' : 'Ajout') + ' : le segment finit par « ' + seg.split(/\s+/).pop() + ' », mot qui revient dans le verset : homéotéleute possible (saut du même au même).';
        if (firstSeg && w.filter(x => x === firstSeg).length >= 2) return (r.k === 'omission' ? 'Omission' : 'Ajout') + ' : le segment commence par un mot qui revient dans le verset : homéoarcton possible.';
        if (r.k === 'addition' && r.e.includes('RP') && r.e.length <= 2) return 'Ajout byzantin : leçon du texte majoritaire (RP), souvent explicative ou harmonisante (lectio brevior ?).';
      }
    }
    return null;
  }
  function guideCritique() {
    return el('div', null,
      acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Typologie des fautes de copistes' }), el('div', { class: 'rs', text: 'Haplographie, dittographie, homéotéleute, confusions… avec exemples' })), body =>
        FAUTES.forEach(([t, d, e]) => body.append(el('div', { class: 'tcu' }, el('div', { class: 'tcref', text: t }), el('div', { class: 'p', style: 'font-size:14px', text: d }), el('div', { class: 'muted', style: 'margin-top:3px', text: 'Exemple : ' + e })))), false),
      acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Critères pour choisir entre deux leçons' }), el('div', { class: 'rs', text: 'Critères internes et externes de la critique textuelle' })), body => body.append(bullets(CRITERES)), false));
  }


  // ================================================================ ATLAS v2 : cartes thématiques, zoom, déplacement, téléchargement
  function loadAtlas() { return loadScript('data/atlas.js', () => window.BC_ATLAS).then(() => window.BC_ATLAS); }
  const J = [35.23, 31.78];
  const MAPS = {
    patriarches: { t: 'Le monde des patriarches', box: [30, 48, 26, 39], regions: [['MÉSOPOTAMIE', 43.5, 34], ['CANAAN', 35.0, 31.9], ['ÉGYPTE', 31.0, 27.5], ['ARAM', 38.2, 35.6]],
      pts: [['Ur', 46.10, 30.96], ['Harrân', 39.03, 36.86], ['Damas', 36.30, 33.51], ['Sichem', 35.28, 32.21], ['Béthel', 35.22, 31.93], ['Hébron (Mambré)', 35.10, 31.53], ['Bersabée', 34.80, 31.25], ['Guérar', 34.60, 31.40], ['Penuel', 35.65, 32.18], ['Memphis', 31.25, 29.85], ['Goshèn', 31.85, 30.75]],
      routes: [['Migration d\'Abraham (Gn 11,31-12,9)', '#E07B39', [[46.10, 30.96, 'Ur'], [44.42, 32.54], [40.9, 34.5], [39.03, 36.86, 'Harrân'], [37.2, 36.2], [36.30, 33.51, 'Damas'], [35.28, 32.21, 'Sichem'], [35.22, 31.93, 'Béthel'], [34.80, 31.25, 'Néguev'], [31.85, 30.75, 'Égypte']]]] },
    exode: { t: 'L\'Exode et la marche au désert', box: [30.5, 36.8, 27.4, 32.4], regions: [['ÉGYPTE', 31.3, 29.2], ['DÉSERT DE SHUR', 33.4, 30.7], ['SINAÏ', 33.8, 29.1], ['MADIÂN', 35.4, 28.4], ['ÉDOM', 35.5, 30.4], ['MOAB', 35.8, 31.4], ['CANAAN', 35.0, 31.9]],
      pts: [['Ramsès', 31.83, 30.80], ['Soukkot', 32.10, 30.55], ['Mara', 32.85, 29.75], ['Élim', 33.05, 29.30], ['Rephidim', 33.65, 28.70], ['Mont Sinaï (Djebel Mousa)', 33.97, 28.54], ['Haçérot', 34.40, 28.95], ['Éçyôn-Guébèr', 34.98, 29.55], ['Qadès-Barnéa', 34.43, 30.69], ['Mont Nebo', 35.73, 31.77], ['Jéricho', 35.44, 31.87]],
      routes: [['Itinéraire traditionnel (route du sud)', '#E07B39', [[31.83, 30.80], [32.10, 30.55], [32.45, 30.25, 'Mer des Roseaux'], [32.85, 29.75], [33.05, 29.30], [33.3, 28.95], [33.65, 28.70], [33.97, 28.54], [34.40, 28.95], [34.98, 29.55], [34.43, 30.69], [35.0, 30.0], [35.6, 30.6], [35.85, 31.3], [35.73, 31.77], [35.44, 31.87]]],
        ['Hypothèse de la route du nord', '#9B6BD3', [[31.83, 30.80], [32.40, 31.05], [32.80, 31.15, 'Lac Sirbonis ?'], [33.6, 30.95], [34.43, 30.69]]]],
      note: 'L\'itinéraire de l\'Exode et l\'emplacement du Sinaï sont discutés ; la carte montre la reconstruction traditionnelle et une hypothèse alternative.' },
    tribus: { t: 'Les douze tribus (Josué 13-19)', box: [34.1, 36.6, 30.6, 33.5], regions: [['ASER', 35.17, 32.97], ['NEPHTALI', 35.62, 33.16], ['ZABULON', 35.27, 32.76], ['ISSACHAR', 35.47, 32.6], ['MANASSÉ', 35.12, 32.4], ['MANASSÉ (Est)', 36.0, 32.75], ['ÉPHRAÏM', 35.25, 32.1], ['BENJAMIN', 35.32, 31.86], ['DAN', 34.88, 31.92], ['JUDA', 35.0, 31.45], ['SIMÉON', 34.72, 31.15], ['RUBEN', 35.78, 31.62], ['GAD', 35.78, 32.15], ['DAN (Nord)', 35.62, 33.32], ['PHILISTINS', 34.5, 31.6]],
      pts: [['Silo', 35.29, 32.05], ['Sichem', 35.28, 32.21], ['Jérusalem (Jébus)', ...J], ['Hébron', 35.10, 31.53], ['Bersabée', 34.80, 31.25], ['Haçor', 35.57, 33.02], ['Megiddo', 35.18, 32.58], ['Guilgal', 35.47, 31.86], ['Jéricho', 35.44, 31.87]] },
    david: { t: 'Le royaume de David et de Salomon', box: [33.5, 39.5, 28.8, 35.8], regions: [['ISRAËL', 35.25, 32.4], ['JUDA', 35.05, 31.45], ['ARAM', 36.6, 33.7], ['AMMON', 36.05, 31.95], ['MOAB', 35.8, 31.35], ['ÉDOM', 35.5, 30.45], ['PHILISTINS', 34.5, 31.65], ['PHÉNICIE', 35.4, 33.6]],
      pts: [['Jérusalem', ...J], ['Hébron', 35.10, 31.53], ['Gabaôn', 35.18, 31.85], ['Gézer', 34.92, 31.86], ['Megiddo', 35.18, 32.58], ['Haçor', 35.57, 33.02], ['Dan', 35.65, 33.25], ['Damas', 36.30, 33.51], ['Hamat', 36.75, 35.13], ['Tadmor (Palmyre)', 38.27, 34.55], ['Tyr', 35.20, 33.27], ['Rabba', 35.93, 31.95], ['Éçyôn-Guébèr', 34.98, 29.55]] },
    royaumes: { t: 'Les deux royaumes : Israël et Juda', box: [34.1, 36.6, 30.6, 33.5], regions: [['ISRAËL (royaume du Nord)', 35.3, 32.55], ['JUDA (royaume du Sud)', 35.0, 31.45], ['PHILISTINS', 34.5, 31.6], ['ARAM-DAMAS', 36.3, 33.2], ['AMMON', 36.0, 31.95], ['MOAB', 35.8, 31.35]],
      pts: [['Samarie (capitale du Nord)', 35.19, 32.28], ['Tirça', 35.33, 32.29], ['Sichem', 35.28, 32.21], ['Béthel (sanctuaire)', 35.22, 31.93], ['Dan (sanctuaire)', 35.65, 33.25], ['Yizréel', 35.33, 32.56], ['Mont Carmel', 35.05, 32.73], ['Ramot de Galaad', 35.85, 32.55], ['Jérusalem (capitale de Juda)', ...J], ['Lakish', 34.85, 31.56], ['Teqoa', 35.22, 31.63], ['Anatot', 35.26, 31.81]] },
    empires: { t: 'Les empires : Assyrie, Babylone, Perse', box: [28, 56, 22, 41], regions: [['ASSYRIE', 43.4, 36.2], ['BABYLONIE', 44.8, 32.2], ['PERSE', 52.5, 30.0], ['MÉDIE', 48.8, 35.4], ['ÉLAM', 48.6, 31.6], ['ÉGYPTE', 31.0, 26.5], ['ARAM', 37.5, 35]],
      pts: [['Ninive', 43.15, 36.36], ['Assur', 43.26, 35.46], ['Babylone', 44.42, 32.54], ['Ur', 46.10, 30.96], ['Suse', 48.26, 32.19], ['Persépolis', 52.89, 29.93], ['Ecbatane', 48.52, 34.80], ['Karkemish', 38.00, 36.83], ['Harrân', 39.03, 36.86], ['Damas', 36.30, 33.51], ['Samarie', 35.19, 32.28], ['Jérusalem', ...J], ['Memphis', 31.25, 29.85], ['Thèbes', 32.65, 25.70], ['Sardes', 28.04, 38.49]],
      routes: [['Déportation à Babylone (597-587)', '#d8554a', [[...J], [36.30, 33.51], [36.75, 35.13], [38.0, 36.83], [40.0, 35.0], [44.42, 32.54]]], ['Retour d\'exil (538)', '#4CAF7A', [[44.42, 32.54], [41.0, 34.5], [38.2, 34.6], [36.30, 33.51], [...J]]]] },
    jesus: { t: 'La Palestine au temps de Jésus', box: [34.3, 36.5, 30.9, 33.5], regions: [['GALILÉE', 35.3, 32.88], ['SAMARIE', 35.2, 32.25], ['JUDÉE', 35.05, 31.6], ['IDUMÉE', 34.95, 31.15], ['PÉRÉE', 35.68, 31.95], ['DÉCAPOLE', 35.98, 32.45], ['GAULANITIDE', 35.78, 32.98], ['TRACHONITIDE', 36.3, 32.78], ['PHÉNICIE', 35.28, 33.38]],
      pts: [['Nazareth', 35.30, 32.70], ['Cana', 35.30, 32.82], ['Capharnaüm', 35.575, 32.88], ['Bethsaïde', 35.63, 32.91], ['Magdala', 35.52, 32.82], ['Tibériade', 35.53, 32.79], ['Naïn', 35.35, 32.63], ['Mont Thabor', 35.39, 32.69], ['Césarée de Philippe', 35.69, 33.25], ['Tyr', 35.20, 33.27], ['Sidon', 35.37, 33.56], ['Gadara', 35.68, 32.65], ['Gérasa', 35.89, 32.28], ['Sychar', 35.29, 32.21], ['Césarée maritime', 34.89, 32.50], ['Jéricho', 35.44, 31.87], ['Béthanie', 35.26, 31.77], ['Bethléem', 35.20, 31.70], ['Jérusalem', ...J], ['Emmaüs (Nicopolis ?)', 34.99, 31.84], ['Béthanie au-delà du Jourdain', 35.55, 31.84], ['Qumrân', 35.46, 31.74], ['Machéronte', 35.63, 31.56]] },
    paul: { t: 'Les voyages de saint Paul', box: [11, 41, 30.5, 43.5], regions: [['MACÉDOINE', 22.6, 41.0], ['ACHAÏE', 22.5, 38.0], ['ASIE', 28.2, 38.6], ['GALATIE', 32.5, 39.2], ['CILICIE', 34.8, 37.1], ['SYRIE', 36.8, 34.8], ['JUDÉE', 35.0, 31.5], ['ITALIE', 15.5, 41.5], ['CRÈTE', 24.9, 35.2], ['CHYPRE', 33.2, 35.1]],
      pts: [], routes: [
        ['1er voyage (Ac 13-14)', '#4A8FD8', [[36.16, 36.2, 'Antioche'], [35.92, 36.12, 'Séleucie'], [33.92, 35.18, 'Salamine'], [32.42, 34.76, 'Paphos'], [30.85, 36.99, 'Pergé'], [31.19, 38.3, 'Antioche de Pisidie'], [32.49, 37.87, 'Iconium'], [32.35, 37.6, 'Lystres'], [33.39, 37.35, 'Derbé'], [32.35, 37.6], [32.49, 37.87], [31.19, 38.3], [30.7, 36.88, 'Attalia'], [36.16, 36.2]]],
        ['2e voyage (Ac 15,36-18,22)', '#4CAF7A', [[36.16, 36.2], [34.9, 36.92, 'Tarse'], [33.39, 37.35], [32.35, 37.6], [31.0, 38.9], [26.24, 39.75, 'Troas'], [24.4, 40.94, 'Néapolis'], [24.29, 41.01, 'Philippes'], [23.85, 40.79, 'Amphipolis'], [22.95, 40.64, 'Thessalonique'], [22.2, 40.52, 'Bérée'], [23.73, 37.98, 'Athènes'], [22.88, 37.91, 'Corinthe'], [27.34, 37.94, 'Éphèse'], [34.89, 32.5, 'Césarée'], [35.23, 31.78, 'Jérusalem'], [36.16, 36.2]]],
        ['3e voyage (Ac 18,23-21,17)', '#9B6BD3', [[36.16, 36.2], [33.39, 37.35], [32.5, 39.0], [31.19, 38.3], [27.34, 37.94], [26.24, 39.75], [22.95, 40.64], [22.88, 37.91], [22.95, 40.64], [24.29, 41.01], [26.24, 39.75], [26.24, 39.5, 'Assos'], [26.55, 39.1, 'Mytilène'], [27.28, 37.53, 'Milet'], [27.29, 36.89, 'Cos'], [28.22, 36.43, 'Rhodes'], [29.33, 36.26, 'Patara'], [35.2, 33.27, 'Tyr'], [35.08, 32.92, 'Ptolémaïs'], [34.89, 32.5], [35.23, 31.78]]],
        ['Voyage vers Rome (Ac 27-28)', '#d8554a', [[34.89, 32.5], [35.37, 33.56, 'Sidon'], [29.98, 36.25, 'Myre'], [27.68, 36.68, 'Cnide'], [24.8, 34.95, 'Bons-Ports'], [21.0, 35.0], [14.4, 35.9, 'Malte'], [15.29, 37.07, 'Syracuse'], [15.65, 38.1, 'Rhégium'], [14.12, 40.82, 'Pouzzoles'], [12.48, 41.89, 'Rome']]]] },
    eglises: { t: 'Les sept Églises de l\'Apocalypse', box: [25.5, 30.2, 36.6, 39.6], regions: [['ASIE', 28.6, 39.3], ['MER ÉGÉE', 25.9, 38.3]],
      pts: [['Patmos', 26.55, 37.32], ['Éphèse', 27.34, 37.94], ['Smyrne', 27.14, 38.42], ['Pergame', 27.18, 39.13], ['Thyatire', 27.84, 38.92], ['Sardes', 28.04, 38.49], ['Philadelphie', 28.52, 38.35], ['Laodicée', 29.11, 37.84]],
      routes: [['Ordre des lettres (Ap 2-3)', '#C9A55E', [[27.34, 37.94], [27.14, 38.42], [27.18, 39.13], [27.84, 38.92], [28.04, 38.49], [28.52, 38.35], [29.11, 37.84]]]] },
    pentecote: { t: 'Les nations à la Pentecôte (Ac 2,9-11)', box: [10, 58, 22, 45], regions: [['PARTHES', 56.0, 36.4], ['MÈDES', 48.6, 35.2], ['ÉLAMITES', 48.6, 31.8], ['MÉSOPOTAMIE', 42.8, 35.0], ['JUDÉE', 35.0, 31.4], ['CAPPADOCE', 35.2, 38.7], ['PONT', 36.5, 40.8], ['ASIE', 28.3, 38.6], ['PHRYGIE', 30.8, 39.2], ['PAMPHYLIE', 31.2, 37.0], ['ÉGYPTE', 31.0, 27.5], ['LIBYE (Cyrène)', 21.9, 32.0], ['ROME', 12.5, 42.4], ['CRÈTE', 24.9, 35.1], ['ARABIE', 38.5, 28.5]],
      pts: [['Jérusalem', ...J], ['Rome', 12.48, 41.89], ['Alexandrie', 29.92, 31.20], ['Cyrène', 21.86, 32.82]] }
  };
  const PL = { naz: [35.30, 32.70, 'Nazareth'], cana: [35.30, 32.82, 'Cana'], cap: [35.575, 32.88, 'Capharnaüm'], bsd: [35.63, 32.91, 'Bethsaïde'], mag: [35.52, 32.82, 'Magdala / Dalmanoutha'], gen: [35.535, 32.855, 'Gennésareth'],
    nain: [35.35, 32.63, 'Naïn'], tab: [35.39, 32.69, 'Mont Thabor (montagne de la Transfiguration, selon la tradition)'], cph: [35.69, 33.25, 'Césarée de Philippe'], tyr: [35.20, 33.27, 'Tyr'], sid: [35.37, 33.56, 'Sidon'],
    ger: [35.65, 32.83, 'Pays des Géraséniens (rive est)'], dec: [35.80, 32.62, 'Décapole'], syc: [35.29, 32.21, 'Sychar (puits de Jacob)'], jer: [35.44, 31.87, 'Jéricho'], bet: [35.26, 31.77, 'Béthanie'], bph: [35.245, 31.785, 'Bethphagé (mont des Oliviers)'],
    bl: [35.20, 31.70, 'Bethléem'], jrs: [35.23, 31.78, 'Jérusalem'], emm: [34.99, 31.84, 'Emmaüs (Nicopolis ?)'], jdn: [35.55, 31.84, 'Jourdain (Béthanie au-delà du Jourdain)'], des: [35.38, 31.70, 'Désert de Judée'],
    ek: [35.16, 31.77, 'Montagne de Judée (Aïn Karem, selon la tradition)'], eph: [35.30, 31.95, 'Éphraïm'], mtb: [35.555, 32.885, 'Montagne (des Béatitudes, selon la tradition)'], per: [35.62, 32.05, 'Judée et au-delà du Jourdain (Pérée)'],
    egy: [31.6, 30.4, 'Égypte'], sam: [35.25, 32.35, 'Samarie'], lac: [35.58, 32.82, 'Lac de Tibériade'], gal: [35.40, 32.90, 'Galilée'] };
  const S_ = (k, ref, d) => [PL[k][0], PL[k][1], PL[k][2], ref, d];
  const ITIN = {
    itin_mk: { t: 'Les déplacements de Jésus selon saint Marc', box: [34.75, 36.15, 31.45, 33.7], steps: [
      S_('naz', '1,9', 'Jésus vient de Nazareth de Galilée.'), S_('jdn', '1,9', 'Baptême par Jean dans le Jourdain.'), S_('des', '1,12-13', 'Tentation au désert, quarante jours.'), S_('cap', '1,21', 'Enseignement et exorcisme à la synagogue de Capharnaüm.'),
      S_('gal', '1,39', 'Prédication dans toute la Galilée.'), S_('cap', '2,1', 'Retour à Capharnaüm : guérison du paralytique.'), S_('lac', '4,1', 'Paraboles au bord de la mer, depuis une barque.'), S_('ger', '5,1', 'Sur l\'autre rive : le démoniaque gérasénien.'),
      S_('cap', '5,21', 'Retour sur l\'autre rive : la fille de Jaïre.'), S_('naz', '6,1', 'Jésus rejeté dans sa patrie.'), S_('bsd', '6,32-45', 'Multiplication des pains ; vers Bethsaïde.'), S_('gen', '6,53', 'Arrivée à Gennésareth : guérisons.'),
      S_('tyr', '7,24', 'Dans la région de Tyr : la Syro-phénicienne.'), S_('sid', '7,31', 'Par Sidon…'), S_('dec', '7,31', '…vers la mer de Galilée, en pleine Décapole : le sourd-bègue.'), S_('mag', '8,10', 'En barque vers Dalmanoutha.'),
      S_('bsd', '8,22', 'À Bethsaïde : l\'aveugle guéri en deux temps.'), S_('cph', '8,27', 'Confession de Pierre près de Césarée de Philippe.'), S_('tab', '9,2', 'Transfiguration sur une haute montagne.'), S_('cap', '9,33', 'Retour à Capharnaüm : « qui est le plus grand ? »'),
      S_('per', '10,1', 'En Judée et au-delà du Jourdain.'), S_('jer', '10,46', 'À Jéricho : l\'aveugle Bartimée.'), S_('bph', '11,1', 'Près de Bethphagé et de Béthanie.'), S_('jrs', '11,11', 'Entrée à Jérusalem ; Passion, mort et résurrection (Mc 11-16).')] },
    itin_mt: { t: 'Les déplacements de Jésus selon saint Matthieu', box: [31.0, 36.4, 29.9, 33.7], steps: [
      S_('bl', '2,1', 'Naissance à Bethléem ; visite des mages.'), S_('egy', '2,14', 'Fuite en Égypte.'), S_('naz', '2,23', 'Retour et installation à Nazareth.'), S_('jdn', '3,13', 'Baptême au Jourdain.'), S_('des', '4,1', 'Tentation au désert.'),
      S_('cap', '4,13', 'Jésus s\'établit à Capharnaüm.'), S_('mtb', '5,1', 'Sermon sur la montagne.'), S_('cap', '8,5', 'Le centurion de Capharnaüm.'), S_('ger', '8,28', 'Au pays des Gadaréniens : deux démoniaques.'), S_('cap', '9,1', 'Retour « dans sa ville ».'),
      S_('naz', '13,54', 'Dans sa patrie : « n\'est-il pas le fils du charpentier ? »'), S_('bsd', '14,13', 'Lieu désert : multiplication des pains.'), S_('gen', '14,34', 'Arrivée à Gennésareth.'), S_('tyr', '15,21', 'Région de Tyr et de Sidon : la Cananéenne.'),
      S_('mag', '15,39', 'Vers la région de Magadân.'), S_('cph', '16,13', 'Confession de Pierre à Césarée de Philippe.'), S_('tab', '17,1', 'Transfiguration.'), S_('cap', '17,24', 'L\'impôt du Temple à Capharnaüm.'),
      S_('per', '19,1', 'Aux confins de la Judée, au-delà du Jourdain.'), S_('jer', '20,29', 'En sortant de Jéricho : deux aveugles.'), S_('bph', '21,1', 'Bethphagé, au mont des Oliviers.'), S_('jrs', '21,10', 'Entrée à Jérusalem.'), S_('bet', '21,17', 'Nuit à Béthanie ; onction (26,6).'),
      S_('jrs', '26,36', 'Gethsémani, Passion et résurrection à Jérusalem.'), S_('mtb', '28,16', 'En Galilée, sur la montagne : l\'envoi en mission.')] },
    itin_lc: { t: 'Les déplacements de Jésus selon saint Luc', box: [34.75, 36.0, 31.5, 33.05], steps: [
      S_('naz', '1,26', 'Annonciation à Marie, à Nazareth.'), S_('ek', '1,39', 'Visitation dans la montagne de Judée.'), S_('bl', '2,4-7', 'Naissance à Bethléem.'), S_('jrs', '2,22', 'Présentation au Temple.'), S_('naz', '2,39', 'Retour à Nazareth.'),
      S_('jrs', '2,41-50', 'Jésus à douze ans au Temple.'), S_('naz', '2,51', 'Vie cachée à Nazareth.'), S_('jdn', '3,21', 'Baptême.'), S_('des', '4,1', 'Tentation au désert.'), S_('naz', '4,16', 'Discours programme à la synagogue de Nazareth.'),
      S_('cap', '4,31', 'Capharnaüm.'), S_('gen', '5,1', 'Au bord du lac de Gennésareth : pêche miraculeuse.'), S_('nain', '7,11', 'À Naïn : le fils de la veuve.'), S_('ger', '8,26', 'Pays des Géraséniens.'), S_('bsd', '9,10', 'Près de Bethsaïde : multiplication des pains.'),
      S_('tab', '9,28', 'Transfiguration.'), S_('sam', '9,51-56', 'Départ résolu vers Jérusalem ; un village samaritain refuse.'), S_('jer', '19,1', 'À Jéricho : Zachée.'), S_('bph', '19,29', 'Bethphagé et Béthanie.'), S_('jrs', '19,41', 'Jésus pleure sur Jérusalem ; Passion et résurrection.'),
      S_('emm', '24,13', 'Le Ressuscité sur la route d\'Emmaüs.'), S_('jrs', '24,33', 'Retour des deux disciples à Jérusalem.'), S_('bet', '24,50', 'Vers Béthanie : l\'Ascension.')] },
    itin_jn: { t: 'Les déplacements de Jésus selon saint Jean', box: [34.75, 36.0, 31.5, 33.05], steps: [
      S_('jdn', '1,28', 'À Béthanie au-delà du Jourdain : témoignage de Jean.'), S_('cana', '2,1', 'Noces de Cana : premier signe.'), S_('cap', '2,12', 'Séjour à Capharnaüm.'), S_('jrs', '2,13', 'Première Pâque : purification du Temple ; Nicodème.'),
      S_('jdn', '3,22', 'En Judée : Jésus (par ses disciples) baptise.'), S_('syc', '4,5', 'À Sychar : la Samaritaine.'), S_('cana', '4,46', 'De nouveau à Cana : le fils du fonctionnaire royal.'), S_('jrs', '5,1', 'Une fête à Jérusalem : le paralytique de Bethesda.'),
      S_('lac', '6,1', 'De l\'autre côté de la mer : multiplication des pains.'), S_('cap', '6,59', 'Discours sur le pain de vie à Capharnaüm.'), S_('jrs', '7,10', 'Fête des Tentes à Jérusalem.'), S_('jdn', '10,40', 'Au-delà du Jourdain.'),
      S_('bet', '11,17', 'À Béthanie : Lazare.'), S_('eph', '11,54', 'Retraite à Éphraïm, près du désert.'), S_('bet', '12,1', 'Six jours avant la Pâque : onction à Béthanie.'), S_('jrs', '12,12', 'Entrée à Jérusalem ; dernière Cène, Passion, résurrection (Jn 13-20).'),
      S_('lac', '21,1', 'Apparition au bord du lac de Tibériade.')] }
  };
  ITIN.itin_mk.bk = 'mk'; ITIN.itin_mt.bk = 'mt'; ITIN.itin_lc.bk = 'lc'; ITIN.itin_jn.bk = 'jn';
  Object.entries(ITIN).forEach(([k, m]) => { m.regions = [['GALILÉE', 35.3, 32.88], ['SAMARIE', 35.2, 32.25], ['JUDÉE', 35.05, 31.6], ['PÉRÉE', 35.68, 31.95], ['DÉCAPOLE', 35.98, 32.45]]; m.pts = []; MAPS[k] = m; });
  const BOOKMAP = { gn: ['patriarches'], ex: ['exode'], lv: ['exode'], nb: ['exode', 'tribus'], dt: ['exode'], jos: ['tribus'], jg: ['tribus'], rt: ['tribus'], '1sa': ['david'], '2sa': ['david'], '1re': ['david', 'royaumes'], '2re': ['royaumes', 'empires'], '1ch': ['david'], '2ch': ['royaumes', 'empires'], es: ['empires'], ne: ['empires'], tb: ['empires'], jdt: ['empires'], est: ['empires'], is: ['royaumes', 'empires'], jr: ['royaumes', 'empires'], lm: ['empires'], ez: ['empires'], dn: ['empires'], os: ['royaumes'], am: ['royaumes'], mi: ['royaumes'], na: ['empires'], jon: ['empires'], mt: ['itin_mt', 'jesus'], mk: ['itin_mk', 'jesus'], lc: ['itin_lc', 'jesus'], jn: ['itin_jn', 'jesus'], ac: ['pentecote', 'paul'], ro: ['paul'], '1co': ['paul'], '2co': ['paul'], ga: ['paul'], eph: ['paul', 'eglises'], ph: ['paul'], col: ['paul', 'eglises'], '1th': ['paul'], '2th': ['paul'], '1ti': ['paul'], '2ti': ['paul'], ti: ['paul'], phm: ['paul'], re: ['eglises'] };
  const VIEWS = { pal: ['Terre sainte', [34.0, 36.9, 29.5, 33.7]], gal: ['Galilée', [34.95, 36.0, 32.35, 33.35]], jud: ['Judée', [34.6, 35.8, 31.2, 32.1]], pro: ['Proche-Orient', [28.0, 50.0, 26.0, 39.0]], med: ['Méditerranée', [10.5, 40.0, 29.0, 43.5]] };
  const AT_CSS = 'svg.atlas .sea{fill:#1d3b5c}svg.atlas .lake{fill:#2f5d8a;stroke:#4f7fae;stroke-width:.6}svg.atlas .land{fill:#e3d6b4;stroke:#8a7a55;stroke-width:.7}svg.atlas .river{fill:none;stroke:#3f78b5;stroke-width:1.5;stroke-linecap:round}'
    + 'svg.atlas .grat{stroke:#ffffff22;stroke-width:.6;fill:none}svg.atlas .reg{font:italic 600 15px Georgia,serif;fill:#6b5428;letter-spacing:3px;paint-order:stroke;stroke:#efe4c4;stroke-width:3px;text-anchor:middle;opacity:.85}'
    + 'svg.atlas .route{fill:none;stroke-width:3.2;stroke-dasharray:8 5;stroke-linecap:round}svg.atlas .pdot{stroke:#fff;stroke-width:1.2}svg.atlas .plab{font:600 13px "Segoe UI",Arial,sans-serif;fill:#1b1b1b;paint-order:stroke;stroke:#f6eedb;stroke-width:3.4px}'
    + 'svg.atlas .plab.big{font-size:15px;font-weight:700}svg.atlas .ttl{font:bold 18px Georgia,serif;fill:#1b1b1b}svg.atlas .cred{font:11px Arial,sans-serif;fill:#333}svg.atlas .scl{stroke:#1b1b1b;stroke-width:2}svg.atlas .lg{font:12px Arial,sans-serif;fill:#1b1b1b}svg.atlas.sm .plab{font-size:11px}svg.atlas.sm .plab.big{font-size:12px}svg.atlas.sm .reg{font-size:11px;letter-spacing:2px}svg.atlas.sm .ttl{font-size:14px}svg.atlas.sm .cred{font-size:8px}';
  const TCOL = { s: '#b0302a', m: '#7a5a2a', r: '#2f6db0', w: '#2f6db0', l: '#2f6db0', v: '#5e7d3a', i: '#7a4fa0', g: '#555', c: '#a0522d', x: '#666' };
  function fitBox(b, ar) { let [a0, a1, c0, c1] = b; const k = Math.cos((c0 + c1) / 2 * Math.PI / 180); const w = (a1 - a0) * k, h = c1 - c0; if (w / h > ar) { const nh = w / ar; c0 -= (nh - h) / 2; c1 += (nh - h) / 2; } else { const nw = h * ar / k; const ow = a1 - a0; a0 -= (nw - ow) / 2; a1 += (nw - ow) / 2; } return [a0, a1, c0, c1]; }
  function renderAtlas(A, st) {
    const Wd = Math.round(st.W || 1000), Ht = Math.round(Wd / st.ar);
    const [lo0, lo1, la0, la1] = st.box;
    const k = Math.cos((la0 + la1) / 2 * Math.PI / 180), sx = Wd / ((lo1 - lo0) * k);
    const X = lon => (lon - lo0) * k * sx, Y = lat => (la1 - lat) * sx;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + Ht); svg.setAttribute('class', 'atlas'); svg.setAttribute('xmlns', ns);
    const add = (tag, at, parent) => { const e = document.createElementNS(ns, tag); for (const a in at) e.setAttribute(a, at[a]); (parent || svg).append(e); return e; };
    add('style', {}).textContent = AT_CSS;
    add('rect', { x: 0, y: 0, width: Wd, height: Ht, class: 'sea' });
    const db = A.base.det.box, det = (lo1 - lo0) < 8 && lo0 >= db[0] && lo1 <= db[1] && la0 >= db[2] && la1 <= db[3];
    const L = det ? A.base.det : A.base.wide;
    const vis = r => r.some(([a, c]) => a >= lo0 - 1 && a <= lo1 + 1 && c >= la0 - 1 && c <= la1 + 1);
    const path = (r, close) => 'M' + r.map(([a, c]) => X(a).toFixed(1) + ',' + Y(c).toFixed(1)).join('L') + (close ? 'Z' : '');
    L.land.filter(vis).forEach(r => add('path', { d: path(r, true), class: 'land' }));
    L.lakes.filter(vis).forEach(r => add('path', { d: path(r, true), class: 'lake' }));
    L.rivers.filter(vis).forEach(r => add('path', { d: path(r, false), class: 'river' }));
    // graticule
    const step = (lo1 - lo0) > 15 ? 5 : (lo1 - lo0) > 4 ? 1 : 0.5;
    for (let g = Math.ceil(lo0 / step) * step; g < lo1; g += step) add('path', { d: 'M' + X(g) + ',0V' + Ht, class: 'grat' });
    for (let g = Math.ceil(la0 / step) * step; g < la1; g += step) add('path', { d: 'M0,' + Y(g) + 'H' + Wd, class: 'grat' });
    const M = st.map ? MAPS[st.map] : null;
    const boxes = [];
    const free = (x, y, w, h) => { if (x < 2 || y - h < 2 || x + w > Wd - 2 || y > Ht - 2) return false; for (const b of boxes) if (x < b[0] + b[2] && x + w > b[0] && y - h < b[1] && y > b[1] - b[3]) return false; return true; };
    const label = (txt, x, y, cls, force) => {
      const w = txt.length * (cls === 'big' ? 9.4 : 7.9) * fk + 4, h = (cls === 'big' ? 16 : 14) * fk;
      for (const [dx, dy] of [[8, 5], [8, -4], [8, 14], [-w - 8, 5], [-w - 8, -4], [-w - 8, 14], [-w / 2, -9], [-w / 2, 22], [10, -14], [-w - 10, -14], [10, 24], [-w - 10, 24]]) {
        if (free(x + dx, y + dy, w, h) || force) { boxes.push([x + dx, y + dy, w, h]); const t = add('text', { x: (x + dx).toFixed(1), y: (y + dy).toFixed(1), class: 'plab' + (cls ? ' ' + cls : '') }); t.textContent = txt; return true; }
      }
      return false;
    };
    const fk = Wd < 600 ? 0.8 : 1; if (fk < 1) svg.setAttribute('class', 'atlas sm');
    const ttl0 = st.title || (M ? M.t : '');
    boxes.push([0, 46, ttl0.length * 9.6 + 34, 46], [Wd - 52, Ht, 52, Ht], [0, Ht, 410, 26], [Wd - 300, Ht, 300, 50]);
    const dotBox = (a, c) => { if (a >= lo0 && a <= lo1 && c >= la0 && c <= la1) boxes.push([X(a) - 5, Y(c) + 5, 10, 10]); };
    if (M) { M.pts.forEach(p => dotBox(p[1], p[2])); (M.routes || []).forEach(r => r[2].forEach(p => p[2] && dotBox(p[0], p[1]))); }
    (st.pts || []).forEach(p => dotBox(p[1], p[2]));
    if (M) M.regions.forEach(([n, a, c]) => { if (a >= lo0 && a <= lo1 && c >= la0 && c <= la1) { const t = add('text', { x: X(a), y: Y(c), class: 'reg' }); t.textContent = n; boxes.push([X(a) - n.length * 6.2, Y(c) + 4, n.length * 12.4, 18]); } });
    (M && M.routes || []).forEach(([n, col, pts]) => {
      add('path', { d: path(pts.map(p => [p[0], p[1]]), false), class: 'route', stroke: col });
      pts.forEach(p => { if (p[2]) { add('circle', { cx: X(p[0]), cy: Y(p[1]), r: 4.5, fill: col, class: 'pdot' }); label(p[2], X(p[0]), Y(p[1]), 'big'); } });
    });
    if (M && M.steps) {
      const n = st.step == null ? M.steps.length - 1 : st.step, done = M.steps.slice(0, n + 1);
      if (done.length > 1) add('path', { d: path(done.map(p => [p[0], p[1]]), false), class: 'route', stroke: '#d8554a' });
      const seen = new Set();
      done.slice().reverse().forEach((p, ri) => { const i = done.length - 1 - ri; const nm = p[2].split(' (')[0]; if (seen.has(nm)) return; seen.add(nm);
        add('circle', { cx: X(p[0]), cy: Y(p[1]), r: i === n ? 8 : 5, fill: i === n ? '#ffcc33' : '#b0302a', class: 'pdot' }); label(nm, X(p[0]), Y(p[1]), i === n ? 'big' : '', i === n); });
      const cur = done[done.length - 1]; if (cur) add('circle', { cx: X(cur[0]), cy: Y(cur[1]), r: 14, fill: 'none', stroke: '#ffcc33', 'stroke-width': 3 });
    }
    if (M) M.pts.slice().sort((p, q) => (q[0].startsWith('Jérusalem') ? 1 : 0) - (p[0].startsWith('Jérusalem') ? 1 : 0)).forEach(([n, a, c]) => { if (a < lo0 || a > lo1 || c < la0 || c > la1) return; add('circle', { cx: X(a), cy: Y(c), r: 5.5, fill: '#b0302a', class: 'pdot' }); label(n, X(a), Y(c), 'big', n.startsWith('Jérusalem')); });
    const hits = [];
    const sel = (st.pts || []).filter(p => p[1] >= lo0 && p[1] <= lo1 && p[2] >= la0 && p[2] <= la1).sort((a, c) => c[3] - a[3]);
    sel.forEach((p, i) => {
      const x = X(p[1]), y = Y(p[2]), col = TCOL[p[4]] || '#b0302a';
      if (p[4] === 'm') add('path', { d: `M${x},${y - 6}L${x + 5.5},${y + 4}L${x - 5.5},${y + 4}Z`, fill: col, class: 'pdot' });
      else add('circle', { cx: x, cy: y, r: i < 30 ? 5 : 3.6, fill: col, class: 'pdot', 'fill-opacity': p[5] === 'l' ? 0.55 : 1 });
      hits.push([x, y, p]);
      label(p[0] + (p[5] === 'l' ? ' ?' : ''), x, y, i < 12 ? 'big' : '', i === 0);
    });
    // titre, échelle, nord, crédit
    const ttl = st.title || (M ? M.t : '');
    if (ttl) { add('rect', { x: 10, y: 10, width: ttl.length * 9.6 + 20, height: 30, rx: 6, fill: '#f6eedbdd' }); add('text', { x: 20, y: 31, class: 'ttl' }).textContent = ttl; }
    const kmPerPx = 111.32 * (lo1 - lo0) * k / Wd;
    const nice = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find(v => v / kmPerPx > 90) || 1000, len = nice / kmPerPx;
    add('rect', { x: Wd - len - 34, y: Ht - 44, width: len + 24, height: 32, rx: 5, fill: '#f6eedbdd' });
    add('path', { d: `M${Wd - len - 22},${Ht - 22}h${len}`, class: 'scl' }); add('path', { d: `M${Wd - len - 22},${Ht - 27}v10M${Wd - 22},${Ht - 27}v10`, class: 'scl' });
    add('text', { x: Wd - len / 2 - 22, y: Ht - 29, class: 'lg', 'text-anchor': 'middle' }).textContent = nice + ' km';
    add('path', { d: `M${Wd - 30},20l8,22h-16z`, fill: '#1b1b1b' }); add('text', { x: Wd - 30, y: 56, class: 'lg', 'text-anchor': 'middle' }).textContent = 'N';
    add('rect', { x: 4, y: Ht - 22, width: 392, height: 18, rx: 4, fill: '#f6eedbcc' });
    add('text', { x: 10, y: Ht - 9, class: 'cred' }).textContent = 'Bible Comparée — lieux : OpenBible.info (CC BY 4.0) ; fond : Natural Earth';
    return { svg, hits };
  }
  async function pageAtlas(bid, ch) {
    const b = book(bid);
    const isMap = bid && MAPS[bid];
    setTop('Atlas biblique', isMap ? MAPS[bid].t : b ? b.name + (ch ? ' ' + ch : '') : 'Cartes et lieux de la Bible', true);
    const v = view(); v.append(el('div', { class: 'muted', text: 'Chargement de la carte…' }));
    const A = await loadAtlas(); v.innerHTML = '';
    let pts = [];
    if (b) { const ix = A.idx[bid] || {}; const ids = ch ? (ix[ch] || []) : [...new Set(Object.values(ix).flat())]; pts = ids.map(i => A.places[i]); if (!ch) pts = pts.filter(p => p[6].filter(r => r.startsWith(bid + '.')).length >= 1); }
    if (!b && !isMap) pts = A.places.filter(p => p[3] >= 25 && p[5] !== 'l');
    const st = { ar: innerWidth < 600 ? 0.8 : 1.45, map: isMap ? bid : null, pts, title: b ? b.name + (ch ? ' ' + ch : '') : isMap ? '' : 'Principaux lieux bibliques' };
    const fitsIn = bx => pts.filter(p => p[1] >= bx[0] && p[1] <= bx[1] && p[2] >= bx[2] && p[2] <= bx[3]).length >= pts.length * 0.85;
    let base0 = isMap ? MAPS[bid].box : pts.length ? (fitsIn(VIEWS.gal[1]) && pts.length < 25 && bid !== 'jos' ? VIEWS.gal[1] : fitsIn(VIEWS.pal[1]) ? VIEWS.pal[1] : fitsIn(VIEWS.pro[1]) ? VIEWS.pro[1] : VIEWS.med[1]) : VIEWS.pal[1];
    if (pts.length && !isMap) { const lons = pts.map(p => p[1]), lats = pts.map(p => p[2]); const pad = 0.25; const bb = [Math.min(...lons) - pad, Math.max(...lons) + pad, Math.min(...lats) - pad, Math.max(...lats) + pad]; if ((bb[1] - bb[0]) < (base0[1] - base0[0]) && pts.length > 1) base0 = bb; }
    st.box = fitBox(base0, st.ar);
    // contrôles
    const msel = el('select', { class: 'field', style: 'width:auto' }, el('option', { value: '', text: 'Cartes historiques…' }), Object.entries(MAPS).map(([k2, m]) => el('option', { value: k2, selected: k2 === st.map, text: m.t })));
    msel.addEventListener('change', () => { if (msel.value) go('#/atlas/' + msel.value); });
    const bsel = el('select', { class: 'field', style: 'width:auto' }, el('option', { value: '', text: 'Lieux d\'un livre…' }), BOOKS.map(x => el('option', { value: x.id, selected: b && x.id === b.id, text: x.name })));
    const csel = el('select', { class: 'field', style: 'width:auto' }, el('option', { value: '', text: 'Tout le livre' }));
    if (b) Object.keys(A.idx[bid] || {}).map(Number).sort((a, c) => a - c).forEach(c => csel.append(el('option', { value: c, selected: String(c) === String(ch), text: 'Chapitre ' + c + ' (' + A.idx[bid][c].length + ')' })));
    bsel.addEventListener('change', () => bsel.value && go('#/atlas/' + bsel.value));
    csel.addEventListener('change', () => go('#/atlas/' + bid + (csel.value ? '/' + csel.value : '')));
    const mapBox = el('div', { class: 'atlas-wrap' });
    const info = el('div');
    const draw = () => { mapBox.querySelector('svg') && mapBox.querySelector('svg').remove(); st.W = Math.max(340, Math.min(1100, mapBox.clientWidth || v.clientWidth || 1000)); const R = renderAtlas(A, st); R.svg.style.touchAction = 'none'; mapBox.prepend(R.svg); hits = R.hits; };
    let hits = [];
    const zoom = (f, cx = 0.5, cy = 0.5) => { const [a0, a1, c0, c1] = st.box; const w = a1 - a0, h = c1 - c0; if (f < 1 && w < 0.12) return; if (f > 1 && w > 60) return; const ca = a0 + w * cx, cc = c1 - h * cy; st.box = [ca - (ca - a0) * f, ca + (a1 - ca) * f, cc - (cc - c0) * f, cc + (c1 - cc) * f]; draw(); };
    const ctr = el('div', { class: 'atlas-ctr' }, el('button', { class: 'btn sm', title: 'Zoom avant', onclick: () => zoom(0.6) }, '+'), el('button', { class: 'btn sm', title: 'Zoom arrière', onclick: () => zoom(1 / 0.6) }, '−'),
      el('button', { class: 'btn sm', title: 'Recentrer', onclick: () => { st.box = fitBox(base0, st.ar); draw(); } }, '⟲'), el('button', { class: 'btn sm', title: 'Plein écran', onclick: () => { mapBox.classList.toggle('full'); draw(); } }, '⛶'));
    mapBox.append(ctr);
    const vrow = el('div', { class: 'seg', style: 'margin-top:8px' }, Object.entries(VIEWS).map(([k2, x]) => el('button', { class: 'btn sm', onclick: () => { st.box = fitBox(x[1], st.ar); draw(); } }, x[0])));
    const sugg = b && BOOKMAP[bid] ? el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-top:8px' }, el('span', { class: 'muted', text: 'Carte historique liée : ' }), BOOKMAP[bid].map(k2 => el('button', { class: 'btn sm', onclick: () => go('#/atlas/' + k2) }, MAPS[k2].t))) : null;
    v.append(el('div', { class: 'card' }, el('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px' }, msel, bsel, b ? csel : null), vrow, sugg,
      el('div', { class: 'muted', style: 'margin-top:6px', text: 'Molette ou pincement pour zoomer, glisser pour se déplacer ; touchez un point pour voir le lieu et ses versets.' })), mapBox, info);
    draw();
    // interactions : glisser, molette, pincement, toucher
    const ptrs = new Map(); let start = null, moved = false;
    const rel = e => { const r = mapBox.querySelector('svg').getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r]; };
    mapBox.addEventListener('pointerdown', e => { if (e.target.closest('.atlas-ctr')) return; mapBox.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); start = { box: st.box.slice(), pts: new Map(ptrs) }; moved = false; });
    mapBox.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId) || !start) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      const svgEl = mapBox.querySelector('svg'), r = svgEl.getBoundingClientRect();
      const [a0, a1, c0, c1] = start.box;
      if (ptrs.size === 1) {
        const [p0] = [...start.pts.values()], [p1] = [...ptrs.values()]; const dx = (p1[0] - p0[0]) / r.width, dy = (p1[1] - p0[1]) / r.height;
        if (Math.abs(p1[0] - p0[0]) + Math.abs(p1[1] - p0[1]) > 4) moved = true;
        svgEl.style.transform = `translate(${p1[0] - p0[0]}px,${p1[1] - p0[1]}px)`; st._pan = [dx, dy];
      } else if (ptrs.size === 2 && start.pts.size === 2) {
        const q0 = [...start.pts.values()], q1 = [...ptrs.values()]; const d0 = Math.hypot(q0[0][0] - q0[1][0], q0[0][1] - q0[1][1]), d1 = Math.hypot(q1[0][0] - q1[1][0], q1[0][1] - q1[1][1]);
        moved = true; st._pinch = d0 / Math.max(d1, 1); st._pc = [((q0[0][0] + q0[1][0]) / 2 - r.left) / r.width, ((q0[0][1] + q0[1][1]) / 2 - r.top) / r.height];
        svgEl.style.transformOrigin = (st._pc[0] * 100) + '% ' + (st._pc[1] * 100) + '%'; svgEl.style.transform = `scale(${d1 / d0})`;
      }
    });
    const end = e => {
      if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
      const svgEl = mapBox.querySelector('svg');
      if (ptrs.size === 0 && start) {
        const [a0, a1, c0, c1] = start.box;
        if (st._pinch) { st.box = start.box; const f = st._pinch, pc = st._pc; st._pinch = null; svgEl.style.transform = ''; zoom(f, pc[0], pc[1]); }
        else if (st._pan && moved) { const [dx, dy] = st._pan; st.box = [a0 - dx * (a1 - a0), a1 - dx * (a1 - a0), c0 + dy * (c1 - c0), c1 + dy * (c1 - c0)]; st._pan = null; draw(); }
        else if (!moved) { svgEl.style.transform = ''; const [fx, fy] = rel(e); const x = fx * st.W, y = fy * st.W / st.ar; let best = null, bd = 18; hits.forEach(h => { const d = Math.hypot(h[0] - x, h[1] - y); if (d < bd) { bd = d; best = h[2]; } }); if (best) showPlace(best); }
        start = null;
      }
    };
    mapBox.addEventListener('pointerup', end); mapBox.addEventListener('pointercancel', end);
    mapBox.addEventListener('wheel', e => { e.preventDefault(); const [fx, fy] = rel(e); zoom(e.deltaY > 0 ? 1.25 : 0.8, fx, fy); }, { passive: false });
    function showPlace(p) {
      info.innerHTML = '';
      const refs = p[6].slice(); const inBook = b ? refs.filter(r => r.startsWith(bid + '.')) : [];
      const list = (inBook.length ? inBook : refs).slice(0, 40);
      const vid = stat(store('readver'), 'gn') ? store('readver') : 'jerusalem';
      info.append(el('div', { class: 'card gold' }, el('div', { class: 'tt', text: p[0] }),
        el('div', { class: 'muted', text: (PTYPE2[p[4]] || 'lieu') + ' · ' + p[3] + ' mention(s) dans la Bible' + (p[7] ? ' · site identifié : ' + p[7] : '') }),
        el('div', { class: 'p', style: 'margin-top:6px;font-size:14px', text: p[5] === 'h' ? 'Identification bien établie.' : p[5] === 'm' ? 'Identification probable.' : 'Identification incertaine.' }),
        p[8] && p[8].length ? el('div', { class: 'muted', text: 'Autres sites proposés : ' + p[8].map(a => a[0]).join(' ; ') }) : null,
        el('div', { class: 'label', text: inBook.length ? 'VERSETS DANS ' + b.name.toUpperCase() : 'VERSETS (' + Math.min(40, refs.length) + ' premiers)' }),
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, list.map(r => { const [bb, c, vv] = r.split('.'); return book(bb) ? el('button', { class: 'btn sm', onclick: () => go('#/read/' + bb + '/' + (stat(vid, bb) ? vid : 'jerusalem') + '/' + c + '/' + vv) }, book(bb).abbr + ' ' + c + ',' + vv) : null; })),
        el('div', { class: 'row', style: 'margin-top:8px' }, el('button', { class: 'btn sm', onclick: () => openUrl('https://www.openstreetmap.org/?mlat=' + p[2] + '&mlon=' + p[1] + '#map=12/' + p[2] + '/' + p[1]) }, 'Voir le site actuel (OpenStreetMap)'))));
      info.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    // téléchargement
    const dl = async fmt => {
      const W0 = st.W; st.W = 1600; const svgEl = renderAtlas(A, st).svg; st.W = W0; svgEl.setAttribute('width', 1600); svgEl.setAttribute('height', Math.round(1600 / st.ar)); const xml = new XMLSerializer().serializeToString(svgEl);
      const name = 'Carte - ' + (st.title || (st.map ? MAPS[st.map].t : 'Atlas')).replace(/[\\/:*?"<>|]/g, '');
      if (fmt === 'svg') return saveBytes(name + '.svg', new TextEncoder().encode(xml), 'image/svg+xml');
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
      const c = document.createElement('canvas'); c.width = 2400; c.height = Math.round(2400 / st.ar); const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/png')); const u8 = new Uint8Array(await blob.arrayBuffer());
      saveBytes(name + '.png', u8, 'image/png');
    };
    v.append(el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-top:8px' }, el('button', { class: 'btn primary', onclick: () => dl('png').catch(() => toast('Échec de l\'export de l\'image.')) }, '⬇ Télécharger l\'image (PNG)'), el('button', { class: 'btn', onclick: () => dl('svg') }, '⬇ Format vectoriel (SVG)')));
    if (isMap && MAPS[bid].steps) {
      const M = MAPS[bid], N = M.steps.length; st.step = st.step == null ? 0 : st.step;
      const cap = el('div', { class: 'p', style: 'margin:6px 0' }), rng = el('input', { type: 'range', class: 'range', min: 0, max: N - 1, value: st.step, style: 'width:100%' });
      let timer = null;
      const show = () => { const p = M.steps[st.step]; rng.value = st.step; cap.innerHTML = ''; cap.append(el('b', { text: 'Étape ' + (st.step + 1) + ' / ' + N + ' — ' + p[2] }), el('br'), p[4] + ' ', el('a', { href: '#', style: 'color:var(--gold);font-weight:600', onclick: e => { e.preventDefault(); const [c, vv] = p[3].split(/[,-]/); go('#/read/' + M.bk + '/' + (stat(store('readver'), M.bk) ? store('readver') : 'jerusalem') + '/' + parseInt(c, 10) + '/' + parseInt(vv, 10)); } }, '(' + book(M.bk).abbr + ' ' + p[3] + ')')); draw(); };
      const stop = () => { if (timer) clearInterval(timer); timer = null; playB.textContent = '▶ Lecture'; };
      const playB = el('button', { class: 'btn primary', onclick: () => { if (timer) return stop(); if (st.step >= N - 1) st.step = 0; playB.textContent = '⏸ Pause'; show(); timer = setInterval(() => { if (st.step >= N - 1 || !document.body.contains(rng)) return stop(); st.step++; show(); }, 1800); } }, '▶ Lecture');
      rng.addEventListener('input', () => { stop(); st.step = +rng.value; show(); });
      v.insertBefore(el('div', { class: 'card gold' }, el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;align-items:center' }, el('button', { class: 'btn sm', onclick: () => { stop(); st.step = 0; show(); } }, '⏮'), el('button', { class: 'btn sm', onclick: () => { stop(); st.step = Math.max(0, st.step - 1); show(); } }, '◀'), playB,
        el('button', { class: 'btn sm', onclick: () => { stop(); st.step = Math.min(N - 1, st.step + 1); show(); } }, '▶'), el('button', { class: 'btn sm', onclick: () => { stop(); st.step = N - 1; show(); } }, '⏭ Tout')), rng, cap,
        el('div', { class: 'muted', style: 'font-size:12px', text: 'Parcours schématique dans l\'ordre du récit de l\'évangile : les évangélistes ne donnent pas toujours les étapes intermédiaires, et certains lieux (montagne de la Transfiguration, Béatitudes) relèvent de la tradition.' })), mapBox);
      show();
    }
    if (!b && !isMap) v.append(el('div', { class: 'card' }, el('div', { class: 'tt', text: 'Cartes historiques' }), el('div', { class: 'tool-grid', style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin-top:8px' }, Object.entries(MAPS).map(([k2, m]) => el('button', { class: 'btn', style: 'text-align:left', onclick: () => go('#/atlas/' + k2) }, '🗺 ' + m.t)))));
    if (isMap && MAPS[bid].routes) v.append(el('div', { class: 'card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'LÉGENDE' }), MAPS[bid].routes.map(([n, col]) => el('div', { class: 'prow' }, el('span', { style: 'display:inline-block;width:26px;height:4px;background:' + col + ';vertical-align:middle;margin-right:8px' }), n)), MAPS[bid].note ? el('div', { class: 'muted', style: 'margin-top:6px', text: MAPS[bid].note }) : null));
    if (b) {
      const list = pts.slice().sort((a, c) => a[0].localeCompare(c[0], 'fr'));
      v.append(el('div', { class: 'card' }, el('div', { class: 'tt', text: list.length + ' lieu(x) ' + (ch ? 'dans ' + b.abbr + ' ' + ch : 'dans ' + b.name) }),
        el('div', { class: 'muted', style: 'margin:4px 0 6px', text: 'Point plein : identification établie ou probable ; point pâle et « ? » : identification incertaine. Triangle : montagne ; bleu : cours d\'eau ou source.' }),
        list.length ? el('div', { class: 'perso' }, list.map(p => el('div', { class: 'prow', style: 'cursor:pointer', onclick: () => { st.box = fitBox([p[1] - 0.35, p[1] + 0.35, p[2] - 0.3, p[2] + 0.3], st.ar); draw(); showPlace(p); mapBox.scrollIntoView({ behavior: 'smooth' }); } },
          el('b', { text: p[0] + (p[5] === 'l' ? ' ?' : '') }), el('span', { class: 'muted', text: ' — ' + (PTYPE2[p[4]] || 'lieu') + (p[7] ? ' · ' + p[7] : '') })))) : el('div', { class: 'p', text: 'Aucun lieu géolocalisé pour ce passage.' })));
    }
    v.append(el('div', { class: 'muted', style: 'margin-top:8px', text: 'Lieux : OpenBible.info, Bible Geocoding Data (CC BY 4.0), avec l\'identification la mieux notée et les autres sites proposés ; noms en français. Fond : Natural Earth (domaine public). Cartes historiques et itinéraires : reconstructions schématiques d\'après les atlas bibliques usuels ; frontières et tracés approximatifs.' }));
  }
  const PTYPE2 = { s: 'ville ou village', m: 'montagne ou colline', r: 'cours d\'eau', w: 'source, puits ou bassin', l: 'mer ou lac', v: 'vallée', i: 'île', g: 'région ou peuple', c: 'campement', x: 'lieu' };

  // ================================================================ CHRONOLOGIE
  const CHRONO = [
    ['Les origines', [['—', 'Création, Adam et Ève, Caïn et Abel, déluge, Babel', 'gn', 1, 'Récits des origines (Gn 1-11), sans datation historique']]],
    ['Les patriarches (vers 1850-1600 av. J.-C., dates traditionnelles)', [['~1850', 'Appel d\'Abraham, départ de Harrân', 'gn', 12], ['~1750', 'Jacob et ses douze fils', 'gn', 28], ['~1700', 'Joseph en Égypte', 'gn', 37]]],
    ['L\'Exode et le désert (XIIIe s.)', [['~1250', 'Moïse ; sortie d\'Égypte sous Ramsès II (?)', 'ex', 12], ['~1250', 'Alliance du Sinaï et Décalogue', 'ex', 20], ['~1210', 'Stèle de Mérenptah : première mention d\'« Israël »', null, 0]]],
    ['Installation et Juges (XIIe-XIe s.)', [['~1200', 'Installation en Canaan, Josué', 'jos', 1], ['~1150-1050', 'Les Juges : Débora, Gédéon, Samson', 'jg', 4], ['~1050', 'Samuel ; menace philistine', '1sa', 3]]],
    ['La monarchie unie', [['~1030-1010', 'Saül, premier roi', '1sa', 10], ['~1010-970', 'David ; Jérusalem capitale', '2sa', 5], ['~970-931', 'Salomon ; construction du Temple', '1re', 6]]],
    ['Deux royaumes : Israël (Nord) et Juda (Sud)', [['931', 'Schisme : Jéroboam (Nord) et Roboam (Sud)', '1re', 12], ['~870-850', 'Achab et Jézabel ; le prophète Élie', '1re', 17], ['~850-800', 'Élisée', '2re', 2], ['~760', 'Amos et Osée prophétisent au Nord', 'am', 1], ['~740-700', 'Isaïe et Michée à Jérusalem', 'is', 6], ['722', 'Chute de Samarie : fin du royaume du Nord (Assyrie)', '2re', 17], ['701', 'Siège de Jérusalem par Sennachérib', '2re', 18], ['622', 'Réforme de Josias ; découverte du « livre de la Loi »', '2re', 22], ['~627-587', 'Jérémie', 'jr', 1]]],
    ['L\'exil à Babylone', [['597', 'Première déportation ; Ézéchiel parmi les exilés', '2re', 24], ['587', 'Prise de Jérusalem, destruction du Temple', '2re', 25], ['~550', 'Le Deutéro-Isaïe annonce la consolation', 'is', 40]]],
    ['L\'époque perse', [['538', 'Édit de Cyrus : retour des exilés', 'es', 1], ['520-515', 'Aggée, Zacharie ; reconstruction du Temple', 'ag', 1], ['445', 'Néhémie rebâtit les murailles', 'ne', 2], ['~400', 'Esdras et la Loi ; rédaction finale du Pentateuque', 'ne', 8]]],
    ['L\'époque hellénistique et les Maccabées', [['333', 'Conquête d\'Alexandre le Grand', '1m', 1], ['~250', 'Traduction grecque de la Torah à Alexandrie (Septante)', null, 0], ['~180', 'Ben Sira (Siracide)', 'si', 1], ['167', 'Persécution d\'Antiochus IV ; révolte des Maccabées', '1m', 1], ['164', 'Purification du Temple (Hanoukka) ; livre de Daniel', '1m', 4], ['~30', 'Livre de la Sagesse', 'wis', 1]]],
    ['Domination romaine et vie de Jésus', [['63', 'Pompée prend Jérusalem', null, 0], ['37-4', 'Hérode le Grand', 'mt', 2], ['~6-4 av. J.-C.', 'Naissance de Jésus', 'lc', 2], ['~28', 'Prédication de Jean-Baptiste ; baptême de Jésus', 'lc', 3], ['~28-30', 'Ministère public de Jésus', 'mk', 1], ['~30', 'Passion, mort et résurrection de Jésus', 'jn', 19]]],
    ['L\'Église des apôtres', [['~30', 'Pentecôte', 'ac', 2], ['~34', 'Conversion de Paul', 'ac', 9], ['~46-48', '1er voyage missionnaire', 'ac', 13], ['~49', 'Assemblée de Jérusalem', 'ac', 15], ['~50-52', '2e voyage ; 1 Thessaloniciens (plus ancien écrit du NT)', 'ac', 16], ['~53-57', '3e voyage ; Galates, Corinthiens, Romains', 'ac', 19], ['~60-62', 'Paul captif à Rome', 'ac', 28], ['64', 'Persécution de Néron ; martyre de Pierre et Paul (64-67)', null, 0], ['~65-70', 'Évangile selon Marc', 'mk', 1], ['70', 'Destruction du Temple par Titus', 'lc', 21], ['~80-90', 'Matthieu, Luc et Actes', 'mt', 1], ['~90-100', 'Évangile de Jean ; Apocalypse', 'jn', 1]]]];
  function pageChrono(bid) {
    setTop('Chronologie biblique', 'Les grandes étapes de l\'histoire du salut', true);
    const v = view();
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'Frise des grandes périodes, de l\'époque des patriarches à la fin du Ier siècle. Les dates anciennes sont approximatives et discutées ; touchez un événement pour ouvrir le passage biblique correspondant.' })));
    CHRONO.forEach(([per, evs]) => {
      v.append(el('div', { class: 'section-h', text: per.toUpperCase() }));
      v.append(el('div', { class: 'chrono' }, evs.map(([d, t, b, c, note]) => {
        const hi = bid && b === bid;
        return el('div', { class: 'cev' + (hi ? ' hi' : ''), onclick: () => b && go('#/read/' + b + '/' + (stat(store('readver'), b) ? store('readver') : 'jerusalem') + '/' + c) },
          el('div', { class: 'cdate', text: d }), el('div', null, el('div', { class: 'serif', style: 'font-size:15px', text: t }), b ? el('div', { class: 'muted', text: book(b).abbr + ' ' + c }) : (note ? el('div', { class: 'muted', text: note }) : null)));
      })));
    });
    if (bid) setTimeout(() => { const h = v.querySelector('.cev.hi'); if (h) h.scrollIntoView({ block: 'center' }); }, 60);
  }

  // ================================================================ QUIZ
  async function pageQuiz() {
    setTop('Quiz et révision', 'Glossaire, méthodes, livres et personnages', true);
    const v = view();
    const [L, I] = await Promise.all([ensureLabo(), loadBookInfo()]);
    const modes = {
      gloss: ['Glossaire de l\'exégèse', () => { const g = L.glossaire; const a = pick(g); return { q: a.definition, ok: a.terme, opts: shuffle([a.terme, ...sample(g.filter(x => x !== a), 3).map(x => x.terme)]), ex: a.exemple }; }],
      meth: ['Méthodes d\'interprétation', () => { const m = L.methodes.flatMap(f => f.items || []); const a = pick(m); const desc = a.presentation || a.definition || ''; return { q: desc.slice(0, 280) + (desc.length > 280 ? '…' : ''), ok: a.nom, opts: shuffle([a.nom, ...sample(m.filter(x => x !== a), 3).map(x => x.nom)]) }; }],
      livre: ['Livres de la Bible (contexte)', () => { const ks = Object.keys(I); const k = pick(ks); return { q: I[k].histoire, ok: book(k).name, opts: shuffle([book(k).name, ...sample(ks.filter(x => x !== k), 3).map(x => book(x).name)]) }; }],
      perso: ['Personnages : dans quel livre ?', () => { const ks = Object.keys(I).filter(k => I[k].personnages.length); const k = pick(ks); const p = pick(I[k].personnages); return { q: p[0] + (p[1] ? ' — ' + p[1] : ''), ok: book(k).name, opts: shuffle([book(k).name, ...sample(ks.filter(x => x !== k && !I[x].personnages.some(y => y[0] === p[0])), 3).map(x => book(x).name)]) }; }]
    };
    let mode = 'gloss', score = 0, total = 0;
    const qbox = el('div');
    v.append(el('div', { class: 'card' }, el('div', { class: 'seg' }, Object.entries(modes).map(([k, m]) => el('button', { class: 'btn sm' + (k === mode ? ' primary' : ''), onclick: e => { mode = k; score = total = 0; [...e.target.parentNode.children].forEach(z => z.classList.remove('primary')); e.target.classList.add('primary'); next(); } }, m[0])))), qbox);
    function next() {
      qbox.innerHTML = '';
      const Q = modes[mode][1]();
      if (!Q.ok) return next();
      const res = el('div');
      qbox.append(el('div', { class: 'card gold' }, el('div', { class: 'muted', text: 'Score : ' + score + ' / ' + total }),
        el('div', { class: 'p', style: 'font-size:16px;margin:8px 0', text: Q.q }),
        el('div', { class: 'qopts' }, Q.opts.map(o => el('button', { class: 'btn qopt', onclick: e => {
          if (res.childNodes.length) return; total++;
          const good = o === Q.ok; if (good) score++;
          qbox.querySelectorAll('.qopt').forEach(b2 => { if (b2.textContent === Q.ok) b2.classList.add('qok'); else if (b2 === e.target) b2.classList.add('qko'); });
          res.append(el('div', { class: 'p', style: 'margin-top:8px', text: (good ? '✔ Exact !' : '✘ La bonne réponse : ' + Q.ok) + (Q.ex ? ' — Exemple : ' + Q.ex : '') }),
            el('button', { class: 'btn primary', style: 'margin-top:8px', onclick: next }, 'Question suivante ›'));
        } }, o))), res));
    }
    next();
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, n) => shuffle(a).slice(0, n);

  // ================================================================ RÉFÉRENCES : « Jn 3,16 », « 1 S 28 », « Gn 1,1-5 »
  function parseBibleRef(s) {
    const m = /^\s*((?:[1-3]\s?)?[A-Za-zÀ-ÿ]+\.?)\s*(\d+)(?:\s*[,:.]\s*(\d+)(?:\s*-\s*(\d+))?)?\s*$/.exec(s || '');
    if (!m) return null;
    const k = norm(m[1].replace(/\.$/, '')).replace(/\s/g, '');
    const ALIAS = { jean: 'jn', marc: 'mk', mc: 'mk', luc: 'lc', mt: 'mt', matthieu: 'mt', ps: 'ps', psaume: 'ps', psaumes: 'ps', ac: 'ac', actes: 'ac', rm: 'ro', ap: 're', apocalypse: 're', is: 'is', esaie: 'is', isaie: 'is', ex: 'ex', gn: 'gn', genese: 'gn', '1s': '1sa', '2s': '2sa', '1r': '1re', '2r': '2re', esd: 'es', esdras: 'es', jc: 'jas', '1p': '1pe', '2p': '2pe', jd: 'jude', ct: 'sg', sa: 'wis', sg: 'wis', pr: 'prv', eccl: 'qo', si: 'si', ba: 'bar', ha: 'hab', mi: 'mi', '1tm': '1ti', '2tm': '2ti', tt: 'ti', ga: 'ga', gal: 'ga', ep: 'eph', ph: 'ph', col: 'col', he: 'he', '1co': '1co', '2co': '2co', '1th': '1th', '2th': '2th', '1jn': '1jn', '2jn': '2jn', '3jn': '3jn', lm: 'lm', ez: 'ez', dn: 'dn', os: 'os', jl: 'jl', am: 'am', abd: 'abd', jon: 'jon', na: 'na', so: 'so', ag: 'ag', za: 'za', ml: 'ml', tb: 'tb', jdt: 'jdt', est: 'est', '1m': '1m', '2m': '2m', jb: 'jb', qo: 'qo', jr: 'jr', lv: 'lv', nb: 'nb', dt: 'dt', jos: 'jos', jg: 'jg', rt: 'rt', '1ch': '1ch', '2ch': '2ch', ne: 'ne', phm: 'phm' };
    let b = book(ALIAS[k]) || BOOKS.find(x => norm(x.abbr).replace(/\s/g, '') === k) || (k.length >= 3 ? BOOKS.find(x => norm(shortName(x)).replace(/\s/g, '').startsWith(k)) : null);
    if (!b) return null;
    return { b, c: +m[2], v: m[3] ? +m[3] : 0, v2: m[4] ? +m[4] : 0, label: b.abbr + ' ' + m[2] + (m[3] ? ',' + m[3] + (m[4] ? '-' + m[4] : '') : '') };
  }
  function refAction(r) {
    const vid = stat(store('readver'), r.b.id) ? store('readver') : (stat('jerusalem', r.b.id) ? 'jerusalem' : VERSIONS.find(x => stat(x.id, r.b.id)).id);
    return el('div', { class: 'card gold', style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center' },
      el('div', { class: 'grow', style: 'font-family:Georgia,serif;font-size:17px', text: '→ ' + r.b.name + ' ' + r.c + (r.v ? ',' + r.v + (r.v2 ? '-' + r.v2 : '') : '') }),
      el('button', { class: 'btn primary sm', onclick: () => go('#/read/' + r.b.id + '/' + vid + '/' + r.c + (r.v ? '/' + r.v : '')) }, 'Lire'),
      el('button', { class: 'btn sm', onclick: () => go('#/exegese/' + r.b.id + '/' + r.c + '/' + (r.v ? r.v + (r.v2 ? '-' + r.v2 : '') : '')) }, '✦ Comparer'),
      el('button', { class: 'btn sm', onclick: () => go('#/critique/' + r.b.id + '/' + r.c + '/' + (r.v ? r.v + (r.v2 ? '-' + r.v2 : '') : '')) }, 'Critique textuelle'));
  }

  // ================================================================ HISTOIRE DE L'EXÉGÈSE (cours complet)
  async function pageHistoire(sec) {
    setTop('Histoire de l\'exégèse', 'Cours complet : sens, histoire, méthodes, étapes', true);
    const v = view(); v.append(el('div', { class: 'muted', text: 'Chargement…' }));
    await loadScript('data/histoire.js', () => window.BC_HIST);
    v.innerHTML = '';
    const body = el('div', { class: 'course' }); body.innerHTML = window.BC_HIST;
    const toc = el('div', { class: 'card course-toc' }, el('div', { class: 'label', style: 'margin-top:0', text: 'SOMMAIRE' }),
      el('ol', null, [...body.querySelectorAll('section')].map(s2 => el('li', null, el('a', { href: '#', onclick: e => { e.preventDefault(); scrollToEl(s2, 8); } }, s2.querySelector('h2').textContent.replace(/^\d+\.\s*/, ''))))));
    body.querySelectorAll('section').forEach(s2 => s2.append(el('div', { class: 'course-top' }, el('a', { href: '#', onclick: e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); } }, '↑ Sommaire'))));
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'Un cours complet pour comprendre ce qu\'est l\'exégèse, comment elle est née et s\'est développée, et comment on la pratique aujourd\'hui. Les mots-clés sont en gras ; chaque chapitre se termine par l\'essentiel « À retenir ».' }),
      el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin-top:8px' }, el('button', { class: 'btn sm', onclick: () => go('#/methodes') }, ico('methodes', 16), ' Les méthodes en détail'), el('button', { class: 'btn sm', onclick: () => go('#/glossaire') }, ico('glossaire', 16), ' Glossaire'), el('button', { class: 'btn sm', onclick: () => go('#/fiche') }, '📝 Fiche d\'exégèse'))), toc, body);
    if (sec) { const t = body.querySelector('#' + sec); if (t) scrollToEl(t, 8); }
  }
  // ================================================================ HISTORIQUE DE LECTURE
  function hist() { try { return JSON.parse(store('hist') || '[]'); } catch (e) { return []; } }
  function pushHist(bid, vid, ch) { const h = hist().filter(x => !(x[0] === bid && x[2] === ch)); h.unshift([bid, vid, ch, Date.now()]); store('hist', JSON.stringify(h.slice(0, 20))); }
  function resumeCard() {
    const h = hist(); if (!h.length) return null;
    const [bid, vid, ch] = h[0]; const b = book(bid), ver = version(vid); if (!b || !ver) return null;
    return el('div', { class: 'card', style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' },
      el('div', { class: 'grow' }, el('div', { class: 'label', style: 'margin-top:0', text: 'REPRENDRE LA LECTURE' }), el('div', { class: 'serif', style: 'font-size:17px', text: b.name + ' ' + ch + ' — ' + ver.short })),
      el('button', { class: 'btn primary', onclick: () => go('#/read/' + bid + '/' + vid + '/' + ch) }, 'Reprendre'),
      el('button', { class: 'btn', title: 'Retirer cette lecture', onclick: () => { store('hist', JSON.stringify(hist().slice(1))); route(); toast('Lecture retirée.'); } }, '✕'),
      h.length > 1 ? el('select', { class: 'field', style: 'width:auto', onchange: e => { if (e.target.value === '__clear') { store('hist', '[]'); route(); toast('Historique de lecture effacé.'); return; } if (e.target.value) { const [a, c2, d] = e.target.value.split('|'); go('#/read/' + a + '/' + c2 + '/' + d); } } },
        el('option', { value: '', text: 'Historique…' }), el('option', { value: '__clear', text: '🗑 Effacer tout l\'historique' }), h.slice(1).map(([a, c2, d]) => book(a) && el('option', { value: a + '|' + c2 + '|' + d, text: book(a).abbr + ' ' + d + ' (' + ((version(c2) || {}).short || c2) + ')' }))) : null);
  }

  // ================================================================ LECTURE À VOIX HAUTE ET MODE ÉPURÉ
  let speaking = false;
  function speak(text) {
    if (ANDROID && ANDROID.speak) { ANDROID.speak(text); speaking = true; return true; }
    if (!window.speechSynthesis) { toast('La lecture à voix haute n\'est pas disponible sur cet appareil.'); return false; }
    speechSynthesis.cancel();
    const chunks = text.match(/[^.!?;:]+[.!?;:]*/g) || [text];
    chunks.forEach(c => { const u = new SpeechSynthesisUtterance(c); u.lang = 'fr-FR'; u.rate = 0.95; const fr = speechSynthesis.getVoices().find(v2 => /^fr/i.test(v2.lang)); if (fr) u.voice = fr; speechSynthesis.speak(u); });
    speaking = true; return true;
  }
  function stopSpeak() { speaking = false; if (ANDROID && ANDROID.stopSpeak) ANDROID.stopSpeak(); if (window.speechSynthesis) speechSynthesis.cancel(); }
  window.addEventListener('hashchange', () => { if (speaking) stopSpeak(); document.body.classList.remove('reader'); });

  // ================================================================ GLISSER POUR CHANGER DE CHAPITRE
  let swipeNav = null;
  (function () {
    let x0 = null, y0 = null, t0 = 0;
    document.addEventListener('touchstart', e => { if (e.touches.length !== 1) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
    document.addEventListener('touchend', e => {
      if (x0 === null || !swipeNav) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Date.now() - t0 < 600 && Math.abs(dx) > 90 && Math.abs(dy) < 50 && !(window.getSelection && String(window.getSelection()))) swipeNav(dx < 0 ? 1 : -1);
    }, { passive: true });
  })();

  // ================================================================ VISITE GUIDÉE
  function tour(force) {
    if (!force && store('tourdone')) return;
    const slides = [
      ['Bienvenue dans Bible Comparée', 'Neuf versions de la Bible, des langues originales aux grandes traductions françaises, et un véritable laboratoire d\'exégèse. Tout fonctionne sans connexion.'],
      ['Étudier un passage', 'Touchez « Étudier un passage », indiquez votre péricope (par exemple Lc 15,11-32) : l\'application vous propose tout ce que vous pouvez faire, et un guide pas à pas si vous n\'avez jamais fait d\'exégèse.'],
      ['Pas à pas', 'À chaque étape (plan du Dr Fatchéoun) : ce qu\'il faut faire, les outils déjà réglés sur votre passage, et vos notes. À la fin, votre fiche Word aux normes ICMA.'],
      ['Comme Clerus', 'Chercher des passages par thème ; pour chaque verset, ce qu\'en ont dit les Pères de l\'Église, et où il est cité dans le Catéchisme, les documents, les homélies et les articles.'],
      ['Se former', 'Le cours d\'exégèse en leçons courtes et les documents de l\'Église. La barre de l\'accueil cherche une référence, un thème ou un mot.']];
    let i = 0;
    const ov = el('div', { class: 'tour' }); const card = el('div', { class: 'tour-card' }); ov.append(card); document.body.append(ov);
    const close = () => { store('tourdone', '1'); ov.remove(); };
    const draw = () => { card.innerHTML = ''; card.append(el('div', { class: 'muted', text: (i + 1) + ' / ' + slides.length }), el('div', { class: 'tt', style: 'margin:6px 0', text: slides[i][0] }), el('div', { class: 'p', text: slides[i][1] }),
      el('div', { class: 'row', style: 'margin-top:14px;justify-content:space-between' }, el('button', { class: 'btn sm', onclick: close }, 'Passer'),
        el('button', { class: 'btn primary', onclick: () => { i++; if (i >= slides.length) close(); else draw(); } }, i < slides.length - 1 ? 'Suivant ›' : 'Commencer'))); };
    draw();
  }

  // ================================================================ FICHE DE PÉRICOPE (automatique)
  const STOPFR = new Set(norm('le la les un une des du de d l au aux et ou mais donc or ni car que qui quoi dont ou ce cet cette ces son sa ses leur leurs mon ma mes ton ta tes notre nos votre vos il elle ils elles on je tu nous vous me te se lui y en ne pas plus point par pour sur sous dans avec sans vers chez entre a est sont etait etaient fut ete etre avoir ai as avait avaient eut dit dire fait faire tout tous toute toutes comme si alors aussi bien tres meme quand lorsque parce puis ainsi voici voila celui celle ceux cela ceci qu c s n j m t afin apres avant contre selon seront sera serait seras serez ont etes sommes vont va vais peut faut celui-ci leur-s quelque quiconque dirent disent disait comment toute rien moi toi soi deja encore jusqu lors leurs autres autre ayant etant').split(' '));
  function pericopeFiche(b, c, rows, vid) {
    const verses = rows.map(r => r.cells.find(k => k.ver.id === vid)).filter(Boolean);
    const txt = verses.map(k => k.fr || k.orig || '');
    const words = txt.join(' ').split(/[^\p{L}'’-]+/u).filter(Boolean);
    const cnt = {}; words.forEach(w => { const n = norm(w).replace(/^(qu|[ldjmtsnc])['’]/, ''); if (n.length > 3 && !STOPFR.has(n)) cnt[n] = (cnt[n] || 0) + 1; });
    const top = Object.entries(cnt).filter(([, n]) => n >= 2).sort((a, x) => x[1] - a[1]).slice(0, 15);
    const names = [...new Set(words.filter((w, i) => /^\p{Lu}/u.test(w) && w.length > 2 && i > 0 && !/[.!?»]$/.test(words[i - 1] || '')))].slice(0, 20);
    const first = new Set((txt[0] || '').split(/[^\p{L}]+/u).map(norm).filter(w => w.length > 3 && !STOPFR.has(w)));
    const incl = [...new Set((txt[txt.length - 1] || '').split(/[^\p{L}]+/u).map(norm).filter(w => first.has(w)))];
    const lines = ['FICHE DE LA PÉRICOPE — ' + b.name + ' ' + c + ',' + rows[0].n + (rows.length > 1 ? '-' + rows[rows.length - 1].n : '') + ' (' + version(vid).short + ')',
      'Étendue : ' + rows.length + ' verset(s), ' + words.length + ' mots.',
      'Mots-clés répétés : ' + (top.map(([w, n]) => w + ' (' + n + ')').join(', ') || 'aucun'),
      'Noms propres : ' + (names.join(', ') || 'aucun'),
      'Inclusion possible (mots communs au premier et au dernier verset) : ' + (incl.join(', ') || 'aucune'),
      'À vérifier : début et fin de l\'unité (changement de lieu, de temps, de personnages), structure (répétitions, parallélismes, chiasme), genre littéraire.'];
    return lines.join('\n');
  }

  // ================================================================ FICHE D'EXÉGÈSE (Word, normes ICMA)
  function buildFicheDocx(o) {
    // o: {title:{...}, blocks:[{h1}|{h2}|{p:[seg]}|{li:[seg]}|{table:{head,rows,rtl:[]}}|{br:1}], font, size, line}
    const F = o.font || 'Times New Roman', S = (o.size || 12) * 2, LINE = Math.round((o.line || 1.5) * 240);
    const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
    const LOGO = (window.BC_ICMALOGO && /missionnaire d.abidjan|icma/i.test((o.title || {}).etab || '')) ? window.BC_ICMALOGO : null;
    const notes = []; let lastSrc = null, rep = 0;
    const run = (t, rp) => '<w:r>' + (rp ? '<w:rPr>' + rp + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + xesc(t) + '</w:t></w:r>';
    const fnRun = (txt, key) => {
      const k = key || txt; rep = k === lastSrc ? rep + 1 : 0; const shown = rep === 0 ? txt : rep === 1 ? 'Idem.' : 'Ibidem.'; lastSrc = k;
      const id = notes.length + 1; notes.push(shown);
      return '<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteReference w:id="' + id + '"/></w:r>';
    };
    const segs = L => (Array.isArray(L) ? L : [L]).map(s => typeof s === 'string' ? run(s) : s.fn ? fnRun(s.fn, s.key) : run(s.t, (s.b ? '<w:b/>' : '') + (s.i ? '<w:i/>' : '') + (s.ph && o.hl !== false ? '<w:highlight w:val="yellow"/>' : '') + (s.rtl ? '<w:rtl/>' : ''))).join('');
    const heads = o.blocks.filter(B => B.h1 || B.h2);
    const tocBlock = () => {
      body.push('<w:p><w:pPr><w:pStyle w:val="Heading1"/><w:jc w:val="center"/><w:outlineLvl w:val="9"/></w:pPr>' + run(o.toc === 'fin' ? 'Table des matières' : 'Sommaire') + '</w:p>');
      body.push('<w:p><w:pPr><w:pStyle w:val="TOC1"/></w:pPr><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>' + run(heads[0] ? (heads[0].h1 || heads[0].h2) : '') + '</w:p>');
      heads.slice(1).forEach((B, i, A) => body.push('<w:p><w:pPr><w:pStyle w:val="' + (B.h1 ? 'TOC1' : 'TOC2') + '"/></w:pPr>' + run(B.h1 || B.h2) + (i === A.length - 1 ? '<w:r><w:fldChar w:fldCharType="end"/></w:r>' : '') + '</w:p>'));
      if (heads.length < 2) body.push('<w:p><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>');
      body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    };
    const body = [];
    const center = '<w:jc w:val="center"/>';
    const T = o.title || {};
    const tp = (t, pp, rp) => body.push('<w:p><w:pPr>' + (pp || '') + '</w:pPr>' + (t ? run(t, rp) : '') + '</w:p>');
    const sz = n => '<w:sz w:val="' + (n * 2) + '"/><w:szCs w:val="' + (n * 2) + '"/>';
    const BOX = '<w:pBdr><w:top w:val="single" w:sz="12" w:space="6" w:color="000000"/><w:left w:val="single" w:sz="12" w:space="6" w:color="000000"/><w:bottom w:val="single" w:sz="12" w:space="6" w:color="000000"/><w:right w:val="single" w:sz="12" w:space="6" w:color="000000"/></w:pBdr>';
    // Page de couverture selon les Normes communes de rédaction de l'ICMA (2026)
    if (T.etab) { tp(T.etab.toUpperCase(), center, '<w:b/><w:smallCaps/>' + sz(17)); if (/missionnaire d.abidjan/i.test(T.etab) && !/\(ICMA\)/.test(T.etab)) tp('(ICMA)', center, '<w:b/><w:smallCaps/>' + sz(17)); }
    if (LOGO) { const cx = 1584000, cy = Math.round(cx * LOGO.h / LOGO.w); body.push('<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="240" w:after="120"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="1" name="Logo ICMA"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdL"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>'); }
    tp('', '<w:spacing w:before="' + (LOGO ? 300 : 600) + '"/>');
    if (T.cycle) tp(T.cycle.toUpperCase(), center, '<w:b/><w:smallCaps/>' + sz(14));
    if (T.annee) tp(T.annee, center, '<w:b/><w:smallCaps/>' + sz(14));
    tp('', '<w:spacing w:before="1200"/>');
    if (T.cours) tp(T.cours.toUpperCase(), '<w:spacing w:after="360"/>' + center, '<w:b/>' + sz(14));
    tp(T.titre.toUpperCase(), BOX + '<w:spacing w:before="240" w:after="0"/><w:ind w:left="567" w:right="567"/>' + center, '<w:b/>' + sz(16));
    if (T.sous) tp(T.sous.toUpperCase(), BOX + '<w:spacing w:after="240"/><w:ind w:left="567" w:right="567"/>' + center, '<w:b/>' + sz(16));
    tp('', '<w:spacing w:before="1400"/>');
    const cell = (lab, val, jc) => '<w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="' + jc + '"/><w:spacing w:line="240" w:lineRule="auto"/></w:pPr>' + run(lab, sz(14)) + '</w:p><w:p><w:pPr><w:jc w:val="' + jc + '"/></w:pPr>' + (val ? run(val, '<w:b/>' + sz(14)) : run('………………………', sz(14))) + '</w:p></w:tc>';
    if (T.auteur || T.prof) body.push('<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="4500"/><w:gridCol w:w="4500"/></w:tblGrid><w:tr>' + cell('Étudiant :', T.auteur, 'left') + cell('Directeur :', T.prof, 'right') + '</w:tr></w:tbl>');
    if (T.lieu) tp(T.lieu, '<w:spacing w:before="1200"/>' + center, '<w:b/>' + sz(14));
    body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    if (o.toc === 'debut') tocBlock();
    for (const B of o.blocks) {
      if (B.aid) body.push('<w:p><w:pPr><w:pStyle w:val="Conseil"/></w:pPr>' + run('Conseil — ', '<w:b/>') + segs(B.aid) + '</w:p>');
      else if (B.mine) body.push('<w:p><w:pPr><w:pStyle w:val="Corps"/></w:pPr>' + segs(B.mine) + '</w:p>');
      else if (B.h1) body.push('<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr>' + run(B.h1) + '</w:p>');
      else if (B.h2) body.push('<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr>' + run(B.h2) + '</w:p>');
      else if (B.p) body.push('<w:p><w:pPr><w:pStyle w:val="Corps"/></w:pPr>' + segs(B.p) + '</w:p>');
      else if (B.li) body.push('<w:p><w:pPr><w:pStyle w:val="Corps"/><w:ind w:left="567" w:hanging="284"/></w:pPr>' + run('– ') + segs(B.li) + '</w:p>');
      else if (B.br) body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
      else if (B.table) {
        const { head, rows, rtl } = B.table, n = head.length, w0 = B.table.first ? 760 : Math.floor(9070 / n), w = B.table.first ? Math.floor((9070 - 760) / (n - 1)) : w0, ww = i => (i === 0 ? w0 : w);
        const cell = (t, i, hdr) => '<w:tc><w:tcPr><w:tcW w:w="' + ww(i) + '" w:type="dxa"/>' + (hdr ? '<w:shd w:val="clear" w:color="auto" w:fill="E7DCC4"/>' : '') + '</w:tcPr><w:p><w:pPr>' + (rtl && rtl[i] && !hdr ? '<w:bidi/><w:jc w:val="right"/>' : '<w:jc w:val="left"/>') + '<w:spacing w:after="40" w:line="240" w:lineRule="auto"/></w:pPr>' + run(t || '—', (hdr ? '<w:b/>' : '') + (rtl && rtl[i] && !hdr ? '<w:rtl/>' : '') + '<w:sz w:val="' + (S - 4) + '"/><w:szCs w:val="' + (S - 4) + '"/>') + '</w:p></w:tc>';
        const bd = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(x => '<w:' + x + ' w:val="single" w:sz="4" w:color="999999"/>').join('') + '</w:tblBorders>';
        body.push('<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>' + bd + '</w:tblPr><w:tblGrid>' + head.map((h, i) => '<w:gridCol w:w="' + ww(i) + '"/>').join('') + '</w:tblGrid><w:tr><w:trPr><w:tblHeader/></w:trPr>' + head.map((h, i) => cell(h, i, 1)).join('') + '</w:tr>' + rows.map(r => '<w:tr>' + r.map((t, i) => cell(t, i)).join('') + '</w:tr>').join('') + '</w:tbl>');
        if (B.table.note) body.push('<w:p><w:pPr><w:pStyle w:val="Corps"/><w:ind w:firstLine="0"/></w:pPr>' + segs(B.table.note) + '</w:p>');
      }
    }
    if (o.toc === 'fin') { body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>'); tocBlock(); body.pop(); }
    const sect = '<w:sectPr><w:footerReference w:type="default" r:id="rIdF"/><w:footnotePr><w:numFmt w:val="decimal"/></w:footnotePr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1701" w:header="709" w:footer="709" w:gutter="0"/><w:titlePg/></w:sectPr>';
    const doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + NS + '><w:body>' + body.join('') + sect + '</w:body></w:document>';
    const fpp = '<w:pPr><w:pStyle w:val="FootnoteText"/></w:pPr>';
    const footnotes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:footnotes ' + NS + '>' +
      '<w:footnote w:type="separator" w:id="-1"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:separator/></w:r></w:p></w:footnote>' +
      '<w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>' +
      notes.map((t, i) => '<w:footnote w:id="' + (i + 1) + '"><w:p>' + fpp + '<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteRef/></w:r>' + run(' ' + t) + '</w:p></w:footnote>').join('') + '</w:footnotes>';
    const rpr = '<w:rFonts w:ascii="' + F + '" w:hAnsi="' + F + '" w:cs="' + F + '" w:eastAsia="' + F + '"/><w:sz w:val="' + S + '"/><w:szCs w:val="' + S + '"/><w:lang w:val="fr-FR"/>';
    const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr>' + rpr + '</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="' + LINE + '" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Corps"><w:name w:val="Corps de texte ICMA"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:firstLine="567"/><w:spacing w:after="120" w:line="' + LINE + '" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Corps"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="480"/><w:jc w:val="center"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:caps/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Corps"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:jc w:val="left"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Conseil"><w:name w:val="Conseil (à effacer)"/><w:basedOn w:val="Normal"/><w:pPr><w:pBdr><w:left w:val="single" w:sz="18" w:space="6" w:color="C9A55E"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="F6F1E4"/><w:spacing w:before="60" w:after="120" w:line="260" w:lineRule="auto"/><w:ind w:left="200"/><w:jc w:val="left"/></w:pPr><w:rPr><w:i/><w:color w:val="6B5A3A"/><w:sz w:val="' + (S - 3) + '"/><w:szCs w:val="' + (S - 3) + '"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="TOC1"><w:name w:val="toc 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9060"/></w:tabs><w:spacing w:before="120" w:after="40"/><w:jc w:val="left"/></w:pPr><w:rPr><w:b/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="TOC2"><w:name w:val="toc 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9060"/></w:tabs><w:ind w:left="440"/><w:spacing w:after="20"/><w:jc w:val="left"/></w:pPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="FootnoteText"><w:name w:val="footnote text"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr><w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:style>' +
      '<w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/></w:pPr></w:style></w:styles>';
    const settings = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings ' + NS + '>' + (o.toc && o.toc !== 'non' ? '<w:updateFields w:val="true"/>' : '') + '<w:footnotePr><w:footnote w:id="-1"/><w:footnote w:id="0"/></w:footnotePr></w:settings>';
    const footer = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr ' + NS + '><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>';
    const W = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
    const ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>' +
      '<Override PartName="/word/document.xml" ContentType="' + W + 'document.main+xml"/><Override PartName="/word/styles.xml" ContentType="' + W + 'styles+xml"/><Override PartName="/word/settings.xml" ContentType="' + W + 'settings+xml"/><Override PartName="/word/footnotes.xml" ContentType="' + W + 'footnotes+xml"/><Override PartName="/word/footer1.xml" ContentType="' + W + 'footer+xml"/></Types>';
    const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
    const rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + R + 'officeDocument" Target="word/document.xml"/></Relationships>';
    const drels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="' + R + 'styles" Target="styles.xml"/><Relationship Id="rIdT" Type="' + R + 'settings" Target="settings.xml"/><Relationship Id="rIdN" Type="' + R + 'footnotes" Target="footnotes.xml"/><Relationship Id="rIdF" Type="' + R + 'footer" Target="footer1.xml"/>' + (LOGO ? '<Relationship Id="rIdL" Type="' + R + 'image" Target="media/logo.png"/>' : '') + '</Relationships>';
    return zip([['[Content_Types].xml', ct], ['_rels/.rels', rels], ['word/document.xml', doc], ['word/styles.xml', styles], ['word/settings.xml', settings], ['word/footnotes.xml', footnotes], ['word/footer1.xml', footer], ['word/_rels/document.xml.rels', drels]].concat(LOGO ? [['word/media/logo.png', Uint8Array.from(atob(LOGO.b64), c => c.charCodeAt(0))]] : []));
  }
  async function ficheBlocks(bid, ch, vr, meth, opt) {
    const b = book(bid), nt = NTB.has(bid);
    const ref = ch + (vr ? ',' + vr : ''), label = b.abbr + ' ' + ref;
    const chosen = ((opt && opt.vers) || []).filter(id => stat(id, bid));
    const fr1 = chosen[0] || (stat('jerusalem', bid) ? 'jerusalem' : 'segond'), fr2 = chosen.length ? chosen[1] : (stat('tob', bid) ? 'tob' : stat('liturgique', bid) ? 'liturgique' : null), fr3 = chosen[2];
    const orig = opt && opt.orig === false ? null : nt ? 'grec' : stat('hebreu', bid) ? 'hebreu' : stat('septante', bid) ? 'septante' : null;
    const V = [orig, fr1, fr2, fr3].filter(Boolean);
    const [T, C, BI] = await Promise.all([ensureSyn(), loadCit(), loadBookInfo(), ...V.map(x => ensureBook(x, bid)), ensureBook('jerusalem', bid),
      (nt || HEBB.has(bid) ? loadScript('data/tc/' + (nt ? 'nt_' : 'ot_') + bid + '.js', () => tcD[(nt ? 'nt/' : 'ot/') + bid]) : Promise.resolve(false)), loadNotes('tob', bid).catch(() => null)]);
    const vers = id => VERSIONS.find(x => x.id === id);
    const P = {}; V.forEach(id => P[id] = passageVerses(id, bid, ref) || []);
    const base = P[fr1].length ? P[fr1] : P[V[0]];
    if (!base.length) throw new Error('Passage introuvable');
    const firstN = base[0].x.n, lastN = base[base.length - 1].x.n, c0 = base[0].c, cL = base[base.length - 1].c;
    const D = texts[fr1 + '/' + bid] || {};
    const prev = (D[c0] || []).find(x => x.n === firstN - 1), next = (D[cL] || []).find(x => x.n === lastN + 1);
    const BL = [];
    const PH = t => ({ t: '[À rédiger : ' + t + ']', i: 1, ph: 1 });
    const DV = 'CONCILE ŒCUMÉNIQUE VATICAN II, Dei Verbum, Constitution dogmatique sur la Révélation divine (18 novembre 1965), n. 12.';
    const CBP = 'COMMISSION BIBLIQUE PONTIFICALE, L\'interprétation de la Bible dans l\'Église, Paris, Cerf, 1994, I, A.';
    const srcNote = id => (vers(id) || {}).source || (vers(id) || {}).name;
    const pers = []; T.forEach(t => t.pericopes.forEach(p => { if (p.refs.some(([bb, r]) => bb === bid && parseRef(r).some(([a1, v1, a2, v2]) => (c0 > a1 || (c0 === a1 && firstN >= v1)) && (c0 < a2 || (c0 === a2 && firstN <= v2))))) pers.push(p); }));
    const tc = tcD[(nt ? 'nt/' : 'ot/') + bid] || {};
    const tcl = [];
    base.forEach(({ c, x }) => { const e = (tc[c] || {})[x.n]; if (!e) return; e.forEach(it => { if (nt) tcl.push(c + ',' + x.n + ' : « ' + it.l + ' » (' + it.e.join(', ') + ') / ' + it.r.map(r => '« ' + r.t + ' » (' + r.e.join(', ') + (KIND[r.k] ? ' ; ' + KIND[r.k][0].toLowerCase() : '') + ')').join(' / ')); else tcl.push(c + ',' + x.n + ' : ketiv « ' + it[0] + ' », qeré « ' + it[1] + ' »'); }); });
    const notesT = (await loadNotes('tob', bid).catch(() => null)) || {};
    base.forEach(({ c, x }) => { const ns = (notesT[c] || {})[String(x.n)]; if (ns) ns.filter(t => TCRX.test(t)).forEach(t => tcl.push(c + ',' + x.n + ' (note de la TOB) : ' + t)); });
    const bi = BI[bid];
    const words = base.map(({ x }) => x.text).join(' ').split(/[^\p{L}'’-]+/u).filter(Boolean);
    const cnt = {}; words.forEach(w => { const n = norm(w).replace(/^(qu|[ldjmtsnc])['’]/, ''); if (n.length > 3 && !STOPFR.has(n)) cnt[n] = (cnt[n] || 0) + 1; });
    const top = Object.entries(cnt).filter(([, n]) => n >= 2).sort((a, z) => z[1] - a[1]).slice(0, 15);
    const fw = new Set(base[0].x.text.split(/[^\p{L}]+/u).map(norm).filter(w => w.length > 3 && !STOPFR.has(w)));
    const incl = [...new Set(base[base.length - 1].x.text.split(/[^\p{L}]+/u).map(norm).filter(w => fw.has(w)))];
    const pr = []; T.forEach(t => t.pericopes.forEach(p => { if (p.refs.some(([bb, r]) => bb === bid && parseRef(r).some(([a1, , a2]) => c0 <= a2 && cL >= a1))) pr.push(p); }));
    const ci = C.filter(o => (o.nt[0] === bid && parseRef(o.nt[1]).some(([a1, , a2]) => c0 <= a2 && cL >= a1)) || o.ot.some(s => s[0] === bid && parseRef(s[1]).some(([a1, , a2]) => c0 <= a2 && cL >= a1)));
    if (meth === '__data') return { b, bid, ref, label, nt, V, P, base, vers, srcNote, orig, fr1, prev, next, c0, cL, firstN, lastN, pers, tcl, bi, top, incl, pr, ci, notesT };
    if (meth && meth !== 'icma') return ficheMethod({ b, bid, ref, label, nt, V, P, base, vers, srcNote, orig, fr1, prev, next, c0, cL, firstN, lastN, pers, tcl, bi, top, incl, pr, ci, PH, DV, CBP }, meth);
    // Introduction
    BL.push({ h1: 'Introduction' });
    BL.push({ p: ['La présente fiche propose un parcours d\'exégèse de ' + b.name + ' ' + ref + '. Elle suit les étapes de la méthode historico-critique, que l\'Église reconnaît comme « indispensable » à l\'étude scientifique du sens des textes', { fn: CBP }, ', et les principes d\'interprétation rappelés par le Concile : attention aux genres littéraires, au contexte, à l\'unité de toute l\'Écriture et à la Tradition vivante de l\'Église', { fn: DV }, '.'] });
    BL.push({ p: [PH('situer le passage, annoncer la problématique et le plan')] });
    // I. Texte
    BL.push({ h1: 'I. Le texte' });
    BL.push({ h2: '1. Délimitation de la péricope' });
    BL.push({ p: ['Le passage étudié s\'étend de ' + b.abbr + ' ' + c0 + ',' + firstN + ' à ' + cL + ',' + lastN + ' (' + base.length + ' versets).' + (pers.length ? ' La synopse de l\'application le rattache à : « ' + pers.map(p => p.titre).join(' », « ') + ' ».' : '')] });
    if (prev) BL.push({ li: [{ t: 'Verset qui précède (' + c0 + ',' + prev.n + ') : ', b: 1 }, '« ' + prev.text + ' »'] });
    if (next) BL.push({ li: [{ t: 'Verset qui suit (' + cL + ',' + next.n + ') : ', b: 1 }, '« ' + next.text + ' »'] });
    BL.push({ p: ['Critères à vérifier : changement de lieu, de temps, de personnages ou de thème ; formules d\'introduction et de conclusion ; inclusions. ', PH('justifier le début et la fin de l\'unité')] });
    BL.push({ h2: '2. Le texte et ses traductions' });
    const rows = base.map(({ c, x }) => [c + ',' + (x.lab || x.n), ...V.map(id => { const y = (P[id] || []).find(z => z.c === c && z.x.n === x.n) || (id === orig && bid === 'ps' ? null : null); return y ? (id === orig ? (y.x.orig || y.x.text) : y.x.text) : ''; })]);
    BL.push({ table: { head: ['v.', ...V.map(id => vers(id).short || vers(id).name)], rows, rtl: [false, orig === 'hebreu', false, false, false], first: 1, note: ['Sources : ', ...V.flatMap((id, i) => [(i ? ' ; ' : '') + vers(id).name, { fn: srcNote(id) }]), '.'] } });
    BL.push({ p: [PH('proposer votre traduction personnelle ou justifier le choix d\'une traduction, en signalant les termes difficiles')] });
    BL.push({ h2: '3. Critique textuelle' });
    if (tcl.length) {
      BL.push({ p: ['Les témoins du texte présentent les variantes suivantes', { fn: nt ? 'M. W. HOLMES (éd.), The Greek New Testament: SBL Edition, Atlanta, Society of Biblical Literature / Bellingham, Logos Bible Software, 2010, apparat critique (comparaison avec Westcott-Hort, Tregelles, Nestle-Aland 28 et Robinson-Pierpont).' : 'Westminster Leningrad Codex 4.20 (texte massorétique du Codex de Leningrad), indications ketiv / qeré.' }, ' :'] });
      tcl.slice(0, 25).forEach(t => BL.push({ li: [t] }));
      if (tcl.length > 25) BL.push({ p: ['(' + (tcl.length - 25) + ' autres variantes, voir la page « Critique textuelle » de l\'application.)'] });
      BL.push({ p: ['Critères : leçon la plus difficile, leçon la plus courte, poids des manuscrits, style de l\'auteur, refus des harmonisations ; identifier les accidents de copie (haplographie, dittographie, homéotéleute…). ', PH('discuter la ou les variantes significatives et justifier le texte retenu')] });
    } else BL.push({ p: ['Aucune variante significative n\'est relevée pour ce passage dans les données de l\'application. ', PH('vérifier dans l\'apparat critique de la BHS ou de Nestle-Aland')] });
    // II. Analyse littéraire
    BL.push({ h1: 'II. Analyse littéraire' });
    BL.push({ h2: '1. Contexte du livre' });
    if (bi) {
      BL.push({ p: [{ t: 'Auteur et date. ', b: 1 }, bi.auteur || '', { fn: 'Synthèse établie pour l\'application d\'après les introductions de la Bible de Jérusalem et de la TOB.', key: 'bookinfo' }] });
      if (bi.histoire) BL.push({ p: [{ t: 'Contexte et visée. ', b: 1 }, bi.histoire] });
    }
    BL.push({ p: [PH('situer la péricope dans la structure du livre (contexte large et contexte immédiat)')] });
    BL.push({ h2: '2. Structure et vocabulaire' });
    BL.push({ li: [{ t: 'Mots répétés : ', b: 1 }, top.map(([w, n]) => w + ' (' + n + ')').join(', ') || 'aucun'] });
    BL.push({ li: [{ t: 'Inclusion possible (mots communs au premier et au dernier verset) : ', b: 1 }, incl.join(', ') || 'aucune'] });
    BL.push({ p: ['Ces indices, relevés automatiquement sur la traduction française (' + vers(fr1).name + '), sont à contrôler sur le texte original. ', PH('proposer un plan du passage (parties, parallélismes, chiasme éventuel)')] });
    BL.push({ h2: '3. Genre littéraire' });
    BL.push({ p: [PH('identifier le genre (récit de miracle, controverse, parabole, oracle, psaume, hymne…) et ses lois'), ' Le Concile invite à « prêter attention aux genres littéraires »', { fn: DV }, '.'] });
    BL.push({ h2: '4. Textes parallèles' });
    if (pr.length) pr.slice(0, 12).forEach(p => BL.push({ li: [{ t: p.titre + ' : ', b: 1 }, p.refs.map(([bb, r, l]) => (l ? '≈ ' : '') + book(bb).abbr + ' ' + r).join(' ; ') + ((p.trad ? ' — ' + TRADS[p.trad][2] : '') + (p.note ? '. ' + p.note : '')).replace(/\.\s*\./g, '.')] }));
    else BL.push({ p: ['Aucun parallèle répertorié dans la synopse de l\'application.'] });
    if (pr.some(p => p.refs.some(r => r[2]))) BL.push({ p: ['Le signe ≈ indique un écho (parallèle éloigné ou résumé, par exemple dans la finale longue de Marc).'] });
    BL.push({ p: [PH('comparer les rédactions : ajouts, omissions, déplacements, et ce qu\'ils révèlent de la théologie de chaque auteur')] });
    if (ci.length) {
      BL.push({ h2: '5. Citations de l\'Écriture' });
      ci.forEach(o => BL.push({ li: [citRef(o.nt) + ' cite ' + o.ot.map(citRef).join(' ; ') + (o.f ? ' (' + FOLLOW[o.f][0] + ')' : '') + (o.n ? '. ' + o.n : '')] }));
    }
    // III. Interprétation
    BL.push({ h1: 'III. Interprétation théologique' });
    BL.push({ p: ['Questions pour guider la réflexion :'] });
    ['Que dit le texte de Dieu, du Christ, de l\'Esprit ?', 'Quelle est sa portée pour les premiers destinataires ?', 'Comment s\'éclaire-t-il à la lumière de toute l\'Écriture (unité des deux Testaments) ?', 'Comment la Tradition et la liturgie de l\'Église le reçoivent-elles ?', 'Quelle actualisation pour aujourd\'hui ?'].forEach(q => BL.push({ li: [q] }));
    BL.push({ p: ['L\'interprétation tient compte du « contenu et de l\'unité de toute l\'Écriture », de la « Tradition vivante de toute l\'Église » et de « l\'analogie de la foi »', { fn: DV }, '. ', PH('rédiger l\'interprétation')] });
    BL.push({ h1: 'Conclusion' });
    BL.push({ p: [PH('reprendre les résultats et ouvrir une perspective')] });
    // Bibliographie
    BL.push({ br: 1 });
    BL.push({ h1: 'Bibliographie' });
    BL.push({ h2: 'Sources' });
    V.forEach(id => BL.push({ li: [srcNote(id) + '.'] }));
    BL.push({ h2: 'Documents du Magistère' });
    BL.push({ li: ['CONCILE ŒCUMÉNIQUE VATICAN II, Dei Verbum, Constitution dogmatique sur la Révélation divine (18 novembre 1965).'] });
    BL.push({ li: ['COMMISSION BIBLIQUE PONTIFICALE, L\'interprétation de la Bible dans l\'Église, Paris, Cerf, 1994.'] });
    BL.push({ h2: 'Commentaires et études' });
    BL.push({ li: [PH('ajouter les commentaires consultés : NOM Prénom, Titre, Lieu, Éditeur, année')] });
    return { label, blocks: BL, titre: 'Fiche d\'exégèse', sous: b.name + ' ' + ref };
  }
  // ---- fiche d'exégèse selon une méthode choisie
  function ficheMethodsList(L) {
    const out = [{ id: 'icma', nom: 'Plan ICMA classique (méthode historico-critique, plan synthétique)' }, { id: 'gen13', nom: 'Méthode générale en 13 étapes (Labo d\'exégèse)' }];
    if (L.steps_fatcheoun) out.push({ id: 'fat', nom: 'Méthode du Dr Rémi Fatchéoun (plan du cours en deux chapitres)' });
    L.methodes.forEach((f, fi) => f.items.forEach((m, mi) => { if (!/fondamentaliste/i.test(m.nom)) out.push({ id: 'm:' + fi + ':' + mi, nom: m.nom, fam: f.famille }); }));
    return out;
  }
  function refFull(r, CBP) {
    if (!r) return null;
    const m = /^CBP\s*1993,?\s*(.*)$/.exec(r);
    if (m) return 'COMMISSION BIBLIQUE PONTIFICALE, L\'interprétation de la Bible dans l\'Église, Paris, Cerf, 1994' + (m[1] ? ', ' + m[1].replace(/\./g, ', ') : '') + '.';
    return r.replace(/\.?$/, '.');
  }
  async function ficheMethod(X, meth) {
    const Lb = await ensureLabo();
    const A = await loadAtlas().catch(() => null);
    const { b, bid, ref, nt, V, P, base, vers, srcNote, orig, fr1, prev, next, c0, cL, firstN, lastN, pers, tcl, bi, top, incl, pr, ci, PH, DV, CBP } = X;
    // la méthode : nom, présentation, étapes [{t, g}], questions, apports, limites, ref
    let M;
    if (meth === 'gen13') M = { nom: 'méthode générale d\'exégèse (13 étapes)', court: 'Méthode générale', presentation: 'Parcours complet proposé par le Labo d\'exégèse de l\'application, de la lecture du texte à l\'actualisation, en suivant les étapes classiques de l\'exégèse historico-critique complétées par l\'interprétation dans la foi.', etapes: Lb.steps.map(s => ({ n: s.num, t: s.titre, g: s.resume })), ref: null, full: 1 };
    else if (meth === 'fat') M = { nom: 'méthode du Dr Rémi Fatchéoun', court: 'Méthode Fatchéoun', presentation: 'Plan de travail exégétique enseigné par le Dr Rémi Fatchéoun. ' + (Lb.fat_note || ''), etapes: Lb.steps_fatcheoun.map(s => ({ n: s.num, t: s.titre, g: s.resume })), ref: null, full: 1 };
    else { const [, fi, mi] = meth.split(':'); const m = Lb.methodes[+fi].items[+mi]; M = { nom: m.nom.charAt(0).toLowerCase() + m.nom.slice(1), court: m.nom, presentation: m.presentation, etapes: m.etapes.map(e => { const k = e.indexOf(' : '); if (k > 0 && k < 60) return { t: e.slice(0, k), g: e.slice(k + 3) }; const short = e.replace(/\.$/, '').split(/ \(| ; /)[0]; return { t: short.length <= 80 ? short : short.slice(0, 78) + '…', g: e }; }), questions: m.questions, apports: m.apports, limites: m.limites, exemple: m.exemple, ref: m.ref, famille: Lb.methodes[+fi].famille }; }
    const BL = [], used = new Set();
    const MREF = refFull(M.ref, CBP);
    const F = {
      delim() { BL.push({ p: ['Le passage étudié s\'étend de ' + b.abbr + ' ' + c0 + ',' + firstN + ' à ' + cL + ',' + lastN + ' (' + base.length + ' versets).' + (pers.length ? ' La synopse de l\'application le rattache à : « ' + pers.map(p => p.titre).join(' », « ') + ' ».' : '')] });
        if (prev) BL.push({ li: [{ t: 'Verset qui précède (' + c0 + ',' + prev.n + ') : ', b: 1 }, '« ' + prev.text + ' »'] });
        if (next) BL.push({ li: [{ t: 'Verset qui suit (' + cL + ',' + next.n + ') : ', b: 1 }, '« ' + next.text + ' »'] }); },
      trad() { const rows = base.map(({ c, x }) => [c + ',' + (x.lab || x.n), ...V.map(id => { const y = (P[id] || []).find(z => z.c === c && z.x.n === x.n); return y ? (id === orig ? (y.x.orig || y.x.text) : y.x.text) : ''; })]);
        BL.push({ table: { head: ['v.', ...V.map(id => vers(id).short || vers(id).name)], rows, rtl: [false, orig === 'hebreu', false, false, false], first: 1, note: ['Sources : ', ...V.flatMap((id, i) => [(i ? ' ; ' : '') + vers(id).name, { fn: srcNote(id) }]), '.'] } }); },
      tc() { if (tcl.length) { BL.push({ p: ['Variantes relevées dans les témoins du texte', { fn: nt ? 'M. W. HOLMES (éd.), The Greek New Testament: SBL Edition, Atlanta, Society of Biblical Literature / Bellingham, Logos Bible Software, 2010, apparat critique.' : 'Westminster Leningrad Codex 4.20 (texte massorétique du Codex de Leningrad), indications ketiv / qeré.' }, ' :'] }); tcl.slice(0, 20).forEach(t => BL.push({ li: [t] })); }
        else BL.push({ p: ['Aucune variante significative relevée dans les données de l\'application.'] }); },
      ctx() { if (bi) { BL.push({ p: [{ t: 'Auteur et date. ', b: 1 }, bi.auteur || '', { fn: 'Synthèse établie pour l\'application d\'après les introductions de la Bible de Jérusalem et de la TOB.', key: 'bookinfo' }] }); if (bi.histoire) BL.push({ p: [{ t: 'Contexte et visée. ', b: 1 }, bi.histoire] }); } if (!used.has('lieux')) { used.add('lieux'); F.lieux(); } },
      pers() { const txt = norm(base.map(({ x }) => x.text).join(' ')); const here = (bi && bi.personnages || []).filter(p => p[0].split(/\s+et\s+|,\s*/).some(n => txt.includes(norm(n.split(' ')[0])))); if (here.length) BL.push({ li: [{ t: 'Personnages du livre présents ici : ', b: 1 }, here.map(p => p[0] + (p[1] ? ' (' + p[1] + ')' : '')).join(' ; ')] }); BL.push({ p: ['Personnages présents dans la péricope : ', PH('qui agit, qui parle, qui reçoit ? quels rôles (sujet, adjuvant, opposant, destinataire) ?')] }); },
      struct() { BL.push({ li: [{ t: 'Mots répétés : ', b: 1 }, top.map(([w, n]) => w + ' (' + n + ')').join(', ') || 'aucun'] }); BL.push({ li: [{ t: 'Inclusion possible (mots communs au premier et au dernier verset) : ', b: 1 }, incl.join(', ') || 'aucune'] }); BL.push({ p: ['Indices relevés automatiquement sur ' + vers(fr1).name + ' ; l\'outil « Structure littéraire » de l\'application permet de les vérifier sur le texte original.'] }); },
      par() { if (pr.length) pr.slice(0, 10).forEach(p => BL.push({ li: [{ t: p.titre + ' : ', b: 1 }, (p.refs.map(([bb, r, l]) => (l ? '≈ ' : '') + book(bb).abbr + ' ' + r).join(' ; ') + (p.trad ? ' — ' + TRADS[p.trad][2] : '') + (p.note ? '. ' + p.note : '')).replace(/\.\s*\./g, '.')] })); else BL.push({ p: ['Aucun parallèle répertorié dans la synopse de l\'application.'] }); },
      cit() { if (ci.length) ci.forEach(o => BL.push({ li: [citRef(o.nt) + ' cite ' + o.ot.map(citRef).join(' ; ') + (o.f ? ' (' + FOLLOW[o.f][0] + ')' : '') + (o.n ? '. ' + o.n : '')] })); else BL.push({ p: ['Aucune citation explicite de l\'Écriture répertoriée pour ce passage.'] }); },
      genre() { BL.push({ p: ['Le Concile invite à « prêter attention aux genres littéraires »', { fn: DV }, '.'] }); },
      lieux() { const L2 = []; if (A) { const ix = A.idx[bid] || {}; for (let c = c0; c <= cL; c++) (ix[c] || []).forEach(i => { const p = A.places[i]; if (p[6].some(r => { const [bb, cc, vv] = r.split('.'); return bb === bid && +cc >= c0 && +cc <= cL && (+cc > c0 || +vv >= firstN) && (+cc < cL || +vv <= lastN); }) && !L2.includes(p[0])) L2.push(p[0] + (p[7] && !/^autre nom|^à moins|^près/.test(p[7]) && !norm(p[0]).includes(norm(p[7]).slice(0, 5)) ? ' (aujourd\'hui ' + p[7] + ')' : '')); }); }
        BL.push({ li: [{ t: 'Lieux mentionnés dans la péricope : ', b: 1 }, L2.join(' ; ') || 'aucun lieu géolocalisé'] }); BL.push({ p: ['Le temps : ', PH('moment du récit, durée, rythme')] }); },
      comm() { (Lb.commentaires && Lb.commentaires.series || []).slice(0, 2).forEach(sr => BL.push({ li: [{ t: sr.titre + ' : ', b: 1 }, sr.items.slice(0, 2).join(' ')] })); }
    };
    const RULES = [[/delimit|unite rhetorique|unite du texte/, 'delim'], [/critique textuelle|etablir le texte|etablissement du texte|manuscrit/, 'tc'], [/traduction|lecture du texte|lecture de la bible|lire et relire|lire le texte/, 'trad'],
      [/genre/, 'genre'], [/structure|composition|parallelisme|chiasme|concentri|symetri|disposition/, 'struct'], [/vocabulaire|semantique|lexical|linguistique|isotopie|figurati|termes/, 'struct'], [/personnage|actant|acteur/, 'pers'], [/contexte historique|histor|social|sociolog|econom|milieu de vie/, 'ctx'], [/cadre|espace|lieux|geograph/, 'lieux'],
      [/sources|redaction|doublet|synopti|critique des traditions|courants de tradition|parallel/, 'par'], [/canon|intertext|citation|ancien testament|nouveau testament|midrash|targum|ensemble de l.ecriture/, 'cit'],
      [/commentaire/, 'comm']];
    const keyOf = (txt, guide) => { const n = norm(txt || ''); for (const [rx, k] of RULES) if (rx.test(n) && !(guide && (k === 'comm' || k === 'cit' || k === 'trad'))) return k; return null; };
    const fill = e => { let k = keyOf(e.t); if (!k) k = keyOf(e.g, true); if (!k || used.has(k)) return false; used.add(k); F[k](); if (k === 'par' && !used.has('cit') && ci.length) { used.add('cit'); F.cit(); } return true; };
    // Introduction
    BL.push({ h1: 'Introduction' });
    const ART = { analyse: 'l\'', approche: 'l\'', approches: 'les ', histoire: 'l\'', recours: 'le ', lecture: 'la ', lectio: 'la ', methode: 'la ' };
    const art = (ART[norm(M.nom.split(' ')[0])] || 'la ') + M.nom;
    BL.push({ p: ['Ce travail étudie ' + b.name + ' ' + ref + ' selon ' + art + '. ' + M.presentation, MREF ? { fn: MREF } : ''] });
    BL.push({ p: ['Quelle que soit l\'approche, l\'Église demande de rechercher le sens voulu par l\'auteur sacré, en tenant compte du contexte, de l\'unité de toute l\'Écriture et de la Tradition', { fn: DV }, '. ', PH('situer le passage, annoncer la problématique et le plan')] });
    if (meth === 'fat') {
      const S = {}; Lb.steps_fatcheoun.forEach(x => S[x.num] = x);
      const step = (num, h) => { const x = S[num]; BL.push({ h2: h }); if (x && x.resume) BL.push({ p: [{ t: 'Consigne : ', b: 1 }, { t: x.resume, i: 1 }] }); if (x) fill({ t: x.titre, g: x.resume }); BL.push({ p: [PH('rédiger cette section à partir de vos notes')] }); };
      BL.push({ p: [{ t: 'À mettre dans l\'introduction : ', b: 1 }, 'le passage, sa place dans le livre, l\'auteur, les destinataires, la date et le contexte (questions d\'introduction), la question centrale et le plan du travail.'] });
      if (bi) { used.add('ctx'); F.ctx(); }
      BL.push({ h1: 'Chapitre 1 : Le monde derrière le texte' });
      step('2', '1.1. Critique des sources'); step('3', '1.2. Critique rédactionnelle'); step('4', '1.3. Critique textuelle'); step('5', '1.4. Traduction');
      BL.push({ h1: 'Chapitre 2 : Le monde dans le texte' });
      step('6', '2.1. Délimitation de la péricope'); step('7', '2.2. Contexte littéraire'); step('8', '2.3. Genre littéraire'); step('9', '2.4. Structure de la péricope');
      step('10', '2.5. Analyse exégétique'); BL.push({ p: [{ t: 'Rappel du cours : ', b: 1 }, 'analyser une seule unité, en suivant les sous-parties de la structure (et non verset par verset).'] });
      step('11', '2.6. Conclusion théologique');
      BL.push({ h1: 'Conclusion générale' });
      BL.push({ p: [PH('reprendre les résultats, répondre à la question posée en introduction, ouvrir une perspective')] });
      BL.push({ p: [{ t: 'Remarque : ', b: 1 }, 'selon le cours du Dr Fatchéoun, la 3e partie (le monde devant le texte, l\'application) est laissée de côté dans ce travail.'] });
    } else {
    const R = M.full ? ['I', 'II', 'III'] : ['II', 'III', 'IV'];
    if (!M.full) {
      BL.push({ h1: 'I. Le texte' });
      BL.push({ h2: '1. Délimitation' }); used.add('delim'); F.delim(); BL.push({ p: [PH('justifier le début et la fin de l\'unité')] });
      BL.push({ h2: '2. Le texte en plusieurs traductions' }); used.add('trad'); F.trad();
    }
    BL.push({ h1: R[0] + '. ' + (M.full ? 'Les étapes de la ' + M.nom.replace(/ \(13 étapes\)/, '') : 'Application de la méthode : ' + M.court) });
    let sn = 0;
    M.etapes.forEach(e => {
      if (!M.full && /^lecture du texte$|^lecture de la bible$/i.test(e.t)) return;
      BL.push({ h2: (M.full ? e.n : ++sn) + '. ' + e.t });
      if (e.g) BL.push({ p: [{ t: 'Consigne : ', b: 1 }, { t: e.g, i: 1 }] });
      fill(e);
      BL.push({ p: [PH('appliquer cette étape au texte')] });
    });
    if (M.questions && M.questions.length) {
      BL.push({ h1: R[1] + '. Questions propres à la méthode' });
      M.questions.forEach(q => { BL.push({ li: [{ t: q, b: 1 }] }); BL.push({ p: [PH('réponse')] }); });
    }
    BL.push({ h1: (M.questions && M.questions.length ? R[2] : R[1]) + '. Interprétation et actualisation' });
    BL.push({ p: ['L\'interprétation tient compte du « contenu et de l\'unité de toute l\'Écriture », de la « Tradition vivante de toute l\'Église » et de « l\'analogie de la foi »', { fn: DV }, '. ', PH('dégager le message du texte pour aujourd\'hui')] });
    if (M.apports || M.limites) {
      BL.push({ h2: 'Apports et limites de la méthode' });
      if (M.apports) BL.push({ p: [{ t: 'Apports. ', b: 1 }, M.apports, MREF ? { fn: MREF } : ''] });
      if (M.limites) BL.push({ p: [{ t: 'Limites. ', b: 1 }, M.limites] });
    }
    BL.push({ h1: 'Conclusion' });
    BL.push({ p: [PH('reprendre les résultats obtenus par la méthode et ouvrir une perspective')] });
    }
    BL.push({ br: 1 });
    BL.push({ h1: 'Bibliographie' });
    BL.push({ h2: 'Sources' }); V.forEach(id => BL.push({ li: [srcNote(id) + '.'] }));
    BL.push({ h2: 'Documents du Magistère' });
    BL.push({ li: ['CONCILE ŒCUMÉNIQUE VATICAN II, Dei Verbum, Constitution dogmatique sur la Révélation divine (18 novembre 1965).'] });
    BL.push({ li: ['COMMISSION BIBLIQUE PONTIFICALE, L\'interprétation de la Bible dans l\'Église, Paris, Cerf, 1994.'] });
    BL.push({ h2: 'Commentaires et études' });
    BL.push({ li: [PH('ajouter les ouvrages consultés : NOM Prénom, Titre, Lieu, Éditeur, année')] });
    return { label: X.label, blocks: BL, titre: meth === 'fat' ? 'Exégèse de ' + b.abbr + ' ' + ref : 'Fiche d\'exégèse', sous: meth === 'fat' ? b.name + ' ' + ref : b.name + ' ' + ref + ' — ' + M.court };
  }
  // ---- mise au point d'une fiche : conseils (guidée / épurée) et notes personnelles du Labo
  const AIDRX = /^(Critères|Ces indices|Indices relevés|Questions pour guider|Consigne)/;
  const NOTEMAP = [[/lecture du texte|lecture de la bible/, 'step_0'], [/delimit|contexte litter|contexte immediat/, 'step_1'], [/critique textuelle|etabli|manuscrit/, 'step_2'], [/traduction/, 'step_3'],
    [/structure|composition|style|disposition|rhetori/, 'step_4'], [/genre/, 'step_5'], [/contexte du livre|histor|geograph|cultur|social|lieux|milieu/, 'step_6'], [/parallel|source|redaction|tradition|synopti/, 'step_7'],
    [/semanti|lexical|vocabulaire|mots/, 'step_8'], [/commentaire/, 'step_9'], [/explication des unites|exegese \(/, 'fat_exegese'], [/interpretation|theolog|hermeneut/, 'step_10'], [/actualisation|appropriation/, 'step_11']];
  function dossierNotes(L) {
    const seen = new Set(), out = [];
    [...(L ? L.steps : []), ...(L && L.steps_fatcheoun || [])].forEach(st => { const k = st.noteKey || 'step_' + st.num; if (seen.has(k)) return; seen.add(k); const t = store('note_' + k).trim(); if (t) out.push({ k, titre: st.titre, t }); });
    return out;
  }
  function ficheFinalize(R, opt, L) {
    const out = [], notes = opt.notes ? dossierNotes(L) : [], used = new Set();
    const isPH = sg => sg && typeof sg === 'object' && sg.ph;
    let qList = false, inNote = false;
    for (const B of R.blocks) {
      if (B.h1 || B.h2) {
        qList = false; inNote = false; out.push(B);
        const t = norm(B.h1 || B.h2);
        if (notes.length && !/^(introduction|conclusion|bibliographie)/.test(t.replace(/^[ivx\d]+\.\s*/, ''))) {
          const hit = NOTEMAP.find(([rx, k]) => rx.test(t) && !used.has(k) && notes.some(n => n.k === k));
          if (hit) { const n = notes.find(x => x.k === hit[1]); used.add(n.k); inNote = true; n.t.split(/\n+/).filter(x => x.trim()).forEach(x => out.push({ mine: [x.trim()] })); }
        }
        continue;
      }
      if (B.p) {
        const first = typeof B.p[0] === 'string' ? B.p[0] : (B.p[0] && B.p[0].t) || '';
        if (AIDRX.test(first)) {
          const k = B.p.findIndex(isPH), aid = k < 0 ? B.p : B.p.slice(0, k), rest = k < 0 ? [] : B.p.slice(k);
          if (opt.mode !== 'epure') out.push({ aid: aid.map(x => typeof x === 'object' && x.t && /^Consigne/.test(x.t) ? '' : x) });
          qList = /^Questions pour guider/.test(first);
          if (rest.length && !inNote) out.push({ p: rest });
          continue;
        }
        const P = inNote ? B.p.filter(x => !isPH(x)) : B.p;
        if (!P.some(x => (typeof x === 'string' ? x.trim() : x && (x.t || x.fn)))) continue;
        qList = false; out.push(Object.assign({}, B, { p: P })); continue;
      }
      if (B.li && qList) { if (opt.mode !== 'epure') out.push({ aid: ['• ', ...B.li] }); continue; }
      out.push(B);
    }
    const rest = notes.filter(n => !used.has(n.k)), free = opt.notes ? store('note_libre').trim() : '';
    if (rest.length || free) {
      const bi = out.findIndex(B => B.h1 === 'Bibliographie'), at = bi > 0 && out[bi - 1].br ? bi - 1 : bi < 0 ? out.length : bi;
      const add = [{ h1: 'Annexe : notes de travail' }];
      rest.forEach(n => { add.push({ h2: n.titre }); n.t.split(/\n+/).filter(x => x.trim()).forEach(x => add.push({ mine: [x.trim()] })); });
      if (free) { add.push({ h2: 'Notes libres' }); free.split(/\n+/).filter(x => x.trim()).forEach(x => add.push({ mine: [x.trim()] })); }
      out.splice(at, 0, ...add);
    }
    return Object.assign({}, R, { blocks: out, nNotes: used.size + rest.length + (free ? 1 : 0) });
  }
  // aperçu à l'écran de la fiche (même contenu que le Word)
  function fichePreview(R, T, opt) {
    const notes = []; let last = null;
    const segs = L => (Array.isArray(L) ? L : [L]).map(x => {
      if (typeof x === 'string') return x;
      if (x.fn) { const k = x.key || x.fn; notes.push(k === last ? 'Idem.' : x.fn); last = k; return el('sup', { class: 'fp-fn', text: notes.length }); }
      const e = el(x.b ? 'b' : 'span', { class: (x.i ? 'fp-i ' : '') + (x.ph ? 'fp-ph' : ''), text: x.t }); return e;
    });
    const box = el('div', { class: 'fp-doc' });
    box.append(el('div', { class: 'fp-title' }, T.etab ? el('div', { class: 'fp-small', text: T.etab.toUpperCase() }) : null, el('div', { class: 'fp-big', text: T.titre }), el('div', { class: 'fp-sub', text: T.sous }),
      T.auteur ? el('div', { class: 'fp-small', text: 'Présenté par : ' + T.auteur }) : null, T.prof ? el('div', { class: 'fp-small', text: 'Sous la direction de : ' + T.prof }) : null));
    const heads = R.blocks.filter(B => B.h1 || B.h2);
    const toc = () => el('div', { class: 'fp-toc' }, el('div', { class: 'fp-h1', text: opt.toc === 'fin' ? 'Table des matières' : 'Sommaire' }), heads.map(B => el('div', { class: B.h1 ? 'fp-t1' : 'fp-t2', text: B.h1 || B.h2 })));
    if (opt.toc === 'debut') box.append(toc());
    for (const B of R.blocks) {
      if (B.h1) box.append(el('div', { class: 'fp-h1', text: B.h1 }));
      else if (B.h2) box.append(el('div', { class: 'fp-h2', text: B.h2 }));
      else if (B.aid) box.append(el('div', { class: 'fp-aid' }, el('b', { text: 'Conseil — ' }), ...segs(B.aid)));
      else if (B.mine) box.append(el('div', { class: 'fp-p fp-mine' }, ...segs(B.mine)));
      else if (B.p) box.append(el('div', { class: 'fp-p' }, ...segs(B.p)));
      else if (B.li) box.append(el('div', { class: 'fp-li' }, '– ', ...segs(B.li)));
      else if (B.br) box.append(el('hr', { class: 'fp-br' }));
      else if (B.table) { const t = B.table; box.append(el('div', { class: 'fp-tw' }, el('table', { class: 'fp-tab' }, el('tr', null, t.head.map(h => el('th', { text: h }))), t.rows.slice(0, 6).map(r => el('tr', null, r.map((c, i) => el('td', { class: t.rtl && t.rtl[i] ? 'rtl' : '', text: c || '—' })))),
        t.rows.length > 6 ? el('tr', null, el('td', { colspan: t.head.length, class: 'muted', text: '… ' + (t.rows.length - 6) + ' autres versets dans le document Word' })) : null)), t.note ? el('div', { class: 'fp-p', style: 'text-indent:0;font-size:13px' }, ...segs(t.note)) : null); }
    }
    if (opt.toc === 'fin') box.append(toc());
    if (notes.length) box.append(el('div', { class: 'fp-notes' }, el('div', { class: 'fp-h2', text: 'Notes de bas de page' }), notes.map((n, i) => el('div', { class: 'fp-small', text: (i + 1) + '. ' + n }))));
    return box;
  }
  async function pageFiche(bid, ch, vr) {
    const cp = CURP.get();
    if (!bid && cp) { bid = cp.b; ch = cp.c; vr = cp.vr; }
    const b0 = book(bid) || book('lc');
    setTop('Fiche d\'exégèse (Word)', 'Un document prêt à compléter, à votre mesure', true);
    const v = view();
    const Lb = await ensureLabo().catch(() => null);
    const sel = el('select', { class: 'field' }, GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => el('option', { value: id, selected: id === b0.id, text: book(id).name })))));
    const chI = el('input', { class: 'field', type: 'number', min: 0, value: ch || 1, inputmode: 'numeric' }), vI = el('input', { class: 'field', value: vr || '', placeholder: 'ex. 13-35 (vide = chapitre entier)' });
    const f = (k, lab, ph) => { const i = el('input', { class: 'field', placeholder: ph || '' }); i.value = store('dossier_' + k); i.addEventListener('input', () => { store('dossier_' + k, i.value); tpState(); }); return el('div', null, el('div', { class: 'muted', text: lab }), i); };
    const ML = Lb ? ficheMethodsList(Lb) : [{ id: 'icma', nom: 'Plan ICMA classique' }];
    const mSel = el('select', { class: 'field' }), fams = {};
    ML.forEach(m => { const o = el('option', { value: m.id, text: m.nom }); if (m.fam) { (fams[m.fam] = fams[m.fam] || el('optgroup', { label: m.fam })).append(o); } else mSel.append(o); });
    Object.values(fams).forEach(g => mSel.append(g));
    mSel.value = ML.some(m => m.id === store('fiche_meth')) ? store('fiche_meth') : (ML.some(m => m.id === 'fat') ? 'fat' : 'icma');
    const mInfo = el('div', { class: 'fi-info' });
    const showInfo = () => { store('fiche_meth', mSel.value); const id = mSel.value; let t = '', when = '';
      if (id === 'icma') { t = 'Plan synthétique en trois parties : I. Le texte, II. Analyse littéraire, III. Interprétation.'; when = 'Le plus courant pour un devoir d\'exégèse.'; }
      else if (id === 'gen13') { t = Lb.steps.map(s => s.titre).join(' · '); when = 'Pour un travail complet, étape par étape (comme dans votre Labo).'; }
      else if (id === 'fat') { t = 'Introduction · Chapitre 1, le monde derrière le texte : sources, rédaction, critique textuelle, traduction · Chapitre 2, le monde dans le texte : délimitation, contexte littéraire, genre, structure, analyse exégétique d\'une unité, conclusion théologique · Conclusion générale (la 3e partie, le monde devant le texte, est laissée de côté).'; when = 'Le plan demandé par le Dr Fatchéoun pour le travail sur une péricope.'; }
      else { const [, fi, mi] = id.split(':'); const m = Lb.methodes[+fi].items[+mi]; t = m.presentation; when = m.etapes.length + ' étapes · ' + m.ref; }
      mInfo.innerHTML = ''; mInfo.append(el('div', { text: t }), when ? el('div', { class: 'fi-when', text: when }) : null); };
    mSel.addEventListener('change', showInfo); showInfo();
    // options
    const opt = { mode: store('fiche_mode') || 'guide', notes: store('fiche_notes') === '1', toc: store('fiche_toc') || 'fin', orig: store('fiche_orig') !== '0', vers: (store('fiche_vers') || '').split(',').filter(Boolean) };
    const seg = (key, items) => { const w = el('div', { class: 'seg fi-seg' }); const draw = () => { w.innerHTML = ''; items.forEach(([k, t, d]) => w.append(el('button', { class: 'btn' + (opt[key] === k ? ' primary' : ''), title: d || '', onclick: () => { opt[key] = k; store('fiche_' + key, k); draw(); } }, t))); }; draw(); return w; };
    const FRV = VERSIONS.filter(x => !['hebreu', 'septante', 'grec'].includes(x.id));
    if (!opt.vers.length) opt.vers = ['jerusalem', 'tob'];
    const vBox = el('div', { class: 'fi-chips' });
    const drawV = () => { vBox.innerHTML = ''; vBox.append(el('label', { class: 'chip' + (opt.orig ? ' on' : '') }, el('input', { type: 'checkbox', checked: opt.orig, onchange: e => { opt.orig = e.target.checked; store('fiche_orig', opt.orig ? '1' : '0'); drawV(); } }), 'Texte original'));
      FRV.forEach(x => vBox.append(el('label', { class: 'chip' + (opt.vers.includes(x.id) ? ' on' : '') }, el('input', { type: 'checkbox', checked: opt.vers.includes(x.id), onchange: e => {
        if (e.target.checked) { if (opt.vers.length >= 3) { e.target.checked = false; return toast('Trois traductions françaises au plus, pour que le tableau reste lisible.'); } opt.vers.push(x.id); } else { if (opt.vers.length === 1) { e.target.checked = true; return toast('Gardez au moins une traduction française.'); } opt.vers = opt.vers.filter(y => y !== x.id); }
        store('fiche_vers', opt.vers.join(',')); drawV(); } }), x.short || x.name))); };
    drawV();
    const nN = Lb ? dossierNotes(Lb).length : 0, dosP = store('note_passage').trim();
    const notesLab = el('label', { class: 'fi-check' }, el('input', { type: 'checkbox', checked: opt.notes && nN > 0, disabled: !nN, onchange: e => { opt.notes = e.target.checked; store('fiche_notes', opt.notes ? '1' : '0'); } }),
      el('span', null, el('b', { text: 'Intégrer mes notes du Labo' }), el('br'), el('span', { class: 'muted', style: 'font-size:13px', text: nN ? nN + ' étape(s) remplie(s)' + (dosP ? ' · dossier : ' + dosP : '') + '. Chaque note est placée dans la partie correspondante ; les autres vont en annexe.' : 'Votre Labo (Mon dossier) ne contient pas encore de notes.' })));
    const lay = (() => { const font = el('select', { class: 'field' }, ['Times New Roman', 'Garamond', 'Cambria'].map(x => el('option', { value: x, text: x })));
      const size = el('select', { class: 'field' }, [12, 11, 13].map(x => el('option', { value: x, text: x + ' pt' })));
      const line = el('select', { class: 'field' }, [['1.5', 'Interligne 1,5'], ['2', 'Interligne double'], ['1.15', 'Interligne 1,15']].map(([v, t]) => el('option', { value: v, text: t })));
      [[font, 'font'], [size, 'size'], [line, 'line']].forEach(([x, k]) => { const val = store('dossier_opt_' + k); if (val) x.value = val; x.addEventListener('change', () => store('dossier_opt_' + k, x.value)); });
      return el('div', { class: 'form-grid' }, el('div', null, el('div', { class: 'muted', text: 'Police' }), font), el('div', null, el('div', { class: 'muted', text: 'Taille' }), size), el('div', null, el('div', { class: 'muted', text: 'Interligne' }), line)); })();
    const TPK = ['etab', 'cycle', 'annee', 'cours', 'prof', 'auteur', 'lieu'];
    loadScript('data/icmalogo.js', () => window.BC_ICMALOGO).catch(() => {});
    if (!store('dossier_defaults')) { const M = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], d0 = new Date();
      const D0 = { etab: 'Institut Catholique Missionnaire d\'Abidjan', cycle: 'Premier cycle de théologie', annee: '1ère année', cours: 'Travail de recherche en Écriture sainte', prof: 'Dr Rémi Fatchéoun', lieu: 'Abidjan, ' + M[d0.getMonth()] + ' ' + d0.getFullYear() };
      Object.entries(D0).forEach(([k, x]) => { if (!store('dossier_' + k).trim()) store('dossier_' + k, x); }); store('dossier_defaults', '1'); }
    const tpInfo = el('span', { class: 'muted', style: 'font-size:13px' });
    const tpState = () => { const n = TPK.filter(k => store('dossier_' + k).trim()).length; tpInfo.textContent = n === TPK.length ? '✔ complète' : n + ' / ' + TPK.length + ' champs remplis'; };
    tpState();
    const status = el('div', { class: 'muted', style: 'margin-top:8px;min-height:20px' }), prevBox = el('div');
    const build = async () => {
      const R0 = await ficheBlocks(sel.value, +chI.value, vI.value.trim(), mSel.value, opt);
      const R = ficheFinalize(R0, opt, Lb);
      const Tt = {}; TPK.forEach(k => Tt[k] = store('dossier_' + k).trim()); Tt.titre = R.titre; Tt.sous = R.sous;
      return { R, Tt };
    };
    const fname = R => 'Fiche exegese - ' + R.label.replace(/[\\/:*?"<>|]/g, '_') + (mSel.value !== 'icma' ? ' - ' + ((ML.find(m => m.id === mSel.value) || {}).nom || '').split(' (')[0] : '') + '.docx';
    const gen = async () => {
      status.textContent = 'Préparation de la fiche…';
      try {
        const { R, Tt } = await build();
        const u8 = buildFicheDocx({ title: Tt, blocks: R.blocks, toc: opt.toc, font: store('dossier_opt_font') || 'Times New Roman', size: +(store('dossier_opt_size') || 12), line: +(store('dossier_opt_line') || 1.5) });
        saveBytes(fname(R), u8, DOCX);
        status.textContent = '✔ Fiche créée : ' + R.label + (R.nNotes ? ' — ' + R.nNotes + ' note(s) du Labo intégrée(s)' : '') + '.';
      } catch (e) { status.textContent = 'Impossible de préparer la fiche : vérifiez le livre, le chapitre et les versets.'; }
    };
    const preview = async () => {
      status.textContent = 'Préparation de l\'aperçu…'; prevBox.innerHTML = '';
      try {
        const { R, Tt } = await build(); status.textContent = '';
        prevBox.append(el('div', { class: 'card' }, el('div', { class: 'row', style: 'align-items:center;gap:8px;flex-wrap:wrap' }, el('div', { class: 'tt grow', text: 'Aperçu de la fiche' }),
          el('button', { class: 'btn primary sm', onclick: gen }, ico('fiche', 16), ' Télécharger'), el('button', { class: 'btn sm', onclick: () => { prevBox.innerHTML = ''; } }, 'Fermer')),
          el('div', { class: 'muted', style: 'font-size:13px;margin:4px 0 8px' }, 'En jaune : ce que vous devez rédiger. ', opt.mode === 'guide' ? 'En gris : les conseils, à effacer avant de rendre le travail. ' : '', opt.notes ? 'En vert : vos notes du Labo.' : ''),
          fichePreview(R, Tt, opt)));
        scrollToEl(prevBox, 70);
      } catch (e) { status.textContent = 'Impossible de préparer l\'aperçu : vérifiez le livre, le chapitre et les versets.'; }
    };
    const step = (n, title, ...kids) => el('div', { class: 'card fi-step' }, el('div', { class: 'fi-sh' }, el('span', { class: 'fi-n', text: n }), el('span', { class: 'tt', text: title })), ...kids);
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'En quatre étapes, l\'application prépare un document Word propre à votre passage : texte et traductions, variantes, structure, parallèles, citations et lieux sont déjà placés au bon endroit. Vous n\'avez plus qu\'à rédiger les parties signalées en jaune.' })),
      step('1', 'Le passage', el('div', { class: 'form-grid' }, el('div', null, el('div', { class: 'muted', text: 'Livre' }), sel), el('div', null, el('div', { class: 'muted', text: 'Chapitre' }), chI), el('div', null, el('div', { class: 'muted', text: 'Versets' }), vI)),
        cp ? el('div', { class: 'muted', style: 'font-size:13px;margin-top:6px', text: 'Rempli avec votre passage en cours (' + cp.label + ').' }) : null),
      step('2', 'La méthode', mSel, mInfo),
      step('3', 'Les options',
        el('div', { class: 'label', text: 'TYPE DE FICHE' }), seg('mode', [['guide', 'Guidée', 'Avec des conseils et des questions pour vous aider'], ['epure', 'Épurée', 'Le plan seul, sans conseils']]),
        el('div', { class: 'muted', style: 'font-size:13px;margin-top:4px', text: 'Guidée : des conseils en gris (consignes, critères, questions) vous aident à rédiger ; effacez-les ensuite. Épurée : le plan et les données seulement.' }),
        el('div', { class: 'label', text: 'MES NOTES' }), notesLab,
        el('div', { class: 'label', text: 'TRADUCTIONS DANS LE TABLEAU' }), vBox,
        el('div', { class: 'label', text: 'SOMMAIRE' }), seg('toc', [['fin', 'À la fin'], ['debut', 'Au début'], ['non', 'Aucun']]),
        el('div', { class: 'label', text: 'MISE EN PAGE' }), lay),
      step('4', 'La page de titre', el('div', { class: 'row', style: 'gap:6px;align-items:center;margin-bottom:6px' }, tpInfo, el('span', { class: 'muted', style: 'font-size:13px', text: '· enregistrée pour vos prochaines fiches' })),
        el('div', { class: 'form-grid' }, f('auteur', 'Étudiant (NOM et prénoms)', 'ex. KOFFI Fatto Toussaint'), f('prof', 'Directeur (Dr ou Prof.)', 'ex. Dr Rémi Fatchéoun'), f('cours', 'Nature du travail', 'ex. Travail de recherche en Écriture sainte')),
        el('div', { class: 'form-grid', style: 'margin-top:6px' }, f('etab', 'Établissement', 'ex. Institut Catholique Missionnaire d\'Abidjan'), f('cycle', 'Cycle', 'ex. Premier cycle de théologie'), f('annee', 'Année', 'ex. 1ère année')),
        el('div', { style: 'margin-top:6px' }, f('lieu', 'Lieu et date', 'ex. Abidjan, novembre 2026'))),
      el('div', { class: 'fi-actions' }, el('button', { class: 'btn', onclick: preview }, ico('read', 18), ' Aperçu'), el('button', { class: 'btn primary', onclick: gen }, ico('fiche', 18), ' Télécharger la fiche Word')),
      status, prevBox,
      el('div', { class: 'muted', style: 'margin-top:10px;font-size:13px', text: 'Présentation selon les Normes communes de rédaction de l\'ICMA (2026) : page de couverture (institut en petites capitales 17, cycle et année en 14, titre encadré en majuscules 16, étudiant à gauche et directeur à droite, lieu et date en bas) ; marges 2,5 cm (gauche 3 cm) ; Times New Roman 12, interligne 1,5, retrait 1 cm, texte justifié ; titres en majuscules gras centrés 16, sous-titres 1.1 en gras 14 ; notes en 10, numérotation continue ; « Idem » puis « Ibidem » pour une même source répétée ; pas de « Cf. » devant les documents du Magistère.' }));
  }
  // ================================================================ PARCOURS SIMPLIFIÉ : ÉTUDIER UN PASSAGE, CENTRE DU PASSAGE, PAS À PAS, COURS, TRADITION, THÈMES, MISE À JOUR
  const APP_BUILD = Math.max(20261222, window.BC_OV_BUILD || 0); // édition interne (la version affichée reste 1.0)
  const UPD_URL = 'https://raw.githubusercontent.com/perenoster-wq/KFT/bible-comparee/maj.json';
  const pLabel = r => book(r.b).abbr + ' ' + r.c + (r.vr ? ',' + r.vr : '');
  const pRoute = r => '#/p/' + r.b + '/' + r.c + '/' + (r.vr || '');
  function passPicker(onPick, init) {
    const cp = init || CURP.get();
    const b0 = cp ? book(cp.b) : book('lc');
    const sel = el('select', { class: 'field' }, GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => el('option', { value: id, selected: id === b0.id, text: book(id).name })))));
    const chI = el('input', { class: 'field', type: 'number', min: 1, value: cp ? cp.c : 15, inputmode: 'numeric' });
    const vI = el('input', { class: 'field', value: cp ? (cp.vr || '') : '11-32', placeholder: 'ex. 11-32 (vide = tout le chapitre)' });
    const refI = el('input', { class: 'field', placeholder: 'ou tapez directement : Lc 15,11-32' });
    const goBtn = () => {
      const t = refI.value.trim();
      if (t) { const pr = parseBibleRef(t); if (!pr) return toast('Référence non reconnue. Exemple : Lc 15,11-32'); return onPick(curpFromRef(pr)); }
      const b = book(sel.value), c = parseInt(chI.value, 10) || 1, vr = vI.value.trim().replace(/\s+/g, '');
      onPick({ b: b.id, c, vr, label: b.abbr + ' ' + c + (vr ? ',' + vr : '') });
    };
    refI.addEventListener('keydown', e => { if (e.key === 'Enter') goBtn(); });
    return el('div', { class: 'card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'MA PÉRICOPE (LE PASSAGE À ÉTUDIER)' }), refI,
      el('div', { class: 'form-grid', style: 'margin-top:8px' }, el('div', null, el('div', { class: 'muted', text: 'Livre' }), sel), el('div', null, el('div', { class: 'muted', text: 'Chapitre' }), chI), el('div', null, el('div', { class: 'muted', text: 'Versets' }), vI)),
      el('button', { class: 'btn primary', style: 'margin-top:10px;width:100%;height:46px;font-size:16px', onclick: goBtn }, 'Continuer ›'));
  }
  function pageEtudier(bid) {
    setTop('Étudier un passage', 'Choisissez votre péricope', true);
    const v = view(), cp = CURP.get();
    const init = bid && book(bid) ? { b: bid, c: 1, vr: '' } : null;
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'Une péricope est un passage qui forme un tout (un récit, un discours, une parabole…). Indiquez-la ci-dessous : l\'application vous proposera ensuite tout ce que vous pouvez faire avec elle, et un guide pas à pas si vous débutez.' })),
      passPicker(r => { CURP.set(r); go(pRoute(r)); }, init));
    if (cp && !init) v.append(el('button', { class: 'resume', onclick: () => go(pRoute(cp)) }, el('span', { class: 'grow' }, el('div', { class: 'muted', style: 'font-size:12px', text: 'REPRENDRE' }), el('b', { text: book(cp.b).name + ' ' + cp.c + (cp.vr ? ',' + cp.vr : '') })), '›'));
    v.append(el('button', { class: 'big-act', onclick: () => go('#/themes') }, el('span', { class: 'big-ic' }, ico('themes', 30)), el('span', { class: 'grow' }, el('b', { text: 'Je n\'ai pas encore de passage' }), el('span', { text: 'Cherchez par thème : pardon, prière, pauvres, Esprit Saint…' })), el('span', { class: 'chev', text: '›' })));
  }
  const HUBT = [
    ['Lire et comparer', [['read', 'Lire le texte', 'Dans la traduction de votre choix', 'read'], ['exegese', 'Comparer les traductions', 'Toutes les versions verset par verset, et l\'hébreu ou le grec', 'exegese']]],
    ['La Tradition et l\'Église (comme Clerus)', [['peres', 'Les Pères de l\'Église', 'Ce que les Pères et docteurs ont dit de ces versets', 'peres'], ['docs', 'Documents, homélies, articles', 'Catéchisme, documents officiels, homélies et messages des papes, articles', 'eglise']]],
    ['Le monde derrière le texte', [['critique', 'Critique textuelle', 'Les variantes des manuscrits et les fautes des copistes', 'critique'], ['crlit', 'Critique des sources', 'Doublets, tensions, vocabulaire', 'm/litteraire'], ['crred', 'Critique rédactionnelle', 'Comment l\'auteur utilise ses sources', 'm/redaction'], ['genres', 'Genre littéraire (formes)', 'Quel type de texte ? quelles formules ?', 'm/formes'], ['crhist', 'Contexte historique', 'Auteur, date, lieux, personnages', 'm/historique'], ['crtrad', 'Traditions', 'Motifs et traditions reprises', 'm/traditions']]],
    ['Le monde dans le texte', [['structure', 'Délimitation et structure', 'Répétitions, plan, parallélismes, chiasmes', 'structure'], ['crnarr', 'Analyse narrative', 'Cadre, temps, personnages, intrigue', 'm/narrative'], ['crrhet', 'Analyse rhétorique', 'Composition et argumentation', 'm/rhetorique'], ['lexique', 'Les mots-clés', 'Le sens des mots hébreux ou grecs', 't/lexique'], ['intertexte', 'Intertextualité', 'Citations, allusions, textes parallèles', 't/intertexte'], ['synopse', 'Synopse', 'Les textes parallèles côte à côte', 'synopse'], ['atlas', 'Carte', 'Les lieux du passage', 'atlas']]],
    ['Rédiger mon travail', [['labo', 'Mon dossier', 'Mes notes, étape par étape', 'labo'], ['fiche', 'Ma fiche Word', 'Un document aux normes ICMA, prêt à compléter', 'fiche']]]];
  function goTool(k, r) {
    CURP.set(r);
    if (k === 'peres') return go('#/peres/' + r.b + '/' + r.c + '/' + (r.vr || ''));
    if (k === 'eglise') return go('#/eglise/' + r.b + '/' + r.c + '/' + (r.vr || ''));
    if (k.startsWith('m/') || k.startsWith('t/')) return go('#/' + k + '/' + r.b + '/' + r.c + '/' + (r.vr || ''));
    goCurp(k, r);
  }
  async function pageHub(bid, c, vr) {
    const b = book(bid); if (!b) return go('#/etudier');
    const r = { b: bid, c: parseInt(c, 10) || 1, vr: vr || '', label: '' }; r.label = pLabel(r); CURP.set(r);
    setTop(b.name + ' ' + r.c + (r.vr ? ',' + r.vr : ''), 'Que voulez-vous faire ?', true);
    const v = view();
    const txt = el('div', { class: 'passage-txt' }, el('div', { class: 'muted', text: 'Chargement du texte…' }));
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'row', style: 'align-items:center;gap:8px' }, el('div', { class: 'tt grow', text: b.name + ' ' + r.c + (r.vr ? ',' + r.vr : '') }), el('button', { class: 'btn sm', onclick: () => go('#/etudier') }, 'Changer')), txt));
    v.append(el('button', { class: 'big-act', onclick: () => go('#/pas/' + bid + '/' + r.c + '/' + (r.vr || '') + '/' + (store('pas_i') || 0)) },
      el('span', { class: 'big-ic' }, ico('parcours', 30)), el('span', { class: 'grow' }, el('b', { text: labDone() ? 'Continuer mon exégèse pas à pas' : 'Faire mon exégèse pas à pas' }), el('span', { text: 'Recommandé si vous débutez : les étapes de 0 à 12 selon le plan du Dr Fatchéoun, avec à chaque étape l\'explication, les outils et vos notes.' })), el('span', { class: 'chev', text: '›' })));
    const tile = (ic, t, sub, fn) => el('button', { class: 'tile', onclick: fn }, icoC(ic, 26), el('b', { text: t }), el('span', { text: sub }));
    v.append(el('div', { class: 'tiles' },
      tile('exegese', 'Lire et comparer', 'Les traductions, l\'hébreu, le grec', () => goTool('exegese', r)),
      tile('peres', 'Les Pères', 'Ce qu\'ils ont dit de ces versets', () => goTool('peres', r)),
      tile('docs', 'L\'Église', 'Catéchisme, documents, homélies', () => goTool('eglise', r)),
      tile('glossaire2', 'Documents du livre', 'Introduction, commentaires, articles', () => go('#/dossier/' + bid))));
    v.append(el('div', { class: 'row', style: 'gap:8px;margin:10px 0' }, el('button', { class: 'btn', style: 'flex:1;height:44px', onclick: () => goTool('labo', r) }, ico('labo', 18), ' Mon dossier'), el('button', { class: 'btn', style: 'flex:1;height:44px', onclick: () => goTool('fiche', r) }, ico('fiche', 18), ' Ma fiche Word')));
    v.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Tous les outils' }), el('div', { class: 'rs', text: 'Critiques, structure, analyse narrative, mots-clés, intertextualité, synopse, carte…' })), bd => {
      HUBT.filter(([g]) => /monde/i.test(g)).forEach(([g, items]) => {
        bd.append(el('div', { class: 'fam-h', text: g.toUpperCase() }));
        bd.append(el('div', { class: 'hub-grid' }, items.map(([ic, t, s2, k]) => el('button', { class: 'hub-item', onclick: () => goTool(k, r) }, icoC(ic, 22), el('span', { class: 'grow' }, el('b', { text: t }), el('span', { text: s2 }))))));
      });
      bd.append(el('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap;margin-top:10px' }, el('button', { class: 'btn sm', onclick: () => go('#/intro/' + bid) }, ico('glossaire2', 16), ' Introduction au livre'), el('button', { class: 'btn sm', onclick: () => go('#/cours') }, ico('cours', 16), ' Le cours d\'exégèse')));
    }, false));
    try {
      const vid = stat(store('readver'), bid) ? store('readver') : (stat('jerusalem', bid) ? 'jerusalem' : VERSIONS.find(x => stat(x.id, bid)).id);
      await ensureBook(vid, bid);
      const P = passageVerses(vid, bid, r.c + (r.vr ? ',' + r.vr : '')) || [];
      txt.innerHTML = '';
      if (!P.length) { txt.append(el('div', { class: 'muted', text: 'Passage introuvable : vérifiez le chapitre et les versets.' })); return; }
      const show = n => { txt.innerHTML = ''; P.slice(0, n).forEach(({ c: cc, x }) => txt.append(el('div', { class: 'pv' }, el('sup', { text: (P[0].c !== cc ? cc + ',' : '') + (x.lab || x.n) + ' ' }), x.text))); if (n < P.length) txt.append(el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => show(P.length) }, 'Afficher tout le passage (' + P.length + ' versets)')); txt.append(el('div', { class: 'muted', style: 'font-size:12px;margin-top:6px', text: version(vid).name })); };
      show(P.length > 6 ? 5 : P.length);
    } catch (e) { txt.innerHTML = ''; txt.append(el('div', { class: 'muted', text: 'Texte indisponible.' })); }
  }
  // ---- Documents par livre et par étape du travail exégétique
  const DSTEP = [
    { n: 0, t: 'Choisir et lire le passage', k: ['p'], c: 9, fr: 'plan', en: 'structure outline' },
    { n: 1, t: 'Questions d\'introduction', k: ['d', 'f', 'q'], bi: 1, c: 9, fr: 'introduction auteur date', en: 'introduction authorship date' },
    { n: 2, t: 'Critique des sources', k: ['f'], c: 4, fr: 'sources composition', en: 'sources composition' },
    { n: 3, t: 'Critique rédactionnelle', k: ['f', 'd', 'q'], c: 4, fr: 'rédaction', en: 'redaction' },
    { n: 4, t: 'Critique textuelle', k: ['t'], c: 3, fr: 'critique textuelle', en: 'textual criticism', tc: 1 },
    { n: 5, t: 'Traduction', k: ['t'], c: 3, fr: 'traduction', en: 'translation philology' },
    { n: 6, t: 'Délimitation', k: ['p'], c: 6, fr: 'structure délimitation', en: 'structure' },
    { n: 7, t: 'Contexte littéraire', k: ['p'], c: 6, fr: 'composition plan', en: 'literary context' },
    { n: 8, t: 'Genre littéraire', k: ['g'], c: 5, fr: 'genre littéraire', en: 'genre form criticism' },
    { n: 9, t: 'Structure', k: ['p', 'm'], c: 6, fr: 'structure', en: 'literary structure' },
    { n: 10, t: 'Analyse exégétique', k: ['th', 'm'], c: 6, fr: 'exégèse', en: 'exegesis' },
    { n: 11, t: 'Conclusion théologique', k: ['th', 'r'], c: 9, fr: 'théologie', en: 'theology', eg: 1 },
    { n: 12, t: 'Le monde devant le texte', k: ['r', 'th'], c: 1, fr: 'réception lecture', en: 'reception history', eg: 1 }];
  const LIVLAB = { p: 'Plan du livre', g: 'Genres et formes', f: 'Formation et sources', d: 'Auteur, date, milieu', t: 'Histoire du texte', q: 'Questions disputées', th: 'Thèmes théologiques', m: 'Ce que donnent les méthodes', r: 'Réception (NT, Pères, liturgie)' };
  const linkBtn = (t, u, note) => el('a', { class: 'doc-link', href: '#', onclick: e => { e.preventDefault(); openUrl(u); } }, el('b', { text: t }), note ? el('span', { text: note }) : null);
  function stepDocsBody(bid, n, bd) {
    const b = book(bid); const S = DSTEP.find(x => x.n === +n) || DSTEP[0];
    const X = (window.BC_LIVRES || {})[bid] || {}; const BI = (window.BC_BOOKINFO || {})[bid];
    const nm = b.name.replace(/^(Le livre d[e'u]s?\s*|L'évangile selon |La lettre aux |La première lettre aux |La deuxième lettre aux |Les? )/i, '').replace(/^saint /, '');
    // 1. Ce que dit l'introduction du livre
    const box = el('div', { class: 'doc-sec' }, el('div', { class: 'doc-h', text: '1. Ce qu\'il faut savoir sur ' + b.name + ' pour cette étape' }));
    let any = false;
    if (S.bi && BI) { box.append(el('div', { class: 'tcg' }, el('b', { text: 'Auteur et date : ' }), BI.auteur || ''), el('div', { class: 'tcg' }, el('b', { text: 'Contexte historique : ' }), BI.histoire || '')); any = true; }
    S.k.forEach(k => { if (X[k] && X[k].length) { box.append(el('div', { class: 'muted', style: 'font-size:12px;margin-top:6px;letter-spacing:.5px', text: LIVLAB[k].toUpperCase() }), bullets(X[k])); any = true; } });
    if (!any) box.append(el('div', { class: 'muted', text: 'Voyez l\'introduction au livre dans votre Bible (BJ ou TOB).' }));
    box.append(el('div', { class: 'muted', style: 'font-size:12px;margin-top:6px', text: 'Synthèse de l\'application d\'après les introductions de référence. À compléter et vérifier par l\'introduction et les notes de votre Bible (BJ, TOB) et par un commentaire.' }));
    box.append(el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => go('#/intro/' + bid) }, ico('glossaire2', 16), ' Toute l\'introduction au livre'));
    bd.append(box);
    // 2. Le cours
    bd.append(el('div', { class: 'doc-sec' }, el('div', { class: 'doc-h', text: '2. Ce que dit le cours' }),
      el('button', { class: 'btn sm', onclick: () => go('#/cours/' + S.c) }, ico('cours', 16), ' Ouvrir le chapitre du cours sur cette étape'),
      el('button', { class: 'btn sm', style: 'margin-left:6px', onclick: () => go('#/cours/9') }, ico('cours', 16), ' Le plan du professeur')));
    // 3. Commentaires
    const list = ((window.BC_BIBLIO || {}).B || {})[bid] || [];
    const wc = t => 'https://search.worldcat.org/search?q=' + encodeURIComponent(t.split(',').slice(0, 2).join(' '));
    const sec3 = el('div', { class: 'doc-sec' }, el('div', { class: 'doc-h', text: '3. Les commentaires à consulter (bibliothèque)' }));
    if (list.length) list.forEach(t => sec3.append(linkBtn(t, wc(t), 'Trouver dans une bibliothèque (WorldCat)')));
    else sec3.append(el('div', { class: 'muted', text: 'Voyez la bibliographie du cours.' }));
    sec3.append(el('div', { class: 'muted', style: 'font-size:12px;margin-top:4px', text: 'Dans chaque commentaire, cherchez la section qui porte sur votre passage, et pour cette étape : ' + ({ 4: 'les notes textuelles (« Notes », « Textual notes »).', 5: 'la traduction commentée.', 2: 'l\'introduction (composition, sources).', 3: 'l\'introduction (composition, rédaction) et la section « Form/Structure/Setting ».', 8: 'la section « Form/Structure/Setting » ou « Genre ».', 9: 'la section « Form/Structure/Setting » ou « Structure ».', 10: 'le commentaire verset par verset (« Comment »).', 11: 'la section « Explanation » ou « Théologie ».' }[S.n] || 'l\'introduction.') }));
    bd.append(sec3);
    // 4. En ligne
    const q = '"' + nm + '" ' + S.fr, qen = (b.sef || b.en || nm) + ' ' + S.en;
    const sec4 = el('div', { class: 'doc-sec' }, el('div', { class: 'doc-h', text: '4. Articles en ligne (accès libre)' }),
      linkBtn('Google Scholar (français)', 'https://scholar.google.com/scholar?hl=fr&q=' + encodeURIComponent(q), 'Articles et livres savants : « ' + q + ' »'),
      linkBtn('Google Scholar (anglais)', 'https://scholar.google.com/scholar?hl=fr&q=' + encodeURIComponent(qen), 'La plupart des études sont en anglais : « ' + qen + ' »'),
      linkBtn('Persée', 'https://www.persee.fr/search?q=' + encodeURIComponent(nm + ' ' + S.fr), 'Revues françaises numérisées (Revue biblique, Revue des sciences religieuses…)'),
      linkBtn('OpenEdition', 'https://search.openedition.org/results?q=' + encodeURIComponent(nm + ' ' + S.fr), 'Revues et livres en libre accès'),
      linkBtn('Cairn', 'https://www.google.com/search?q=' + encodeURIComponent('site:cairn.info ' + q), 'Revues de théologie (NRT, Études théologiques et religieuses…)'));
    if (S.tc) {
      if (b.testament === 'AT') sec4.append(linkBtn('Manuscrits de la mer Morte', 'https://www.deadseascrolls.org.il/explore-the-archive', 'Les fragments de Qumrân (bibliothèque numérique Leon Levy)'));
      else sec4.append(linkBtn('Manuscrits du Nouveau Testament (NT.VMR)', 'https://ntvmr.uni-muenster.de/', 'Institut de Münster : images et transcriptions des manuscrits'), linkBtn('CSNTM', 'https://manuscripts.csntm.org/', 'Photographies de manuscrits grecs'));
    }
    if (S.eg) sec4.append(el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => go('#/eglise') }, ico('docs', 16), ' Documents de l\'Église et homélies'));
    sec4.append(linkBtn('L\'interprétation de la Bible dans l\'Église (1993)', 'https://www.vatican.va/content/romancuria/fr/pontificie-commissioni/pontificia-commissione-biblica/documenti.html', 'Commission biblique pontificale : les méthodes et approches'));
    sec4.append(el('div', { class: 'muted', style: 'font-size:12px;margin-top:4px', text: 'Ces liens ouvrent une recherche (Internet) : lisez l\'article trouvé avant de le citer, et ne citez que ce que vous avez consulté.' }));
    bd.append(sec4);
  }
  async function stepDocs(bid, n) {
    await Promise.all([loadLivres(), loadBookInfo(), loadScript('data/biblio.js', () => window.BC_BIBLIO)]);
    const b = book(bid); const S = DSTEP.find(x => x.n === +n) || DSTEP[0];
    return acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: '📚 Documents pour cette étape' }), el('div', { class: 'muted', style: 'font-size:12px', text: b.name + ' — ' + S.t })), bd => stepDocsBody(bid, n, bd), false);
  }
  async function pageDossier(bid, n) {
    const b = book(bid) || book('ne');
    await Promise.all([loadLivres(), loadBookInfo(), loadScript('data/biblio.js', () => window.BC_BIBLIO)]);
    setTop('Documents du livre', b.name, true);
    const v = view();
    const sel = el('select', { class: 'field', onchange: e => go('#/dossier/' + e.target.value) }, GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => el('option', { value: id, selected: id === b.id, text: book(id).name })))));
    v.append(el('div', { class: 'card' }, el('div', { class: 'muted', text: 'Livre' }), sel, el('div', { class: 'p', style: 'margin-top:8px', text: 'Pour chaque étape du travail : ce qu\'il faut savoir sur le livre, le chapitre du cours, les commentaires à consulter et les articles en ligne. Touchez une étape pour l\'ouvrir.' })));
    DSTEP.forEach(S => v.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: S.n + '. ' + S.t })), bd => stepDocsBody(b.id, S.n, bd), n != null && +n === S.n)));
  }
  // ---- exégèse pas à pas (plan du Dr Fatchéoun)
  const PASTOOLS = { 0: [['read', 'Lire le texte', 'read'], ['exegese', 'Comparer les traductions', 'exegese']], 1: [['glossaire2', 'Introduction au livre', 'intro'], ['crhist', 'Contexte historique', 'm/historique']],
    2: [['crlit', 'Critique des sources', 'm/litteraire'], ['crtrad', 'Traditions', 'm/traditions']], 3: [['crred', 'Critique rédactionnelle', 'm/redaction'], ['synopse', 'Synopse', 'synopse']],
    4: [['critique', 'Critique textuelle', 'critique'], ['fautes', 'Les fautes des copistes', 'fautes'], ['criteres', 'Choisir entre deux leçons', 'criteres']], 5: [['exegese', 'Comparer les traductions', 'exegese']],
    6: [['structure', 'Répétitions et coupures', 'structure'], ['contexte', 'Avant et après le passage', 't/contexte']], 7: [['contexte', 'Le contexte littéraire', 't/contexte'], ['glossaire2', 'Plan du livre', 'intro']],
    8: [['genres', 'Critique des formes', 'm/formes'], ['genres', 'Fiches des genres', 'genres']], 9: [['structure', 'Structure', 'structure'], ['crnarr', 'Analyse narrative', 'm/narrative'], ['crrhet', 'Analyse rhétorique', 'm/rhetorique']],
    10: [['lexique', 'Mots-clés', 't/lexique'], ['grammaire', 'Grammaire', 't/grammaire'], ['intertexte', 'Intertextualité', 't/intertexte'], ['peres', 'Les Pères de l\'Église', 'peres']],
    11: [['actualisation', 'Conclusion théologique', 't/actualisation'], ['peres', 'Les Pères de l\'Église', 'peres'], ['docs', 'Documents de l\'Église sur ce passage', 'eglise']], 12: [['actualisation', 'Monde devant le texte', 't/actualisation'], ['docs', 'Homélies et documents', 'eglise']] };
  function labDone() { try { return (window.BC_LABO && BC_LABO.steps_fatcheoun || []).some(s => store('note_' + s.noteKey).trim()); } catch (e) { return false; } }
  async function pagePas(bid, c, vr, i) {
    const L = await ensureLabo(); const S = L.steps_fatcheoun; i = Math.max(0, Math.min(S.length - 1, parseInt(i, 10) || 0)); store('pas_i', i);
    const b = book(bid); if (!b) return go('#/etudier');
    const r = { b: bid, c: parseInt(c, 10) || 1, vr: vr || '' }; r.label = pLabel(r); CURP.set(r);
    if (!store('note_passage').trim()) store('note_passage', r.label);
    store('method', 'fat');
    const st = S[i];
    setTop('Pas à pas — ' + r.label, 'Étape ' + st.num + ' sur ' + (S.length - 1), true);
    const v = view(); const base = '#/pas/' + bid + '/' + r.c + '/' + (r.vr || '') + '/';
    v.append(el('div', { class: 'progress', style: 'margin:4px 0 10px' }, el('div', { class: 'progress-in', style: 'width:' + Math.round((i + 1) * 100 / S.length) + '%' })));
    v.append(el('div', { class: 'steps-dots' }, S.map((s, k) => el('button', { class: 'sdot' + (k === i ? ' on' : '') + (store('note_' + s.noteKey).trim() ? ' ok' : ''), title: s.titre, onclick: () => go(base + k) }, String(k)))));
    v.append(el('div', { class: 'muted', style: 'font-size:12px;letter-spacing:1px;margin-top:10px', text: (st.partie || '').toUpperCase() }));
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'tt', style: 'font-size:20px', text: st.num + '. ' + st.titre }), el('div', { class: 'p', style: 'margin-top:6px', text: st.resume })));
    const first = st.sections[0];
    if (first) v.append(el('div', { class: 'card' }, el('div', { class: 'label', style: 'margin-top:0', text: first.titre.toUpperCase() }), bullets(first.items)));
    if (st.sections.length > 1) v.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Toute la consigne de cette étape' }), el('div', { class: 'rs', text: st.sections.slice(1).map(s => s.titre).join(' · ') })), bd => st.sections.slice(1).forEach(s => bd.append(el('div', { class: 'label', text: s.titre.toUpperCase() }), bullets(s.items))), false));
    const T = PASTOOLS[i] || [];
    if (T.length) v.append(el('div', { class: 'label', text: 'LES OUTILS POUR ' + r.label.toUpperCase() }), el('div', { class: 'hub-grid' }, T.map(([ic, t, k]) => el('button', { class: 'hub-item', onclick: () => { if (k === 'intro') go('#/intro/' + bid); else if (k === 'fautes' || k === 'criteres' || k === 'genres') go('#/' + k); else goTool(k, r); } }, icoC(ic, 20), el('span', { class: 'grow' }, el('b', { text: t }))))));
    try { v.append(await stepDocs(bid, st.num)); } catch (e) {}
    v.append(el('div', { class: 'card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'MES NOTES POUR CETTE ÉTAPE' }), noteBox(st.noteKey, 'Écrivez ici vos observations et vos idées (enregistrement automatique)…', 7)));
    v.append(el('div', { class: 'row', style: 'gap:8px;margin:10px 0 4px' }, i > 0 ? el('button', { class: 'btn', style: 'flex:1;height:46px', onclick: () => go(base + (i - 1)) }, '‹ Étape précédente') : null,
      i < S.length - 1 ? el('button', { class: 'btn primary', style: 'flex:1;height:46px', onclick: () => go(base + (i + 1)) }, 'Étape suivante ›') : el('button', { class: 'btn primary', style: 'flex:1;height:46px', onclick: () => { store('fiche_notes', '1'); goCurp('fiche', r); } }, ico('fiche', 16), ' Créer ma fiche Word')));
    v.append(el('div', { class: 'muted', style: 'font-size:12px;margin:8px 0', text: 'Vos notes sont aussi dans « Mon dossier » (méthode Dr Fatchéoun) et passent dans la fiche Word. Le cours : « ce ne sont pas tous ces éléments que vous allez trouver dans chaque texte » : si une étape ne donne rien pour votre passage, notez-le simplement et passez.' }));
  }
  // ---- le cours d'exégèse (leçons)
  function loadCours() { return window.BC_COURS ? Promise.resolve(BC_COURS) : loadScript('data/cours.js', () => window.BC_COURS).then(() => window.BC_COURS || []); }
  const COURSX = { '2': [['histoire', 'Pour aller plus loin : l\'histoire de l\'exégèse', 'histoire']], '3': [['fautes', 'Les fautes des copistes (avec exemples)', 'fautes'], ['criteres', 'Choisir entre deux leçons', 'criteres']], '5': [['genres', 'Fiches des genres littéraires', 'genres']], '6': [['techniques', 'Techniques d\'explication', 'techniques']], '11': [['glossaire', 'Glossaire de l\'application', 'glossaire']], '12': [['commentaires', 'Commentaires livre par livre', 'commentaires']], '13': [['methodes', 'Toutes les méthodes et approches', 'methodes']] };
  async function pageCours(ci) {
    const C = await loadCours();
    if (ci === undefined || ci === '') {
      setTop('Le cours d\'exégèse', 'Méthodologie biblique — d\'après le cours du Dr Fatchéoun', true);
      const v = view();
      v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: '« Comprends-tu ce que tu lis ? » (Ac 8,30). Voici le cours de méthodologie biblique, en leçons courtes : ce qu\'est l\'exégèse, son histoire, chaque méthode avec ses exemples, le plan du travail demandé, la préparation de l\'examen, le glossaire, et les documents de l\'Église.' })));
      v.append(el('div', { class: 'card' }, el('div', { class: 'tt', text: 'Outils pour étudier' }), el('div', { class: 'muted', style: 'font-size:12px;margin-bottom:8px', text: 'Les compléments du cours, à ouvrir quand vous en avez besoin.' }),
        el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, [['intro', 'Introduction aux livres', '#/intro'], ['histoire', 'Histoire de l\'exégèse', '#/histoire'], ['methodes', 'Méthodes et approches', '#/methodes'], ['genres', 'Genres littéraires', '#/genres'], ['glossaire', 'Glossaire', '#/glossaire'], ['commentaires', 'Commentaires par livre', '#/commentaires'], ['atlas', 'Atlas biblique', '#/atlas'], ['chrono', 'Chronologie', '#/chrono'], ['citations', 'Citations AT → NT', '#/citations'], ['plan', 'Plan de lecture', '#/plan']].map(([k, t, h]) => el('button', { class: 'btn sm', onclick: () => go(h) }, ico(k, 16), ' ' + t)))));
      C.forEach((c, k) => v.append(el('button', { class: 'lesson', onclick: () => go('#/cours/' + k) }, el('span', { class: 'lnum', text: c.t.split('.')[0] }), el('span', { class: 'grow' }, el('b', { text: c.t.replace(/^[\d ]+(bis)?\.\s*/, '') }), el('span', { text: c.s.length ? c.s.length + ' leçon(s)' : 'Lecture' })), el('span', { class: 'chev', text: '›' }))));
      v.append(el('div', { class: 'muted', style: 'font-size:12px;margin-top:10px', text: 'Document de cours établi d\'après le cours du Dr Rémi Fatchéoun, sma (ICMA, 2026-2027) et les documents distribués en classe ; partie 13 d\'après les textes officiels de l\'Église.' }));
      return;
    }
    const k = parseInt(ci, 10), c = C[k]; if (!c) return go('#/cours');
    setTop(c.t.replace(/^[\d ]+(bis)?\.\s*/, ''), 'Le cours d\'exégèse · partie ' + c.t.split('.')[0], true);
    const v = view();
    if (c.h && c.h.trim()) { const d = el('div', { class: 'card cours-h' }); d.innerHTML = c.h; v.append(d); }
    c.s.forEach(s => v.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: s.t })), bd => { const d = el('div', { class: 'cours-h' }); d.innerHTML = s.h; bd.append(d); }, c.s.length === 1)));
    const X = COURSX[c.t.split('.')[0].trim()] || [];
    if (c.links) v.append(el('div', { class: 'label', text: 'LIRE LES TEXTES OFFICIELS (EN LIGNE)' }), el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, c.links.map(([t, u]) => el('button', { class: 'btn sm', onclick: () => openUrl(u) }, t))));
    if (X.length) v.append(el('div', { class: 'label', text: 'DANS L\'APPLICATION' }), el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, X.map(([ic, t, r]) => el('button', { class: 'btn sm', onclick: () => go('#/' + r) }, ico(ic, 16), ' ' + t))));
    v.append(el('div', { class: 'row', style: 'gap:8px;margin:14px 0' }, k > 0 ? el('button', { class: 'btn', style: 'flex:1', onclick: () => go('#/cours/' + (k - 1)) }, '‹ ' + C[k - 1].t.split('.')[0]) : null, el('button', { class: 'btn', style: 'flex:1', onclick: () => go('#/cours') }, 'Sommaire'), k < C.length - 1 ? el('button', { class: 'btn primary', style: 'flex:1', onclick: () => go('#/cours/' + (k + 1)) }, C[k + 1].t.split('.')[0] + ' ›') : null));
  }
  // ---- la Tradition : Pères de l'Église verset par verset (comme Biblia Clerus)
  const PERES_BOOKS = new Set('1ch 1co 1jn 1m 1pe 1re 1sa 1th 1ti 2ch 2co 2jn 2m 2pe 2re 2sa 2th 2ti 3jn abd ac ag am bar col dn dt eph es est ex ez ga gn hab he is jas jb jdt jg jl jn jon jos jr jude lc lm lv mi mk ml mt na nb ne os ph phm prv ps qo re ro rt sg si so tb ti wis za'.split(' '));
  const peresD = {};
  window.BC_PERES = (b, d) => { peresD[b] = d; };
  const vrRange = vr => { let v1 = 0, v2 = 999; if (vr) { const m = String(vr).match(/^(\d+)(?:-(\d+))?/); if (m) { v1 = +m[1]; v2 = m[2] ? +m[2] : v1; } } return [v1, v2]; };
  function eglisePanel(b, c0, vr) {
    const [v1] = vrRange(vr);
    const r1 = b.abbr + ' ' + c0 + (v1 ? ',' + v1 : ''), r2 = b.abbr + ' ' + c0 + (v1 ? ', ' + v1 : '');
    const q = s => openUrl('https://www.google.com/search?q=' + encodeURIComponent(s));
    const refq = '("' + r1 + '" OR "' + r2 + '")';
    const L = [
      ['📖', 'Le Catéchisme de l\'Église catholique', 'Les paragraphes du Catéchisme qui citent ce passage.', () => q('site:vatican.va/archive/FRA0013 ' + refq)],
      ['⛪', 'Documents officiels (Saint-Siège)', 'Encycliques, exhortations, constitutions, documents des dicastères qui citent ce passage.', () => q('site:vatican.va ' + refq + ' (encyclique OR exhortation OR constitution OR lettre)')],
      ['🎙️', 'Homélies et messages des papes', 'Homélies, Angélus, audiences générales et messages où le passage est commenté.', () => q('site:vatican.va ' + refq + ' (homélie OR angélus OR audience OR message)')],
      ['🌍', 'Biblia Clerus (Congrégation pour le Clergé)', 'La Bible avec la Tradition et le Magistère, verset par verset.', () => openUrl('https://www.clerus.org/bibliaclerus/index_fra.html')],
      ['📰', 'Articles scientifiques', 'Articles et études d\'exégèse sur ce passage (Google Scholar), comme le recommande le Dr Fatchéoun.', () => openUrl('https://scholar.google.com/scholar?q=' + encodeURIComponent('"' + r1 + '" OR "' + (b.en ? b.en.replace(/_/g, ' ') : b.abbr) + ' ' + c0 + (v1 ? ':' + v1 : '') + '"'))],
      ['🕯️', 'La liturgie (AELF)', 'Les messes et offices où ce texte est lu.', () => q('site:aelf.org ' + refq)]];
    return el('div', null, L.map(([e, t, s, f]) => el('button', { class: 'hub-item', style: 'width:100%;margin:5px 0', onclick: f }, el('span', { class: 'icoc', style: 'background:rgba(201,165,94,.15);font-size:20px', text: e }), el('span', { class: 'grow' }, el('b', { text: t }), el('span', { text: s })), el('span', { class: 'chev', text: '↗' }))),
      el('div', { class: 'muted', style: 'font-size:12px;margin-top:6px', text: 'Ces recherches s\'ouvrent dans votre navigateur (connexion Internet) : elles trouvent les pages du Saint-Siège, d\'AELF et les articles où ce passage est cité. Pensez à vérifier la référence exacte dans chaque document.' }));
  }
  function pageEglise(bid, c, vr) {
    const b = book(bid); if (!b) return go('#/');
    const c0 = parseInt(c, 10) || 1;
    CURP.set({ b: bid, c: c0, vr: vr || '', label: b.abbr + ' ' + c0 + (vr ? ',' + vr : '') });
    setTop('L\'Église et ' + b.abbr + ' ' + c0 + (vr ? ',' + vr : ''), 'Documents, homélies, articles', true);
    const v = view();
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'Où ce passage est-il cité par l\'Église ? Catéchisme, documents officiels, homélies et messages des papes, liturgie, articles d\'exégèse : touchez une ligne pour lancer la recherche.' })), eglisePanel(b, c0, vr),
      el('button', { class: 'btn', style: 'margin-top:12px', onclick: () => go('#/peres/' + bid + '/' + c0 + '/' + (vr || '')) }, ico('peres', 16), ' Les Pères de l\'Église sur ce passage'));
  }
  async function pagePeres(bid, c, vr) {
    const b = book(bid); if (!b) return go('#/');
    const c0 = parseInt(c, 10) || 1; const [v1, v2] = vrRange(vr);
    CURP.set({ b: bid, c: c0, vr: vr || '', label: b.abbr + ' ' + c0 + (vr ? ',' + vr : '') });
    setTop('Les Pères de l\'Église — ' + b.abbr + ' ' + c0 + (vr ? ',' + vr : ''), 'La Tradition lit l\'Écriture', true);
    const v = view();
    await Promise.all([PERES_BOOKS.has(bid) ? loadScript('data/peres/' + bid + '.js', () => peresD[bid]) : null, loadScript('data/peres/_noms.js', () => window.BC_PERES_N)]);
    const D = peresD[bid] || {}, N = window.BC_PERES_N || {};
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'Comme Biblia Clerus (Congrégation pour le Clergé), cette page rassemble ce que les Pères de l\'Église, les conciles et les grands docteurs ont dit de ces versets. DV 12 demande de lire l\'Écriture « dans la Tradition vivante de toute l\'Église ».' }),
      el('div', { class: 'muted', style: 'font-size:12.5px;margin-top:6px', text: 'Source : base libre Historical Christian Faith (historicalchristian.faith), qui indique pour chaque extrait l\'œuvre et le lien vers le texte complet. Les extraits sont dans des traductions anglaises anciennes du domaine public (collections Ante-Nicene et Nicene and Post-Nicene Fathers, Chaîne d\'or de saint Thomas…) ; ils sont parfois abrégés […]. Les numéros de versets ont été adaptés à la Bible de Jérusalem (à l\'intérieur des extraits, les Pères citent parfois l\'ancienne numérotation). « Traduire » ouvre une traduction automatique en français (Internet) : pour une citation dans un travail, vérifiez toujours sur la « Source ».' }),
      el('button', { class: 'btn sm', style: 'margin-top:8px', onclick: () => go('#/eglise/' + bid + '/' + c0 + '/' + (vr || '')) }, '⛪ Documents, homélies et articles sur ce passage')));
    v.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin:6px 0 10px' }, el('button', { class: 'btn sm', onclick: () => go('#/peres/' + bid + '/' + Math.max(1, c0 - 1)) }, '‹ Chapitre ' + Math.max(1, c0 - 1)), el('button', { class: 'btn sm', onclick: () => go('#/peres/' + bid + '/' + c0) }, 'Tout le chapitre ' + c0), el('button', { class: 'btn sm', onclick: () => go('#/peres/' + bid + '/' + (c0 + 1)) }, 'Chapitre ' + (c0 + 1) + ' ›')));
    const CH = D[c0] || {}; const keys = Object.keys(CH).map(Number).filter(n => n >= v1 && n <= v2).sort((a, z) => a - z);
    if (!keys.length) v.append(el('div', { class: 'card', style: 'text-align:center' }, el('div', { class: 'p', text: 'Aucun commentaire des Pères n\'est répertorié pour ces versets dans la base. Essayez tout le chapitre, ou un verset voisin.' })));
    const vid = stat('jerusalem', bid) ? 'jerusalem' : (VERSIONS.find(x => stat(x.id, bid)) || {}).id;
    let P = []; try { await ensureBook(vid, bid); P = passageVerses(vid, bid, c0 + '') || []; } catch (e) {}
    for (const n of keys) {
      const vt = (P.find(({ x }) => x.n === n) || {}).x;
      v.append(el('div', { class: 'peres-v' }, el('b', { text: b.abbr + ' ' + c0 + ',' + n }), vt ? ' — ' + vt.text : ''));
      CH[n].forEach(([a, rng, q, st, url]) => {
        const nm = N[a] ? N[a][0] : a, yr = N[a] ? N[a][1] : '';
        v.append(el('div', { class: 'card peres-c' }, el('div', { class: 'row', style: 'align-items:baseline;gap:6px;flex-wrap:wrap' }, el('b', { class: 'pa', text: nm.charAt(0).toUpperCase() + nm.slice(1) }), el('span', { class: 'muted', style: 'font-size:12px', text: (yr ? '† ' + yr : '') + (rng ? ' · sur les v. ' + n + '-' + rng : '') })),
          el('div', { class: 'muted', style: 'font-size:12.5px;font-style:italic;margin:2px 0 4px', text: st }), el('div', { class: 'pq', text: q }),
          el('div', { class: 'row', style: 'gap:6px;margin-top:6px;flex-wrap:wrap' }, el('button', { class: 'btn sm', onclick: () => openUrl('https://translate.google.com/?sl=en&tl=fr&op=translate&text=' + encodeURIComponent(q.slice(0, 4500))) }, 'Traduire'), el('button', { class: 'btn sm', onclick: () => openUrl(url) }, 'Source'), el('button', { class: 'btn sm', onclick: () => copy(nm + ', ' + st + ' (sur ' + b.abbr + ' ' + c0 + ',' + n + ') :\n' + q) }, 'Copier'))));
      });
    }
  }
  // ---- thèmes bibliques (comme Biblia Clerus : chercher des passages par sujet)
  function loadThemes() { return window.BC_THEMES ? Promise.resolve(BC_THEMES) : loadScript('data/themes.js', () => window.BC_THEMES).then(() => window.BC_THEMES || []); }
  function themeMatches(T, q) {
    q = norm(q).trim(); if (q.length < 3) return [];
    const out = [];
    const W = q.split(/[\s'’-]+/).filter(w => w.length > 2 && !THSTOP.has(w)); if (!W.length) return [];
    T.forEach(([cat, L], ci) => L.forEach(([fr, kw, refs, n], ti) => { const h = norm(fr + ' ' + kw); if (h.includes(q) || W.every(w => h.includes(w)) || (W.length > 1 && W.some(w => w.length > 4 && h.split(/\s+/).some(x => x.startsWith(w.slice(0, 6)))))) out.push([ci, ti, fr, n, cat]); }));
    return out.slice(0, 12);
  }
  async function pageThemes() {
    setTop('Chercher par thème', 'Les passages de la Bible sur un sujet', true);
    const v = view(); const T = await loadThemes(); const D = await loadPers();
    const inp = el('input', { class: 'field', placeholder: 'Un thème ou un personnage : pardon, prière, souffrance de saint Paul…' });
    const box = el('div');
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'Plus de 200 thèmes bibliques (Dieu, le Christ, l\'Église, les sacrements, les vertus, la prière, la société, les personnages…). Chaque thème donne la liste des passages qui en parlent, avec leur texte : touchez un passage pour l\'étudier.' }), el('div', { style: 'margin-top:8px' }, inp)), box);
    const draw = () => {
      box.innerHTML = ''; const q = inp.value.trim();
      if (q) { const pm = persMatch(D, q); if (pm) box.append(persCard(D, pm)); const M = themeMatches(T, q); if (pm && !M.length) return; box.append(M.length ? el('div', { class: 'hub-grid' }, M.map(([ci, ti, fr, n, cat]) => el('button', { class: 'hub-item', onclick: () => go('#/theme/' + ci + '/' + ti) }, el('span', { class: 'grow' }, el('b', { text: fr }), el('span', { text: cat + ' · ' + n + ' passages' }))))) : el('div', { class: 'card' }, el('div', { class: 'p', text: 'Aucun thème ne correspond. Essayez un autre mot, ou cherchez le mot dans le texte biblique.' }), el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => { SRCH.q = q; SRCH.res = null; go('#/recherche'); } }, ico('recherche', 16), ' Chercher « ' + q + ' » dans le texte'))); return; }
      box.append(el('div', { class: 'fam-h', text: 'PERSONNAGES (CE QUE LA BIBLE DIT D\'EUX, PAR SUJET)' }), el('div', { class: 'chips' }, D.p.map(p => el('button', { class: 'chip', onclick: () => go('#/pers/' + p[0]) }, p[1], el('span', { class: 'chip-n', text: ' ' + p[4].length })))));
      T.forEach(([cat, L], ci) => { box.append(el('div', { class: 'fam-h', text: cat.toUpperCase() }), el('div', { class: 'chips' }, L.map(([fr, kw, refs, n], ti) => el('button', { class: 'chip', onclick: () => go('#/theme/' + ci + '/' + ti) }, fr, el('span', { class: 'chip-n', text: ' ' + n }))))); });
    };
    inp.addEventListener('input', draw); draw();
  }
  const THSTOP = new Set(['les', 'des', 'aux', 'une', 'dans', 'pour', 'par', 'sur', 'avec', 'saint', 'sainte', 'saints', 'bible', 'passages', 'passage', 'tous', 'toutes', 'parle', 'parlent', 'qui', 'que', 'son', 'ses', 'leur', 'est', 'ont']);
  function loadPers() { return window.BC_PERS ? Promise.resolve(BC_PERS) : loadScript('data/personnes.js', () => window.BC_PERS).then(() => window.BC_PERS || { c: [], p: [] }); }
  function persMatch(D, q) {
    const n = ' ' + norm(q).replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
    let best = null;
    D.p.forEach(p => p[2].forEach(a => { if (n.includes(' ' + a + ' ') && (!best || a.length > best.a.length)) best = { p, a }; }));
    if (!best) return null;
    const rest = n.replace(' ' + best.a + ' ', ' ').split(' ').filter(w => w.length > 2 && !THSTOP.has(w));
    const ks = D.c.filter(([k, lab, words]) => rest.some(w => words.some(x => x === w || (w.length > 4 && x.startsWith(w.slice(0, 6))))) && (best.p[3][k] || (best.p[5] || {})[k])).map(c => c[0]);
    return { p: best.p, ks, rest };
  }
  const pcount = (p, k) => (p[3][k] || []).length + ((p[5] || {})[k] || []).length;
  function persCard(D, m) {
    const p = m.p, C = D.c.filter(c => pcount(p, c[0]));
    return el('div', { class: 'card th-card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'PERSONNAGE : ' + p[1].toUpperCase() }),
      m.ks.length ? el('div', null, m.ks.map(k => { const c = D.c.find(x => x[0] === k); return el('button', { class: 'big-act', style: 'margin:4px 0', onclick: () => go('#/pers/' + p[0] + '/' + k) }, el('span', { class: 'grow' }, el('b', { text: p[1] + ' — ' + c[1] }), el('span', { text: pcount(p, k) + ' passages' }))); })) : null,
      el('div', { class: 'chips', style: 'margin-top:6px' }, el('button', { class: 'chip', onclick: () => go('#/pers/' + p[0]) }, 'Tous les passages', el('span', { class: 'chip-n', text: ' ' + p[4].length })), C.filter(c => !m.ks.includes(c[0])).map(c => el('button', { class: 'chip', onclick: () => go('#/pers/' + p[0] + '/' + c[0]) }, c[1], el('span', { class: 'chip-n', text: ' ' + pcount(p, c[0]) })))));
  }
  function refList(v, refs) {
    const list = el('div'); let shown = 0; v.append(list);
    const more = el('button', { class: 'btn', style: 'width:100%;margin:10px 0' }, 'Afficher plus de passages');
    const page = async () => {
      more.remove(); const part = refs.slice(shown, shown + 25); shown += part.length;
      for (const r of part) {
        const [bid, c, vv] = r.split('.'); const b = book(bid); if (!b) continue;
        const vid = stat('jerusalem', bid) ? 'jerusalem' : ((VERSIONS.find(x => stat(x.id, bid)) || {}).id);
        let txt = ''; try { await ensureBook(vid, bid); const P = passageVerses(vid, bid, c + ',' + vv) || []; txt = P.map(({ x }) => x.text).join(' '); } catch (e) {}
        list.append(el('button', { class: 'theme-ref', onclick: () => { CURP.set({ b: bid, c: +c, vr: vv, label: b.abbr + ' ' + c + ',' + vv }); go('#/p/' + bid + '/' + c + '/' + vv); } }, el('b', { text: b.abbr + ' ' + c + ',' + vv }), ' ', txt.length > 320 ? txt.slice(0, 320) + '…' : txt));
      }
      if (shown < refs.length) { more.textContent = 'Afficher plus de passages (' + (refs.length - shown) + ' restants)'; list.after(more); }
    };
    more.onclick = page; return page();
  }
  async function pagePers(pid, k) {
    const D = await loadPers(); const p = D.p.find(x => x[0] === pid); if (!p) return go('#/themes');
    const c = k && D.c.find(x => x[0] === k); const refs = c ? (p[3][k] || []) : p[4]; const extra = c ? ((p[5] || {})[k] || []) : [];
    setTop(p[1] + (c ? ' — ' + c[1] : ''), (refs.length + extra.length) + ' passages, dans l\'ordre de la Bible', true);
    const v = view();
    v.append(el('div', { class: 'chips', style: 'margin-bottom:8px' }, el('button', { class: 'chip' + (!c ? ' on' : ''), onclick: () => go('#/pers/' + pid) }, 'Tous', el('span', { class: 'chip-n', text: ' ' + p[4].length })),
      D.c.filter(x => pcount(p, x[0])).map(x => el('button', { class: 'chip' + (c && c[0] === x[0] ? ' on' : ''), onclick: () => go('#/pers/' + pid + '/' + x[0]) }, x[1], el('span', { class: 'chip-n', text: ' ' + pcount(p, x[0]) })))));
    if (refs.length) {
      v.append(el('div', { class: 'label', text: 'PASSAGES PRINCIPAUX (' + refs.length + ')' }), el('div', { class: 'muted', style: 'font-size:12.5px;margin-bottom:6px', text: 'D\'après la Nave\'s Topical Bible (O. J. Nave, domaine public ; données BibleData, CC BY 4.0) et des compléments vérifiés sur le texte. Le classement par sujet est fait par l\'application : vérifiez toujours sur le texte. Numérotation et texte : Bible de Jérusalem.' }));
      await refList(v, refs);
    }
    if (extra.length) {
      v.append(el('div', { class: 'label', text: 'AUTRES VERSETS (' + extra.length + ')' }), el('div', { class: 'muted', style: 'font-size:12.5px;margin-bottom:6px', text: 'Trouvés automatiquement dans la Bible de Jérusalem : versets où ' + p[1] + ' est nommé (ou parle dans son propre livre) avec le vocabulaire de ce sujet. Certains peuvent être hors sujet : lisez-les avant de les utiliser.' }));
      await refList(v, extra);
    }
    const nm = p[1].replace(/^(Saint|La Vierge) /, '').replace(/ \(.*$|,.*$/, '');
    v.append(el('button', { class: 'btn', style: 'margin-top:10px;width:100%', onclick: () => { SRCH.q = nm; SRCH.res = null; go('#/recherche'); } }, '⌕ Chercher « ' + nm + ' » dans tout le texte biblique'));

  }

  async function pageTheme(ci, ti) {
    const T = await loadThemes(); const C = T[+ci]; const t = C && C[1][+ti]; if (!t) return go('#/themes');
    const [fr, kw, refs, n] = t;
    setTop(fr, C[0] + ' · ' + n + ' passages', true);
    const v = view();
    v.append(el('div', { class: 'muted', style: 'font-size:12.5px;margin-bottom:8px', text: 'Source : Nave\'s Topical Bible (O. J. Nave, index thématique classique, domaine public), d\'après les données BibleData (CC BY 4.0). Les références ont été converties de la numérotation anglaise à celle de la Bible de Jérusalem. Texte : Bible de Jérusalem. Touchez un passage pour l\'étudier.' }));
    await refList(v, refs);
    v.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin:8px 0' }, el('span', { class: 'muted', style: 'font-size:13px', text: 'Chercher aussi le mot dans tout le texte : ' }), kw.split(' ').filter(w => w.length > 3).slice(0, 4).map(w => el('button', { class: 'btn sm', onclick: () => { SRCH.q = w; SRCH.res = null; go('#/recherche'); } }, '⌕ ' + w))));
    const rel = C[1].filter((x, k) => k !== +ti).slice(0, 12);
    v.append(el('div', { class: 'label', text: 'AUTRES THÈMES : ' + C[0].toUpperCase() }), el('div', { class: 'chips' }, rel.map(x => el('button', { class: 'chip', onclick: () => go('#/theme/' + ci + '/' + C[1].indexOf(x)) }, x[0]))));
  }
  // ---- mise à jour directe
  async function checkUpdate(manual) {
    try {
      const rq = await fetch(UPD_URL + '?t=' + Date.now(), { cache: 'no-store' }); if (!rq.ok) throw 0;
      const m = await rq.json(); store('upd_last', String(Date.now()));
      return m;
    } catch (e) { if (manual) throw e; return null; }
  }
  async function webUpdate(m, prog) {
    const W = m.web; if (!W || !W.files) throw new Error('nofiles');
    const got = {};
    for (let i = 0; i < W.files.length; i++) {
      const f = W.files[i]; if (prog) prog(i, W.files.length, f.p);
      const rq = await fetch(W.base + f.p + '?b=' + m.build, { cache: 'no-store' }); if (!rq.ok) throw new Error('dl');
      const t = await rq.text(); if (f.n && t.length !== f.n) throw new Error('size'); got[f.p] = t;
    }
    const old = JSON.parse(store('ov_files') || '[]');
    try { old.forEach(p => localStorage.removeItem('bc_ovf_' + p)); Object.entries(got).forEach(([p, t]) => localStorage.setItem('bc_ovf_' + p, t)); }
    catch (e) { Object.keys(got).forEach(p => localStorage.removeItem('bc_ovf_' + p)); localStorage.removeItem('bc_ov_build'); throw new Error('space'); }
    store('ov_files', JSON.stringify(Object.keys(got))); store('ov_build', String(m.build));
  }
  async function startUpdate(m) {
    if (m.web && m.web.files && m.web.files.length) {
      const bar = el('div', { class: 'upd-bar' }, el('span', { class: 'grow', text: 'Mise à jour en cours…' })); document.body.append(bar);
      try {
        await webUpdate(m, (i, n) => { bar.firstChild.textContent = 'Mise à jour en cours… ' + Math.round(100 * i / n) + ' %'; });
        bar.firstChild.textContent = 'Mise à jour installée. Redémarrage…'; setTimeout(() => location.reload(), 900);
      } catch (e) { bar.remove(); toast(e.message === 'space' ? 'Mise à jour trop grande pour l\'espace disponible : demandez le fichier d\'installation complet à l\'auteur.' : 'La mise à jour n\'a pas pu être téléchargée : vérifiez votre connexion et réessayez.'); }
      return;
    }
    const t = ANDROID ? m.android : m.windows; if (!t || !t.url) return toast('Cette édition demande une nouvelle installation : demandez le fichier à l\'auteur (menu ☰ → Aide → Écrire à l\'auteur).');
    openUrl(ANDROID ? t.url : t.url + '#bc-update');
    toast(ANDROID ? 'Téléchargement lancé : à la fin, touchez le fichier puis « Mettre à jour ». Vos notes sont conservées.' : 'Téléchargement de la mise à jour… À la fin, l\'application se ferme, s\'installe toute seule et se rouvre.');
  }
  async function pageMaj() {
    setTop('Mise à jour', 'Bible Comparée 1.0', true);
    const v = view(); const box = el('div', { class: 'card' }, el('div', { class: 'muted', text: 'Recherche d\'une mise à jour…' }));
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'tt', text: 'Bible Comparée 1.0' }), el('div', { class: 'muted', text: 'Édition du ' + String(APP_BUILD).slice(0, 8).replace(/(\d{4})(\d\d)(\d\d)/, '$3/$2/$1') + (String(APP_BUILD).length > 8 ? ' (n° ' + (+String(APP_BUILD).slice(8)) + ')' : '') + ' · ' + (ANDROID ? 'Android' : 'Windows') })), box);
    try {
      const m = await checkUpdate(true); box.innerHTML = ''; const t = ANDROID ? m.android : m.windows;
      if (m.build > APP_BUILD) {
        box.append(el('div', { class: 'tt', text: 'Une nouvelle édition est disponible' }), el('div', { class: 'muted', text: 'Édition du ' + (m.date || '') + (t && t.size ? ' · ' + t.size : '') }),
          m.notes && m.notes.length ? bullets(m.notes) : null,
          el('button', { class: 'btn primary', style: 'margin-top:10px;width:100%;height:46px', onclick: () => startUpdate(m) }, 'Mettre à jour maintenant'),
          el('div', { class: 'muted', style: 'font-size:12px;margin-top:8px', text: m.web && m.web.files ? 'Un seul clic : la mise à jour se télécharge et s\'applique aussitôt, sans réinstaller. Vos notes et favoris sont conservés.' : ANDROID ? 'Android : le fichier se télécharge ; touchez-le puis « Mettre à jour » (Android exige toujours cette confirmation). La première fois, autorisez l\'installation depuis cette source. Vos notes et favoris sont conservés.' : 'Windows : un seul clic. La mise à jour se télécharge, l\'application se ferme, s\'installe toute seule puis se rouvre. Vos notes et favoris sont conservés.' }));
      } else box.append(el('div', { class: 'tt', text: 'Votre application est à jour.' }), el('div', { class: 'muted', text: 'Vérifié le ' + new Date().toLocaleString('fr-FR') }));
    } catch (e) { box.innerHTML = ''; box.append(el('div', { class: 'p', text: 'Impossible de vérifier pour l\'instant : vérifiez votre connexion Internet et réessayez.' }), el('button', { class: 'btn', style: 'margin-top:8px', onclick: () => route() }, 'Réessayer')); }
  }
  let UPD_NEW = null;
  async function autoUpdateCheck() {
    const m = await checkUpdate(false);
    if (!m || !(m.build > APP_BUILD) || store('ov_bad') === String(m.build)) return;
    UPD_NEW = m; document.body.classList.add('has-upd');
    if (sessionStorage.getItem('upd_later') === String(m.build) || location.hash.startsWith('#/maj')) return;
    const bar = el('div', { class: 'upd-bar' }, el('span', { class: 'grow' }, el('b', { text: '🔄 Nouvelle mise à jour disponible' }), el('br'), el('span', { style: 'font-size:12px;opacity:.85', text: 'Édition du ' + (m.date || '') + (m.notes && m.notes[0] ? ' — ' + m.notes[0] : '') })),
      el('button', { class: 'btn sm primary', onclick: () => { bar.remove(); startUpdate(m); } }, 'Installer'),
      el('button', { class: 'btn sm', onclick: () => { sessionStorage.setItem('upd_later', String(m.build)); bar.remove(); } }, 'Plus tard'));
    document.body.append(bar);
  }
  // ================================================================ LES CRITIQUES (pages par passage) ET FORMATION À LA CRITIQUE TEXTUELLE
  const CRIT = {
    litteraire: { t: 'Critique des sources (« critique littéraire »)', ic: 'crlit', sub: 'Doublets, tensions, vocabulaire : traditions et documents antérieurs',
      obj: 'Identifier les traditions et documents antérieurs (écrits ou oraux) utilisés par l\'auteur : la manière dont il les adapte révèle son objectif. Appelée autrefois « critique littéraire », à ne pas confondre avec l\'analyse littéraire (monde dans le texte).',
      etapes: ['Déterminer les éléments distincts qui composent le texte, à partir de trois indices : les doublets et répétitions ; les contradictions et tensions ; les différences de vocabulaire et de style.', 'Reconstituer les sources ou les traditions (quel serait le texte primitif, quels éléments ont été ajoutés ?).', 'Les dater (ex. Gn 15 : l\'auteur connaît le Lévitique, Ex 3 ; 6 et le Deutéronome, donc texte tardif).', 'S\'il n\'y a pas de problème de sources, le dire brièvement : « c\'est une panoplie d\'outils, comme un trousseau de clés » (Dr Fatchéoun).'],
      q: ['Y a-t-il des doublets ou des répétitions ?', 'Des contradictions ou des tensions ?', 'Des différences de vocabulaire et de style ?', 'Quelles sources ou traditions peut-on reconstituer, et à quelle époque ?'],
      lim: 'Risque de morceler le texte et de multiplier des hypothèses invérifiables ; la recherche actuelle insiste sur la lecture du texte final (CBP 1993, I, A).' },
    formes: { t: 'Critique des formes (genres littéraires)', ic: 'genres', sub: 'Genre, formules, milieu de vie (Sitz im Leben)',
      obj: 'Classer les unités du texte en schémas littéraires (paraboles, dictons, élégies, légendes, récits de vocation, de miracle…) et retrouver leur forme originale, leur ancrage dans la vie sociale (Sitz im Leben) et leur développement (méthode de H. Gunkel, R. Bultmann, M. Dibelius, V. Taylor). Le genre se justifie toujours à partir des éléments du texte.',
      etapes: ['Repérer les formules typiques (formule du messager, « Heureux… », « Malheur… », « Amen, je vous le dis »…).', 'Comparer avec d\'autres textes de même forme dans la Bible et au Proche-Orient.', 'Décrire la structure-type de la forme et voir comment le passage la suit ou s\'en écarte.', 'Proposer le milieu de vie : culte, enseignement, prédication, controverse, liturgie, catéchèse.'],
      q: ['Quel est le genre littéraire ?', 'Quelles formules le signalent ?', 'Le passage suit-il ou modifie-t-il le schéma habituel ?', 'Dans quelle situation concrète ce texte a-t-il pu naître et servir ?'],
      lim: 'Le genre ne dit pas tout du sens ; le milieu de vie est souvent hypothétique. Le Concile demande d\'y être attentif (Dei Verbum 12).' },
    traditions: { t: 'Critique des traditions', ic: 'citations', sub: 'Motifs, traditions reprises, intertextualité',
      obj: 'Retrouver les traditions plus anciennes, orales ou écrites, que le passage reprend, et suivre leur évolution (motifs, formules, thèmes).',
      etapes: ['Relever les motifs et les expressions qui viennent d\'ailleurs (Exode, alliance, Sion, David, Sagesse…).', 'Chercher les citations et allusions à d\'autres textes bibliques.', 'Comparer les emplois du même motif dans d\'autres livres.', 'Décrire ce que le passage fait de la tradition reçue.'],
      q: ['Quelles traditions le texte reprend-il ?', 'Comment les transforme-t-il ?', 'Quels autres textes bibliques résonnent ici ?'],
      lim: 'Difficile de reconstituer la tradition orale ; risque de spéculation.' },
    redaction: { t: 'Critique rédactionnelle', ic: 'fiche', sub: 'Comment l\'auteur utilise ses sources',
      obj: 'Elle suit la critique des sources : une fois déterminés les matériaux utilisés par l\'auteur, on regarde comment il les utilise (choix, ordre, modifications) pour dégager sa théologie, surtout quand on possède des textes parallèles.',
      etapes: ['Mettre le passage en synopse avec ses parallèles (évangiles, Samuel-Rois / Chroniques…).', 'Relever les ajouts, omissions, déplacements et changements de mots.', 'Chercher la cohérence de ces changements avec le reste de l\'œuvre.', 'Formuler l\'intention théologique du rédacteur.'],
      q: ['Qu\'est-ce qui est propre à ce rédacteur ?', 'Pourquoi a-t-il modifié sa source ?', 'Quelle théologie cela révèle-t-il ?'],
      lim: 'Fonctionne surtout quand on a les sources (Marc pour Mt et Lc) ; ailleurs, elle reste plus hypothétique.' },
    historique: { t: 'Critique socio-historique', ic: 'chrono', sub: 'Auteur, destinataires, date, contexte de vie',
      obj: 'Situer le passage dans son contexte historique, géographique, social et culturel, et évaluer la valeur historique de ce qu\'il rapporte.',
      etapes: ['Préciser la date et le milieu de l\'écrit, et ceux des événements racontés.', 'Identifier les lieux, les personnages, les institutions et les coutumes.', 'Confronter avec les sources extra-bibliques (inscriptions, archéologie, auteurs anciens).', 'Distinguer le temps du récit et le temps de l\'écriture.'],
      q: ['Que nous apprend l\'histoire sur ce passage ?', 'Quels éléments sont confirmés, discutés, symboliques ?', 'Quel est le contexte des premiers destinataires ?'],
      lim: 'L\'histoire éclaire le texte mais n\'épuise pas son sens théologique.' },
    narrative: { t: 'Analyse narrative', ic: 'read', sub: 'Cadre, temps, personnages, intrigue, intertextualité',
      obj: 'Étudier comment l\'histoire est racontée : narrateur, personnages, intrigue, temps, espace, point de vue, et l\'effet produit sur le lecteur.',
      etapes: ['Découper le récit en scènes et repérer l\'intrigue (situation initiale, nœud, action transformatrice, dénouement, situation finale).', 'Étudier les personnages (qui agit, qui parle, qui est jugé ?).', 'Observer le temps (rythme, ellipses, retours) et l\'espace (lieux, déplacements).', 'Repérer le point de vue du narrateur et ce qu\'il fait comprendre au lecteur (ironie, silences).'],
      q: ['Qui raconte et comment ?', 'Quel est le nœud du récit ?', 'Comment évoluent les personnages ?', 'Quel effet le récit veut-il produire sur le lecteur ?'],
      lim: 'Peut négliger l\'histoire du texte ; à combiner avec l\'approche historique (CBP 1993, I, B, 2).' },
    rhetorique: { t: 'Analyse rhétorique', ic: 'structure', sub: 'Composition, parallélismes, chiasmes, argumentation',
      obj: 'Étudier la composition du texte (rhétorique sémitique : parallélismes, chiasmes, inclusions) ou son argumentation (rhétorique gréco-romaine : exorde, thèse, preuves, péroraison).',
      etapes: ['Repérer les termes qui reviennent et leur place.', 'Chercher les correspondances : inclusion (début / fin), parallélisme, chiasme (A B C B\' A\').', 'Dégager le centre de la composition.', 'Pour un discours ou une lettre : identifier les parties de l\'argumentation et les procédés de persuasion.'],
      q: ['Comment le texte est-il composé ?', 'Quel est son centre ?', 'Comment cherche-t-il à convaincre ?'],
      lim: 'Les structures proposées peuvent être subjectives ; vérifier sur le texte original.' }
  };
  const FORMRX = [[/ainsi parle le seigneur|ainsi parle yahv|ainsi parle l.éternel|oracle du seigneur|parole du seigneur/i, 'Formule du messager / oracle prophétique'], [/^heureux|\bheureux (celui|ceux|l.homme)/i, 'Macarisme (béatitude : « Heureux… »)'], [/\bmalheur à/i, 'Oracle ou cri de malheur'],
    [/amen, je vous|en vérité, je vous|en vérité je vous/i, 'Formule d\'autorité de Jésus (« Amen, je vous le dis »)'], [/parabole|le royaume (des cieux|de dieu) est semblable/i, 'Parabole'], [/guéri|lépreux|aveugle|paralys|démon|esprit impur|ressuscit/i, 'Éléments de récit de miracle'],
    [/pharisiens|scribes|sadducéens/i, 'Contexte de controverse'], [/louez|alléluia|chantez|bénissez/i, 'Hymne ou appel à la louange'], [/jusqu.à quand|pourquoi m.as-tu|écoute ma prière|souviens-toi/i, 'Supplication / prière'],
    [/il est écrit|afin que s.accompl|selon les écritures/i, 'Citation ou accomplissement de l\'Écriture'], [/je suis (le|la)/i, 'Parole de révélation (« Je suis… »)'], [/la parole du seigneur fut adressée|vision|je vis/i, 'Vocation, vision ou récit prophétique'],
    [/ne crains pas|n.aie pas peur|soyez sans crainte/i, 'Oracle de salut (« Ne crains pas »)'], [/en ce temps-là|il arriva|il advint/i, 'Formule d\'introduction narrative'], [/frères|que la grâce|grâce et paix/i, 'Formules épistolaires']];
  async function critData(b0, c, vr) {
    return ficheBlocks(b0, +c, (vr || '').trim(), '__data', { vers: (store('fiche_vers') || 'jerusalem,tob').split(',') });
  }
  async function pageMethode(key, pb, pc, pv) {
    const M = CRIT[key]; if (!M) return go('#/');
    const cp = CURP.get();
    if (!pb && cp) { pb = cp.b; pc = cp.c; pv = cp.vr; }
    const b0 = book(pb) || book('mk');
    setTop(M.t, M.sub, true);
    const v = view();
    const sel = el('select', { class: 'field' }, GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => el('option', { value: id, selected: id === b0.id, text: book(id).name })))));
    const chI = el('input', { class: 'field', type: 'number', min: 1, value: pc || 2, inputmode: 'numeric' }), vI = el('input', { class: 'field', value: pb ? (pv || '') : '1-12', placeholder: 'versets (vide = chapitre)' });
    v.append(el('div', { class: 'card' }, el('div', { class: 'form-grid' }, el('div', null, el('div', { class: 'muted', text: 'Livre' }), sel), el('div', null, el('div', { class: 'muted', text: 'Chapitre' }), chI), el('div', null, el('div', { class: 'muted', text: 'Versets' }), vI)),
      el('button', { class: 'btn primary', style: 'margin-top:10px;width:100%;height:44px', onclick: () => go('#/m/' + key + '/' + sel.value + '/' + chI.value + '/' + vI.value.trim()) }, 'Analyser ce passage')));
    const guide = () => acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'La méthode : objectif, étapes, questions' }), el('div', { class: 'rs', text: M.obj.slice(0, 90) + '…' })), bd => {
      bd.append(el('div', { class: 'label', text: 'OBJECTIF' }), el('div', { class: 'p', text: M.obj }), el('div', { class: 'label', text: 'ÉTAPES' }), el('ol', { class: 'bul' }, M.etapes.map(x => el('li', null, ...kvNode(x)))),
        el('div', { class: 'label', text: 'QUESTIONS À SE POSER' }), bullets(M.q), el('div', { class: 'label', text: 'LIMITES' }), el('div', { class: 'p', text: M.lim }));
    }, !pb);
    if (!pb) { v.append(guide()); return; }
    const out = el('div', { class: 'muted', text: 'Analyse en cours…' }); v.append(out);
    let X; try { X = await critData(b0.id, pc, pv); await loadLivres(); } catch (e) { out.textContent = 'Passage introuvable : vérifiez le livre, le chapitre et les versets.'; return; }
    out.innerHTML = ''; out.className = '';
    const { b, bid, nt, base, c0, cL, firstN, lastN } = X;
    const lab = b.abbr + ' ' + c0 + ',' + firstN + '-' + lastN;
    CURP.set({ b: bid, c: c0, vr: (pv || '').trim(), label: b.abbr + ' ' + c0 + (pv ? ',' + pv : '') });
    const fr = X.P[X.fr1] || [], T = ({ c, x }) => (c !== c0 ? c + ',' : '') + (x.lab || x.n);
    const card = (title, ...kids) => el('div', { class: 'card' }, el('div', { class: 'tt', text: title }), ...kids);
    const line = (k, t) => el('div', { class: 'tcg' }, el('b', { text: k }), t);
    out.append(el('div', { class: 'card gold' }, el('div', { class: 'tt', text: M.t + ' — ' + b.name + ' ' + c0 + ',' + firstN + '-' + lastN }), el('div', { class: 'muted', style: 'font-size:13px;margin-top:4px', text: M.obj }),
      el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin-top:8px' }, el('button', { class: 'btn sm', onclick: () => goCurp('read') }, ico('read', 16), ' Lire'), el('button', { class: 'btn sm', onclick: () => goCurp('parcours') }, ico('parcours', 16), ' Parcours complet'), el('button', { class: 'btn sm', onclick: () => goCurp('critique') }, ico('critique', 16), ' Critique textuelle'))));
    const LB = (window.BC_LIVRES || {})[bid] || {};
    const book_ = (k, t) => LB[k] && LB[k].length ? acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: t + ' — ' + b.name })), bd => bd.append(bullets(LB[k])), false) : null;
    const txt = norm(fr.map(({ x }) => x.text).join(' '));
    if (key === 'litteraire') {
      const d = card('1. Délimitation et contexte', line('Étendue : ', lab + ' (' + base.length + ' versets).'), X.prev ? line('Verset qui précède : ', X.prev.text) : null, X.next ? line('Verset qui suit : ', X.next.text) : null, el('div', { class: 'muted', style: 'font-size:12.5px;margin-top:4px', text: 'Vérifiez que le début et la fin marquent une vraie coupure : changement de lieu, de temps, de personnages, de genre, ou formule d\'ouverture et de clôture.' }));
      out.append(d);
      // doublets : versets très semblables dans le passage
      const W = fr.map(({ x }) => new Set(norm(x.text).split(/[^a-zà-ÿ]+/).filter(w => w.length > 3 && !STOPFR.has(w))));
      const pairs = [];
      for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) { const inter = [...W[i]].filter(w => W[j].has(w)).length, uni = new Set([...W[i], ...W[j]]).size; if (uni && inter / uni > 0.34 && inter >= 3) pairs.push([i, j, inter / uni]); }
      out.append(card('2. Doublets possibles', el('div', { class: 'muted', style: 'font-size:13px;margin:4px 0', text: 'Versets du passage qui partagent beaucoup de mots (calcul automatique) : doublet, reprise voulue ou parallélisme ?' }),
        pairs.length ? el('ul', { class: 'bul' }, pairs.slice(0, 8).map(([i, j, r]) => el('li', null, el('b', { text: b.abbr + ' ' + fr[i].c + ',' + (fr[i].x.lab || fr[i].x.n) + ' et ' + fr[j].c + ',' + (fr[j].x.lab || fr[j].x.n) + ' : ' }), Math.round(r * 100) + ' % de mots communs.'))) : el('div', { class: 'p', text: 'Aucun doublet évident dans le passage.' })));
      // changements de personne et de nom divin
      const per = fr.map(({ c, x }) => { const t = ' ' + norm(x.text) + ' '; return [T({ c, x }), (t.match(/ (je|j'|me|moi|mon|ma|mes|nous|notre|nos) /g) || []).length, (t.match(/ (tu|te|toi|ton|ta|tes|vous|votre|vos) /g) || []).length]; });
      const shifts = []; for (let i = 1; i < per.length; i++) { const a = per[i - 1], z = per[i]; if ((a[1] > 0) !== (z[1] > 0) || (a[2] > 0) !== (z[2] > 0)) shifts.push(z[0]); }
      out.append(card('3. Ruptures : changements de personne', el('div', { class: 'muted', style: 'font-size:13px;margin:4px 0', text: 'Un passage de « je / nous » à « il / ils », ou de « tu / vous » au récit, peut signaler un changement de source, de locuteur ou de genre (discours / récit).' }),
        shifts.length ? line('Changements aux versets : ', shifts.join(', ') + '.') : el('div', { class: 'p', text: 'Pas de changement net de personne.' })));
      if (!nt) {
        const L2 = 'h'; await loadScript('data/m/h/' + bid + '.js', () => morphs['h/' + bid]); const Mo = morphs['h/' + bid] || {}; const nd = [];
        for (let c = c0; c <= cL; c++) Object.entries(Mo[c] || {}).forEach(([vn, ws]) => { const n = +vn; if ((c === c0 && n < firstN) || (c === cL && n > lastN)) return; let y = 0, e = 0; ws.forEach(w => { const s2 = w[1] || ''; if (/\b3068\b/.test(s2)) y++; if (/\b430\b/.test(s2)) e++; }); if (y || e) nd.push([c, n, y, e]); });
        out.append(card('4. Noms divins (indice classique des sources du Pentateuque)', el('div', { class: 'muted', style: 'font-size:13px;margin:4px 0', text: 'YHWH (le Seigneur) et Elohim (Dieu) : leur alternance a servi à distinguer les sources (yahviste, élohiste). Indice à manier avec prudence.' }),
          nd.length ? (() => { const ty = nd.reduce((a, r) => a + r[2], 0), te = nd.reduce((a, r) => a + r[3], 0), both = nd.filter(r => r[2] && r[3]).length;
          const verdict = both >= nd.length * 0.7 ? 'Le nom composé « YHWH Elohim » (le Seigneur Dieu) domine : il est caractéristique de Gn 2,4b–3,24, que la critique classique attribue au récit « yahviste », distinct du récit élohiste ou sacerdotal de Gn 1,1–2,4a.' : ty > te * 2 ? 'Le nom YHWH domine : indice traditionnel d\'une tradition « yahviste » (à confirmer par le style et la théologie).' : te > ty * 2 ? 'Le nom Elohim domine : indice traditionnel d\'une tradition « élohiste » ou sacerdotale (à confirmer).' : 'Alternance des deux noms : possible combinaison de traditions, ou simple variation stylistique.';
          return el('div', null, el('div', { class: 'tcg' }, el('b', { text: 'Total : ' }), ty + ' × YHWH, ' + te + ' × Elohim' + (both ? ' ; les deux ensemble dans ' + both + ' verset(s)' : '') + '.'), el('div', { class: 'p', style: 'margin:4px 0', text: verdict }), el('div', { class: 'muted', style: 'font-size:12.5px', text: 'Détail : ' + nd.map(([c, n, y, e]) => c + ',' + n + (y && e ? ' (YHWH Elohim)' : y ? ' (YHWH)' : ' (Elohim)')).join(' · ') })); })() : el('div', { class: 'p', text: 'Aucun nom divin dans le passage.' })));
      }
      out.append(card('5. Répétitions', line('Mots répétés : ', X.top.map(([w, n]) => w + ' (' + n + ')').join(', ') || 'aucun'), line('Inclusion possible : ', X.incl.join(', ') || 'aucune')));
      [book_('f', 'Formation du texte'), book_('p', 'Plan')].forEach(x => x && out.append(x));
    } else if (key === 'formes') {
      const found = [];
      fr.forEach(fx => FORMRX.forEach(([rx, l]) => { if (rx.test(fx.x.text)) found.push([l, T(fx)]); }));
      const grp = {}; found.forEach(([l, r]) => (grp[l] = grp[l] || []).push(r));
      out.append(card('1. Formules et indices de forme trouvés dans le passage', el('div', { class: 'muted', style: 'font-size:13px;margin:4px 0', text: 'Repérage automatique de formules typiques : à confirmer par la lecture.' }),
        Object.keys(grp).length ? el('ul', { class: 'bul' }, Object.entries(grp).map(([l, rs]) => el('li', null, el('b', { class: 'kw', text: l }), ' : v. ' + [...new Set(rs)].join(', ')))) : el('div', { class: 'p', text: 'Aucune formule typique détectée : examinez la structure du passage.' })));
      const XI = ((window.BC_TCX || {})[bid] || {}).intro; if (XI && XI[c0] && XI[c0].genre) out.append(card('2. Ce passage', el('div', { class: 'p', text: XI[c0].genre })));
      out.append(card('Liste des formes vue en cours', el('div', { class: 'tcg', text: 'Action de grâce · proverbes · légendes · liste généalogique · discours d\'adieu · textes législatifs · lamentations · oracle de jugement · oracle de salut · actes symboliques · récit de vision · logia · paraboles · récit de guérison · récit d\'exorcisme · récit de vocation · hymnes · liste de vertus ou de vices · codes domestiques · confession de foi · texte eucharistique · homélies / midrash' }), el('div', { class: 'muted', style: 'font-size:13px;margin-top:4px', text: 'Exemples du cours : Gn 49 ; Dt 33 ; Dt 6,4-9 ; Dt 26,5-9 ; Ps 95 ; Am 6,1-14 ; Rt 4,18-22 ; Mt 1,1-17 ; Mt 5,1-12 ; 1 Co 11,23-27 ; 1 Co 6,9-11 ; Mt 11,21-24.' })));
      out.append(card('3. Milieu de vie (Sitz im Leben) : questions', bullets(['Le texte a-t-il pu servir dans le culte, la liturgie, la prédication, la catéchèse, la controverse, l\'enseignement de la sagesse ?', 'Qui parle à qui, dans quelle situation ?', 'La forme est-elle celle de l\'oral (formules, rythme) ou de l\'écrit ?'])));
      [book_('g', 'Genres et formes')].forEach(x => x && out.append(x));
      out.append(el('div', { class: 'row', style: 'margin:8px 0' }, el('button', { class: 'btn sm', onclick: () => go('#/genres') }, ico('genres', 16), ' Fiches des genres littéraires')));
    } else if (key === 'traditions') {
      out.append(card('1. Citations de l\'Écriture', X.ci.length ? el('ul', { class: 'bul' }, X.ci.map(o => el('li', { text: citRef(o.nt) + ' cite ' + o.ot.map(citRef).join(' ; ') + (o.f ? ' (' + FOLLOW[o.f][0] + ')' : '') }))) : el('div', { class: 'p', text: 'Aucune citation explicite répertoriée.' })));
      const refs = new Set(); for (let c = c0; c <= cL; c++) Object.values((X.notesT || {})[c] || {}).flat().forEach(t => (t.match(/\b(?:[1-3] )?[A-Z][a-zé]{0,3} \d+[.,]\d+(?:[-–]\d+)?/g) || []).forEach(r => refs.add(r)));
      out.append(card('2. Allusions et renvois (notes de la TOB)', refs.size ? el('div', { class: 'tcg', text: [...refs].join(' ; ') }) : el('div', { class: 'p', text: 'Pas de renvoi dans les notes de la TOB.' })));
      out.append(card('3. Textes parallèles', X.pr.length ? el('ul', { class: 'bul' }, X.pr.slice(0, 10).map(p => el('li', null, el('b', { text: p.titre + ' : ' }), p.refs.map(([bb, r, l]) => (l ? '≈ ' : '') + book(bb).abbr + ' ' + r).join(' ; ')))) : el('div', { class: 'p', text: 'Aucun parallèle répertorié.' })));
      out.append(card('4. Motifs à suivre', el('div', { class: 'muted', style: 'font-size:13px', text: 'Mots-clés du passage : touchez-les dans le Parcours exégétique (étape 8) pour voir tous leurs emplois et suivre l\'histoire des motifs.' }), line('Mots dominants : ', X.top.slice(0, 8).map(([w]) => w).join(', '))));
    } else if (key === 'redaction') {
      const T2 = await ensureSyn(); const pers = X.pr.filter(p => p.refs.length > 1);
      if (!pers.length) out.append(card('Pas de texte parallèle', el('div', { class: 'p', text: 'La critique de la rédaction s\'appuie surtout sur les parallèles (évangiles synoptiques, Samuel-Rois / Chroniques). Pour ce passage, observez les ajouts du rédacteur à l\'intérieur du livre : formules de liaison, commentaires du narrateur, cadres, sommaires.' })));
      for (const p of pers.slice(0, 2)) {
        const cols = [];
        for (const [bb, r, l] of p.refs) { if (l) continue; const vid = stat('jerusalem', bb) ? 'jerusalem' : 'segond'; await ensureBook(vid, bb); const P = passageVerses(vid, bb, r) || []; cols.push([bb, r, P.map(({ x }) => x.text).join(' ')]); }
        const sets = cols.map(([, , t]) => new Set(norm(t).split(/[^a-zà-ÿ]+/).filter(w => w.length > 3 && !STOPFR.has(w))));
        const box = el('div', { class: 'red-grid' });
        cols.forEach(([bb, r, t], i) => { const others = new Set(); sets.forEach((s2, k) => { if (k !== i) s2.forEach(w => others.add(w)); }); const own = [...sets[i]].filter(w => !others.has(w));
          box.append(el('div', { class: 'red-col' + (bb === bid ? ' on' : '') }, el('b', { text: book(bb).abbr + ' ' + r }), el('div', { class: 'p', style: 'font-size:14px', text: t.slice(0, 900) + (t.length > 900 ? '…' : '') }), el('div', { class: 'tcg' }, el('b', { text: 'Mots propres : ' }), own.slice(0, 18).join(', ') || '—'))); });
        out.append(card('Synopse : ' + p.titre, el('div', { class: 'muted', style: 'font-size:13px;margin:4px 0', text: 'Les « mots propres » sont ceux qu\'aucun parallèle n\'emploie (calcul sur la traduction de Jérusalem) : point de départ pour repérer les ajouts et la théologie de chaque rédacteur.' }), box,
          el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => { const ti = T2.indexOf(T2.find(t => t.pericopes.includes(p))); const pi = T2[ti] ? T2[ti].pericopes.indexOf(p) : 0; go('#/synopse/' + ti + '/' + pi); } }, ico('synopse', 16), ' Ouvrir la synopse complète')));
      }
      [book_('f', 'Formation du texte'), book_('th', 'Thèmes du rédacteur')].forEach(x => x && out.append(x));
    } else if (key === 'historique') {
      if (X.bi) out.append(card('1. Le livre dans son contexte', line('Auteur et date : ', X.bi.auteur || ''), X.bi.histoire ? line('Contexte : ', X.bi.histoire) : null));
      const A = await loadAtlas().catch(() => null), Lx = [];
      if (A) { const ix = A.idx[bid] || {}; for (let c = c0; c <= cL; c++) (ix[c] || []).forEach(i => { const p = A.places[i]; if (p[6].some(r => { const [bb, cc, vv] = r.split('.'); return bb === bid && +cc >= c0 && +cc <= cL && (+cc > c0 || +vv >= firstN) && (+cc < cL || +vv <= lastN); }) && !Lx.includes(p[0])) Lx.push(p[0]); }); }
      const here = (X.bi && X.bi.personnages || []).filter(p => p[0].split(/\s+et\s+|,\s*/).some(n => txt.includes(norm(n.split(' ')[0]))));
      out.append(card('2. Lieux et personnages du passage', line('Lieux : ', Lx.join(', ') || 'aucun lieu géolocalisé'), line('Personnages : ', here.map(p => p[0] + ' (' + p[1] + ')').join(' ; ') || '—'),
        el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin-top:6px' }, el('button', { class: 'btn sm', onclick: () => goCurp('atlas') }, ico('atlas', 16), ' Carte'), el('button', { class: 'btn sm', onclick: () => go('#/chrono/' + bid) }, ico('chrono', 16), ' Chronologie'))));
      const tn = []; for (let c = c0; c <= cL; c++) Object.entries((X.notesT || {})[c] || {}).forEach(([k, arr]) => { const n = parseInt(k, 10); if ((c === c0 && n < firstN) || (c === cL && n > lastN)) return; arr.filter(t => /roi|perse|égypt|assyri|babylon|rom|grec|ville|localité|mois|calendrier|an |année|gouverneur|temple|prêtre|loi/i.test(t)).forEach(t => tn.push([c, k, t])); });
      if (tn.length) out.append(card('3. Informations historiques des notes de la TOB', ...tn.map(([c, k, t]) => line(b.abbr + ' ' + c + ',' + k + ' : ', t))));
      [book_('d', 'Auteur, date et milieu'), book_('q', 'Questions disputées')].forEach(x => x && out.append(x));
    } else if (key === 'narrative') {
      const tm = []; fr.forEach(fx => { const m = fx.x.text.match(/\b(le lendemain|ce jour-là|en ce temps-là|aussitôt|alors|après cela|le soir|la nuit|le matin|le sabbat|trois jours|quarante jours|au point du jour|pendant la nuit)\b/gi); if (m) tm.push(T(fx) + ' : ' + [...new Set(m.map(s2 => s2.toLowerCase()))].join(', ')); });
      const dial = fr.filter(fx => /[«"]|dit :|dirent :|répondit/.test(fx.x.text)).map(T);
      const names = {}; fr.forEach(({ x }) => (x.text.match(/\b[A-ZÉÈÂ][a-zéèêëàâîïôöûüç]+(?:-[A-Z][a-zé]+)?/g) || []).forEach(n => { if (!/^(Le|La|Les|Et|Il|Elle|Ils|Je|Tu|Nous|Vous|Car|Mais|Or|Alors|Quand|Lorsque|Puis|Ainsi|Comme|Que|Qui|Si|Voici|Dieu|Seigneur|Après|En|Au|Aux|Ce|Cet|Cette|Ces|Pour|Sur|Dans|Un|Une|De|Du|Des|Ne|Non|Oui|Ô)$/.test(n)) names[n] = (names[n] || 0) + 1; }));
      const first = fr.filter(({ x }) => / (je |j'|nous )/i.test(' ' + x.text)).length;
      out.append(card('1. Narrateur', el('div', { class: 'p', text: first > fr.length / 3 ? 'Le récit contient beaucoup de « je / nous » : narrateur interne (récit à la première personne, comme les mémoires de Néhémie ou les sections « nous » des Actes).' : 'Narrateur surtout externe (récit à la troisième personne) : repérez ses commentaires et ce qu\'il sait des pensées des personnages.' })));
      out.append(card('2. Personnages', Object.keys(names).length ? el('div', { class: 'tcg', text: Object.entries(names).sort((a, z) => z[1] - a[1]).slice(0, 14).map(([n, k]) => n + ' (' + k + ')').join(' · ') }) : el('div', { class: 'p', text: 'Pas de personnage nommé.' }), el('div', { class: 'muted', style: 'font-size:13px;margin-top:4px', text: 'Qui agit ? Qui parle ? Qui reste silencieux ? Comment le narrateur juge-t-il chacun ?' })));
      out.append(card('3. Temps et rythme', tm.length ? el('ul', { class: 'bul' }, tm.map(t => el('li', { text: t }))) : el('div', { class: 'p', text: 'Peu d\'indicateurs de temps.' })));
      out.append(card('4. Dialogues', dial.length ? line('Paroles rapportées aux versets : ', dial.join(', ') + ' (' + Math.round(dial.length * 100 / Math.max(1, fr.length)) + ' % du passage).') : el('div', { class: 'p', text: 'Pas de dialogue : récit pur ou discours.' })));
      const A2 = await loadAtlas().catch(() => null), Lx2 = []; if (A2) { const ix = A2.idx[bid] || {}; for (let c = c0; c <= cL; c++) (ix[c] || []).forEach(i => { const p = A2.places[i]; if (!Lx2.includes(p[0]) && p[6].some(r => { const [bb, cc, vv] = r.split('.'); return bb === bid && +cc >= c0 && +cc <= cL && (+cc > c0 || +vv >= firstN) && (+cc < cL || +vv <= lastN); })) Lx2.push(p[0]); }); }
      const mv = fr.filter(({ x }) => /\b(entra|sortit|partit|alla|vint|monta|descendit|arriva|retourna|se rendit|s'en alla|traversa)\b/i.test(x.text)).map(T);
      out.append(card('5. Cadre (espace)', line('Lieux nommés : ', Lx2.join(', ') || 'aucun lieu géolocalisé'), line('Déplacements : ', mv.join(', ') || 'aucun'), el('div', { class: 'muted', style: 'font-size:13px;margin-top:4px', text: 'Les changements de lieu servent aussi à découper le récit (délimitation et structure).' })));
      out.append(card('6. Intrigue : à compléter', bullets(['Situation initiale :', 'Nœud (complication) :', 'Action transformatrice :', 'Dénouement :', 'Situation finale :'])));
      out.append(card('7. Intertextualité', X.ci.length ? el('ul', { class: 'bul' }, X.ci.map(o => el('li', { text: citRef(o.nt) + ' cite ' + o.ot.map(citRef).join(' ; ') }))) : el('div', { class: 'p', text: 'Pas de citation explicite : cherchez les allusions (scènes-types, mots rares).' }), el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => go('#/t/intertexte/' + bid + '/' + c0 + '/' + (pv || '')) }, ico('intertexte', 16), ' Technique de l\'intertextualité')));
    } else if (key === 'rhetorique') {
      out.append(card('1. Répétitions et inclusion', line('Mots répétés : ', X.top.map(([w, n]) => w + ' (' + n + ')').join(', ') || 'aucun'), line('Inclusion possible (premier et dernier verset) : ', X.incl.join(', ') || 'aucune')));
      const W = fr.map(({ x }) => new Set(norm(x.text).split(/[^a-zà-ÿ]+/).filter(w => w.length > 3 && !STOPFR.has(w))));
      const mir = []; for (let i = 0; i < Math.floor(W.length / 2); i++) { const j = W.length - 1 - i; const inter = [...W[i]].filter(w => W[j].has(w)); if (inter.length) mir.push(T(fr[i]) + ' ↔ ' + T(fr[j]) + ' : ' + inter.slice(0, 5).join(', ')); }
      out.append(card('2. Correspondances en miroir (chiasme possible)', el('div', { class: 'muted', style: 'font-size:13px;margin:4px 0', text: 'Mots communs au 1er et au dernier verset, au 2e et à l\'avant-dernier, etc. Une série de correspondances suggère une construction concentrique (A B C B\' A\').' }), mir.length ? el('ul', { class: 'bul' }, mir.map(t => el('li', { text: t }))) : el('div', { class: 'p', text: 'Pas de correspondance en miroir évidente.' })));
      const qn = fr.filter(({ x }) => /\?/.test(x.text)).map(T), imp = fr.filter(({ x }) => /\b(écoutez|voici|venez|allez|levez-vous|souviens-toi|sachez|prenez|faites|soyez)\b/i.test(x.text)).map(T);
      out.append(card('3. Procédés de persuasion', line('Questions (rhétoriques ou non) : ', qn.join(', ') || 'aucune'), line('Appels et impératifs : ', imp.join(', ') || 'aucun')));
      out.append(el('div', { class: 'row', style: 'margin:8px 0' }, el('button', { class: 'btn sm', onclick: () => goCurp('structure') }, ico('structure', 16), ' Carte complète des répétitions (texte original)')));
    }
    out.append(guide());
    out.append(el('div', { class: 'card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'MES NOTES — ' + M.t.toUpperCase() }), noteBox('meth_' + key + '_' + bid + '_' + c0, 'Vos observations pour cette critique…', 6)));
  }
  // ---------------- formation : typologie des fautes et critères
  const FAUTES2 = [
    ['acc', 'Haplographie', 'Ce qui est écrit deux fois dans le modèle n\'est copié qu\'une fois (exemple du cours : 1 Th 2,7, ἐγενήθημεν νήπιοι / ἤπιοι : le ν final du mot précédent écrit une ou deux fois).', 'Repérer une séquence de lettres ou de mots qui pourrait être doublée.', /haplographie/i],
    ['acc', 'Dittographie', 'Le copiste écrit deux fois une lettre, un mot ou une ligne (exemple du cours : Jn 13,14 dans le Vaticanus B 03).', 'Repérer une répétition inutile, surtout de mots identiques côte à côte.', /dittographie/i],
    ['acc', 'Homéotéleute (saut du même au même)', 'L\'œil saute d\'un mot à un mot identique (ou de même fin) plus loin : le texte intermédiaire disparaît (exemple du cours : Jn 3,17, « τὸν κόσμον » répété).', 'Le passage absent commence ou finit par le même mot que ce qui précède ou suit.', /homéotéleute|saut du même/i],
    ['acc', 'Homéoarcton', 'Même saut, à partir de débuts de mots ou de lignes semblables.', 'Deux lignes commencent de la même façon.', /homéoarcton/i],
    ['acc', 'Confusion de lettres semblables', 'Lettres de forme proche confondues : ד/ר, ב/כ, ו/י, ה/ח en hébreu ; Ε/Θ/Ο/Σ, ΛΛ/Μ en onciale grecque.', 'Les deux leçons ne diffèrent que par une lettre de forme voisine.', /confusion|onciale/i],
    ['acc', 'Métathèse', 'Inversion de deux lettres ou de deux mots.', 'Mêmes lettres dans un autre ordre.', /métathèse/i],
    ['acc', 'Mauvaise coupure des mots', 'Les manuscrits anciens écrivent sans espaces (scriptio continua) : les mots peuvent être mal séparés.', 'Les mêmes lettres donnent deux phrases différentes selon la coupure.', /coupure/i],
    ['acc', 'Itacisme et erreurs d\'audition', 'En grec tardif, η, ι, υ, ει, οι se prononcent « i », ο et ω pareil : erreurs sous la dictée ou de mémoire.', 'Les deux leçons se prononcent de la même façon (ἡμῖν / ὑμῖν).', /itacisme/i],
    ['acc', 'Erreur sur un chiffre ou un nom propre', 'Chiffres (souvent notés par des lettres) et noms rares sont fragiles à la copie.', 'Comparer avec les textes parallèles et la vraisemblance.', /chiffre|nom propre|noms propres/i],
    ['acc', 'Lacune et omission accidentelle', 'Ligne, verset ou mot sauté, manuscrit endommagé.', 'Le sens est interrompu ; d\'autres témoins ont le texte.', /lacune|omission accidentelle|ligne sautée|verset/i],
    ['vol', 'Corrections d\'orthographe et de grammaire', 'Le copiste « corrige » une forme qu\'il juge fautive ou maladroite (exemples du cours : Mc 1,2-3 ; He 3,6).', 'La variante améliore la langue ou lève une difficulté de style.', /orthographe|grammaire|attribution/i],
    ['vol', 'Harmonisation', 'Le copiste aligne le texte sur un passage parallèle mieux connu (synoptiques, citation de l\'AT ; exemple du cours : Lc 11,2-4 aligné sur Mt 6,9-13).', 'La variante reproduit exactement un autre passage.', /harmonis/i],
    ['vol', 'Glose et ajout explicatif', 'Une note marginale ou une précision entre dans le texte ; ajouts liturgiques (doxologies) ; exemple du cours : la finale longue de Marc (Mc 16,9-20).', 'La variante explique, précise ou ajoute une formule liturgique.', /ajout|glose|liturg|doxologie|insertion/i],
    ['vol', 'Correction théologique ou de convenance', 'Modification volontaire pour éviter une difficulté doctrinale ou morale (exemple du cours : « pas même le Fils » omis en Mt 24,36 ; corrections des scribes, tiqqunê sopherim).', 'La leçon corrigée est plus « facile » ou plus pieuse.', /correction|euphémisme|piété|difficulté/i],
    ['vol', 'Leçon conflate', 'Le copiste combine deux leçons qu\'il connaît.', 'La variante additionne les deux autres.', /conflate/i],
    ['non', 'Deux vocalisations ou deux lectures des mêmes consonnes', 'L\'hébreu s\'écrivait sans voyelles : les mêmes consonnes peuvent se lire autrement (TM / Septante). Ce n\'est pas une faute de copie.', 'Les consonnes sont identiques, seules les voyelles diffèrent.', /vocalisation|lectures|consonnes|ketiv/i],
    ['non', 'Différence de traduction ou d\'interprétation', 'Le traducteur (Septante, Vulgate) comprend autrement un texte identique.', 'Aucune différence dans le texte original ; seule la traduction diffère.', /traduction|interprétation/i],
    ['non', 'Deux éditions anciennes du texte', 'Certains livres ont circulé en deux formes (Jérémie, Samuel, Esther, Actes).', 'Les différences sont nombreuses et cohérentes sur tout un livre ou chapitre.', /deux formes|deux éditions|texte court|deux traditions/i]];
  function tcxAll() { const out = []; const X = window.BC_TCX || {}; for (const b in X) for (const c in X[b]) { if (c === 'intro') continue; for (const v in X[b][c]) (X[b][c][v] || []).forEach(e => { if (e.t === 'tc' && e.f) out.push([b, +c, +v, e]); }); } return out; }
  async function pageFautes() {
    setTop('Les fautes des copistes', 'Typologie, exemples et diagnostic', true);
    const v = view(); await loadTcx(); const all = tcxAll();
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'Pendant des siècles, la Bible a été copiée à la main. Les copistes ont commis des fautes involontaires (fatigue, ressemblance des lettres, saut de ligne) et parfois des modifications volontaires (pour expliquer, harmoniser ou corriger). D\'autres différences ne sont pas des fautes : deux lectures des mêmes consonnes, deux traductions, deux éditions anciennes. Savoir les reconnaître est la base de la critique textuelle.' }),
      el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin-top:8px' }, ['acc', 'vol', 'non'].map(k => diagChip(k, all.filter(a => a[3].f.k === k).length + ' cas commentés')))));
    [['acc', 'I. Corruptions non intentionnelles (fautes involontaires)'], ['vol', 'II. Corruptions intentionnelles (modifications volontaires)'], ['non', 'III. Ce qui n\'est pas une faute']].forEach(([k, titre]) => {
      v.append(el('div', { class: 'fam-h', text: titre.toUpperCase() }));
      FAUTES2.filter(f => f[0] === k).forEach(([kk, nom, def, rep, rx]) => {
        const ex = all.filter(([, , , e]) => e.f.k === kk && rx.test(e.f.t + ' ' + e.n)).slice(0, 8);
        const old = FAUTES.find(f => norm(f[0]).slice(0, 6) === norm(nom).slice(0, 6));
        v.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: nom }), el('div', { class: 'rs', text: def.slice(0, 95) + (def.length > 95 ? '…' : '') })), bd => {
          bd.append(el('div', { class: 'label', text: 'DÉFINITION' }), el('div', { class: 'p', text: def }), el('div', { class: 'label', text: 'COMMENT LA REPÉRER' }), el('div', { class: 'p', text: rep }));
          if (old) bd.append(el('div', { class: 'label', text: 'EXEMPLE CLASSIQUE' }), el('div', { class: 'p', text: old[2] }));
          if (ex.length) { bd.append(el('div', { class: 'label', text: 'EXEMPLES DANS L\'APPLICATION (touchez pour ouvrir)' })); ex.forEach(([b, c, n, e]) => bd.append(el('button', { class: 'ex-link', onclick: () => go('#/critique/' + b + '/' + c + '/' + n) }, el('b', { text: book(b).abbr + ' ' + c + ',' + n }), ' — « ' + e.fr + ' » : ', e.f.t))); }
        }, false));
      });
    });
  }
  async function pageCriteres() {
    setTop('Critères de la critique textuelle', 'Comment choisir entre deux leçons', true);
    const v = view();
    const S = [
      ['Les règles vues en cours (Dr Fatchéoun)', ['1. Rassembler les variantes disponibles.', '2. Lectio brevior, lectio probabilior : la leçon la plus courte est la plus probable.', '3. Lectio difficilior, lectio potior : la leçon la plus difficile est la meilleure.', '4. Expliquer les autres variantes : la bonne leçon explique l\'apparition des autres.', '5. Ce qui est le plus intrinsèquement probable : critique interne (style et pensée de l\'auteur).']],
      ['Que faire dans ton travail ? (cours)', ['Si tu peux le faire seul : lis l\'apparat critique de ta péricope (BHS ou GNT), repère les lieux variants, vérifie s\'ils ont une importance théologique, choisis la meilleure leçon en appliquant les règles et justifie ton choix.', 'Si tu ne connais pas assez le grec ou l\'hébreu : prends au moins 3 bons commentaires (WBC, Anchor Bible, Hermeneia, NIGTC) ; pour le NT, B. M. Metzger, A Textual Commentary on the Greek New Testament ; relève leurs discussions et leurs choix, pèse les arguments et décide.', 'Exemple du cours : He 3,2, « dans toute [ὅλῳ] sa maison » : absent de 𝔓13, 𝔓46 et B ; présent dans א, A, C, D… Le mot vient de Nb 12,7 : ajout par harmonisation ou omission ? Autre exemple : He 4,2.']],
      ['Vocabulaire technique (cours)', ['Apparat critique : notes en bas de page de l\'édition critique qui donnent les variantes et leurs témoins.', 'Leçon (variante) : une des formes du texte attestées.', 'Lieu variant : l\'endroit du texte où les manuscrits divergent.', 'Témoin : manuscrit, version ancienne ou citation d\'un Père qui atteste une leçon.', 'Vorlage : le texte hébreu (ou grec) que le traducteur avait sous les yeux.', 'Famille textuelle : groupe de manuscrits apparentés ; texte alexandrin (Égypte : א, B, 𝔓75) ; texte occidental (D, Vieille Latine) ; texte byzantin (majorité tardive).']],
      ['Démarche détaillée', ['Délimiter le lieu variant et relever toutes les leçons.', 'Classer les témoins de chaque leçon (date, famille, qualité).', 'Expliquer l\'origine de chaque leçon : corruption non intentionnelle, corruption intentionnelle, ou autre lecture.', 'Appliquer les critères externes, puis internes.', 'Retenir la leçon qui explique le mieux l\'apparition des autres.', 'Indiquer le degré de certitude et traduire.']],
      ['Critères externes (les témoins)', ['Âge : un témoin ancien est souvent meilleur, mais un manuscrit récent peut copier un modèle très ancien.', 'Peser plutôt que compter : la majorité des manuscrits (texte byzantin) est tardive.', 'Qualité : certains témoins sont réputés soigneux (Vaticanus, 𝔓75 pour le NT ; texte massorétique pour l\'AT).', 'Répartition géographique : une leçon attestée en Égypte, en Occident et en Orient est solide.', 'Familles de textes du NT : alexandrine (א, B, 𝔓75), occidentale (D, Vieille Latine), byzantine (majorité), césaréenne (discutée).']],
      ['Critères internes de copie (ce que le copiste a pu faire)', ['Lectio difficilior : la leçon la plus difficile est souvent originale, car les copistes facilitent.', 'Lectio brevior : la plus courte est souvent originale (les copistes ajoutent plus qu\'ils n\'omettent), sauf saut du même au même.', 'La leçon qui explique les autres est préférable.', 'Méfiance envers les harmonisations avec les passages parallèles.']],
      ['Critères internes de l\'auteur (ce que l\'auteur a pu écrire)', ['Accord avec le style et le vocabulaire de l\'auteur.', 'Accord avec le contexte immédiat et la pensée de l\'auteur.', 'Accord avec le milieu (araméismes, usages).']],
      ['Particularités de l\'Ancien Testament', ['Texte de base : le texte massorétique (Codex de Leningrad), soigneusement transmis.', 'La Septante peut traduire un texte hébreu différent (Vorlage) : il faut la « rétroverser » prudemment.', 'Qumrân montre la pluralité des textes avant le Ier siècle (textes proto-massorétiques, proches de la Septante, du Samaritain).', 'Autres témoins : Pentateuque samaritain, Targums, Peshitta, Vulgate.', 'La conjecture (correction sans témoin) est un dernier recours.']],
      ['Particularités du Nouveau Testament', ['Plus de 5 000 manuscrits grecs, des papyrus du IIe-IIIe siècle aux minuscules médiévales.', 'Les versions anciennes (latine, syriaque, copte) et les citations des Pères complètent le témoignage.', 'Éditions de référence : Nestle-Aland 28, UBS 5, SBLGNT.']],
      ['Exemples travaillés dans l\'application', ['He 3,2 : « dans toute sa maison » (exemple du cours)', 'Ne 6,9 : impératif ou 1re personne ? (deux lectures des mêmes consonnes)', 'Jn 1,18 : « Dieu Fils unique » ou « le Fils unique » ? (lectio difficilior)', 'Mc 16,9-20 : la finale longue (témoins anciens et critère externe)', 'Is 53,11 : « il verra la lumière » (apport de Qumrân)', '1 S 14,41 : la prière des Urim (saut du même au même)']]];
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'La critique textuelle cherche à retrouver le texte le plus proche de l\'original à partir des manuscrits. Il n\'y a pas de règle mécanique : on combine des critères externes (les témoins) et internes (les habitudes des copistes et le style de l\'auteur), en expliquant toujours l\'origine de chaque variante.' })));
    S.forEach(([t, L], i) => v.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: t })), bd => { bd.append(bullets(L)); if (i === S.length - 1) { const go2 = [['he', 3, 2], ['ne', 6, 9], ['jn', 1, 18], ['mk', 16, 9], ['is', 53, 11], ['1sa', 14, 41]]; bd.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin-top:6px' }, go2.map(([b, c, n]) => el('button', { class: 'btn sm', onclick: () => go('#/critique/' + b + '/' + c + '/' + n) }, book(b).abbr + ' ' + c + ',' + n)))); } }, i < 2)));
    v.append(el('div', { class: 'row', style: 'margin-top:8px' }, el('button', { class: 'btn', onclick: () => go('#/fautes') }, ico('fautes', 16), ' Typologie des fautes des copistes')));
  }
  // ================================================================ TECHNIQUES D'EXPLICATION DU TEXTE
  const TECH = [
    ['intertexte', 'Intertextualité', 'Le texte en dialogue avec d\'autres textes', 'Étudier les liens d\'un texte avec d\'autres textes : citations explicites, allusions, échos de mots ou de motifs, reprises d\'un récit-type. La Bible se lit elle-même : « le Nouveau Testament est caché dans l\'Ancien et l\'Ancien est dévoilé dans le Nouveau » (saint Augustin, cité par Dei Verbum 16).',
      ['Repérer les citations explicites (« comme il est écrit », « afin que s\'accomplisse »).', 'Repérer les allusions : expressions rares, images ou scènes qui rappellent un autre passage (le puits, la montagne, le désert, quarante jours…).', 'Vérifier l\'écho dans la langue originale : le même mot hébreu ou grec revient-il ? (outil « Occurrences »).', 'Comparer les deux contextes : qu\'apporte le texte source au texte qui le reprend ? Continuité, accomplissement, contraste ?', 'Évaluer : une allusion est solide si elle est rare, répétée, cohérente avec la pensée de l\'auteur et déjà perçue par la tradition.'],
      'Lc 24,13-35 : « il leur expliqua dans toutes les Écritures ce qui le concernait » ; la fraction du pain (24,30) renvoie à la multiplication des pains (9,16) et à la Cène (22,19) : mêmes quatre verbes (prendre, bénir, rompre, donner).', 'Distinguer citation, allusion et simple ressemblance ; ne pas voir des allusions partout (« parallélomanie »).'],
    ['lexique', 'Étude des mots-clés (analyse lexicale)', 'Le sens précis des mots importants', 'Repérer les mots qui portent le sens du passage et en chercher la signification exacte dans la langue originale, dans ce livre et dans toute la Bible.',
      ['Relever les mots répétés, les mots rares et les mots théologiquement chargés (alliance, gloire, justice, foi…).', 'Retrouver le mot hébreu ou grec (outil « Mot à mot ») et son sens de base (racine, étymologie, avec prudence).', 'Étudier ses emplois : chez le même auteur, dans le même livre, dans la Bible (outil « Occurrences »).', 'Choisir le sens qui convient dans ce contexte précis : un mot n\'a pas tous ses sens à la fois.'],
      'Jn 1,14 : « il a planté sa tente (ἐσκήνωσεν) parmi nous » évoque la Tente de la rencontre de l\'Exode, où résidait la gloire de Dieu (Ex 40,34).', 'Éviter l\'« erreur étymologique » : le sens d\'un mot dépend de son usage, pas seulement de sa racine.'],
    ['champ', 'Champs lexicaux et réseau sémantique', 'Les familles de mots qui organisent le texte', 'Regrouper les mots qui appartiennent au même domaine de sens (la lumière, le chemin, la nourriture, la royauté…) et voir comment ils structurent le texte et opposent des valeurs.',
      ['Lister les mots du passage et les regrouper par thèmes.', 'Repérer les oppositions (lumière / ténèbres, vie / mort, haut / bas, dedans / dehors).', 'Observer l\'évolution d\'un champ au fil du texte (de la tristesse à la joie, de l\'aveuglement à la vue).', 'Dégager ce que ces réseaux disent du message central.'],
      'Jn 9 : le champ de la vue (voir, aveugle, yeux, ouvrir) et celui de la lumière croisent la question de la foi : l\'aveugle voit, ceux qui disent voir deviennent aveugles (9,39-41).', 'Le regroupement doit partir du texte, non d\'idées préconçues.'],
    ['grammaire', 'Analyse grammaticale et syntaxique', 'Les verbes, les temps, les liens logiques', 'Observer la construction des phrases : sujets, temps et modes des verbes, mots de liaison (car, donc, mais, afin que), propositions principales et subordonnées.',
      ['Repérer qui agit : sujets des verbes, actif ou passif (le « passif divin » désigne Dieu sans le nommer).', 'Observer les temps et modes (en grec : aoriste, présent, parfait ; en hébreu : accompli, inaccompli, wayyiqtol narratif).', 'Relever les connecteurs logiques et tracer la ligne de l\'argument.', 'Repérer les impératifs, questions et formules de conclusion.'],
      'Mt 5,4 : « ils seront consolés » (passif divin) : c\'est Dieu qui consolera.', 'Ne pas surinterpréter un temps verbal : l\'aoriste ne signifie pas toujours « une fois pour toutes ».'],
    ['contexte', 'Lecture dans le contexte', 'Le passage dans son livre et dans la Bible', 'Lire le passage à la lumière de ce qui précède et de ce qui suit, de la section, du livre entier et de l\'ensemble du canon (Dei Verbum 12 : « l\'unité de toute l\'Écriture »).',
      ['Contexte immédiat : les versets juste avant et après.', 'Contexte de la section : où se situe le passage dans le plan du livre ?', 'Contexte du livre : thèmes et but de l\'auteur.', 'Contexte canonique : les autres textes bibliques sur le même sujet.'],
      'Mc 8,22-26 (l\'aveugle guéri en deux temps) précède la confession de Pierre qui « voit » à moitié (8,27-33) : le miracle éclaire la scène.', 'Un verset isolé de son contexte peut dire le contraire de ce que veut l\'auteur.'],
    ['figures', 'Figures de style et images', 'Métaphores, comparaisons, ironie, hyperboles', 'Repérer les procédés littéraires et les images, comprendre leur fonction et ne pas les lire « à la lettre » quand ils sont figurés.',
      ['Comparaisons (« comme », « semblable à ») et métaphores (« Je suis la lumière »).', 'Hyperboles (« si ton œil… arrache-le »), antithèses, paradoxes (« les derniers seront premiers »).', 'Ironie et double sens (fréquents chez Jean).', 'Anthropomorphismes : Dieu décrit avec des traits humains.', 'Pour chaque figure : que veut-elle faire comprendre ou ressentir ?'],
      'Jn 3,3 : ἄνωθεν signifie à la fois « de nouveau » et « d\'en haut » ; Nicodème comprend le premier sens, Jésus vise le second.', 'Le genre littéraire décide de ce qui est figuré (Dei Verbum 12).'],
    ['typologie', 'Typologie et accomplissement', 'Figures de l\'Ancien Testament réalisées dans le Christ', 'Reconnaître dans des personnes, événements ou institutions de l\'AT des « types » qui annoncent et préfigurent leur accomplissement dans le Christ et l\'Église (1 Co 10,6 ; Rm 5,14 ; CEC 128-130).',
      ['Identifier le type (Adam, Isaac, l\'agneau pascal, la manne, le serpent d\'airain, Jonas…).', 'Vérifier que le NT lui-même ou la tradition fait le lien.', 'Noter la ressemblance et le dépassement (« il y a ici plus que Jonas », Mt 12,41).', 'Respecter le sens littéral du texte de l\'AT avant d\'en montrer l\'accomplissement.'],
      'Jn 3,14 : « comme Moïse éleva le serpent dans le désert (Nb 21,9), ainsi faut-il que le Fils de l\'homme soit élevé ».', 'Ne pas inventer des correspondances arbitraires (allégorisme).'],
    ['actualisation', 'Conclusion théologique et monde devant le texte', 'Du sens établi à sa portée aujourd\'hui', 'D\'abord la conclusion théologique : ce que l\'explication dit de Dieu, du Christ, de l\'Église (exigée par le Dr Fatchéoun). Ensuite, pour un mémoire seulement, le « monde devant le texte » : l\'intérêt du texte pour les débats théologiques et les questions sociales, ecclésiales et pastorales (à laisser de côté dans ses travaux de recherche).',
      ['Formuler en quelques points clairs l\'acquis théologique de l\'explication.', 'Pour l\'application : présenter le contexte d\'aujourd\'hui avec rigueur (sciences sociales : enquêtes, chiffres, données).', 'Montrer comment les résultats exégétiques éclairent ce contexte : un dialogue critique entre les trois mondes.', 'Accepter qu\'il puisse ne pas y avoir de « rencontre » : le dire est aussi un résultat.'],
      'Amos : on ne dit pas « c\'était comme ça au temps d\'Amos, c\'est pareil aujourd\'hui » ; on étudie les facteurs au temps d\'Amos, comment ils fonctionnent, puis on dégage des propositions.', 'Faire une homélie ; prendre le texte pour prétexte ; le concordisme ; partir d\'une question pastorale et la plaquer sur le texte.']];
  const STOPSTR = { g: new Set(['3588', '2532', '846', '1161', '1722', '1519', '3754', '1537', '1063', '3756', '3361', '4314', '1909', '1223', '2443', '3739', '3778', '1473', '4771', '2076', '1510', '5613', '2228', '235', '3767', '1487', '5100', '5101', '575', '3326', '5259', '3844', '2596', '4012', '3762', '1438', '2257', '3450', '4675', '5216', '2249', '5210', '3165', '3427', '4571', '4671', '3004', '3956', '4862', '1096', '240', '2064', '4160', '2192', '3708', '2036', '3708', '1492', '5037', '3303', '3762', '3779', '5119', '2539', '1565', '3739', '3745', '4219', '4459', '2235', '1909']),
    h: new Set(['853', '834', '3588', '413', '5921', '3605', '3808', '4480', '854', '518', '1571', '3651', '2088', '1931', '589', '859', '1992', '1961', '559', '5704', '3644', '6440', '6258', '408', '5973', '8033', '2063', '428', '3541', '2009', '4100', '3068', '430', '6213', '5414', '1980', '3212', '935', '3318', '7725', '1696', '3117', '1121', '376', '3027', '1571', '7200', '8085', '3045', '6965', '3427', '5221', '369', '3426', '310', '6440']) };
  async function passLemmas(X) {
    const L = X.nt ? 'g' : 'h', bid = X.bid; if (!X.nt && !HEBB.has(bid)) return null;
    const ok = await loadScript('data/m/' + L + '/' + bid + '.js', () => morphs[L + '/' + bid]); await loadScript('data/m/lex_' + L + '.js', () => lexs[L]);
    const M = morphs[L + '/' + bid]; if (!M) return null; const cnt = {};
    for (let c = X.c0; c <= X.cL; c++) Object.entries(M[c] || {}).forEach(([vn, ws]) => { const n = +vn; if ((c === X.c0 && n < X.firstN) || (c === X.cL && n > X.lastN)) return;
      ws.forEach(w => { const s = X.nt ? w[3] : ((w[1] || '').split('/').map(x => x.trim()).find(x => /^\d/.test(x)) || '').replace(/\s*[a-z+]$/, '').replace(/\s.*/, ''); if (s && !STOPSTR[L].has(s)) cnt[s] = (cnt[s] || 0) + 1; }); });
    const lex = lexs[L] || {};
    return { L, list: Object.entries(cnt).sort((a, z) => z[1] - a[1]).slice(0, 14).map(([s, k]) => { const e = lex[s] || []; return { s, k, w: e[0] || '', tr: e[1] || '', g: e[5] ? e[5].split(',')[0] : (e[2] || '').split(/[;,(]/)[0] }; }) };
  }
  async function pageTechniques() {
    setTop('Techniques d\'explication du texte', 'Intertextualité, mots-clés, figures, contexte…', true);
    const v = view(), cp = CURP.get();
    v.append(el('div', { class: 'card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'RAPPEL DU COURS (DR FATCHÉOUN)' }), bullets(['Ces outils servent à l\'analyse exégétique (2e partie) : questions lexicales et sémantiques, problèmes grammaticaux, intertextualité si applicable, éclairage par le contexte large, l\'AT et la littérature extrabiblique.', 'L\'explication suit la structure dégagée, pas le texte verset par verset, et se concentre sur votre question exégétique.', 'Vos observations d\'abord, puis les commentaires pour vérifier et entrer en conversation.'])));
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'Les méthodes (historico-critique, narrative, rhétorique…) donnent le cadre ; les techniques sont les outils concrets pour expliquer un texte, quelle que soit la méthode. Chaque fiche présente la technique, ses étapes, un exemple et ses pièges ; le bouton « Appliquer » l\'utilise sur votre passage avec les données de l\'application.' })));
    TECH.forEach(([k, t, sub, def, et, ex, piege]) => v.append(acc(el('div', { class: 'row grow', style: 'gap:10px;align-items:center' }, icoC(k), el('div', { class: 'grow' }, el('div', { class: 'tt', text: t }), el('div', { class: 'rs', text: sub }))), bd => {
      bd.append(el('div', { class: 'label', text: 'DÉFINITION' }), el('div', { class: 'p', text: def }), el('div', { class: 'label', text: 'COMMENT FAIRE' }), el('ol', { class: 'bul' }, et.map(x => el('li', { text: x }))),
        el('div', { class: 'label', text: 'EXEMPLE' }), el('div', { class: 'p', text: ex }), el('div', { class: 'label', text: 'PIÈGE À ÉVITER' }), el('div', { class: 'p', text: piege }),
        el('button', { class: 'btn primary', style: 'margin-top:10px', onclick: () => go('#/t/' + k + (cp ? '/' + cp.b + '/' + cp.c + '/' + (cp.vr || '') : '')) }, ico('techniques', 16), ' Appliquer à ' + (cp ? cp.label : 'un passage')));
    }, false)));
  }
  async function pageTech(key, pb, pc, pv) {
    const T = TECH.find(x => x[0] === key); if (!T) return go('#/techniques');
    const [k, titre, sub, def, et, ex, piege] = T;
    const cp = CURP.get(); if (!pb && cp) { pb = cp.b; pc = cp.c; pv = cp.vr; }
    const b0 = book(pb) || book('lc');
    setTop(titre, sub, true);
    const v = view();
    const sel = el('select', { class: 'field' }, GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => el('option', { value: id, selected: id === b0.id, text: book(id).name })))));
    const chI = el('input', { class: 'field', type: 'number', min: 1, value: pc || 24, inputmode: 'numeric' }), vI = el('input', { class: 'field', value: pb ? (pv || '') : '13-35', placeholder: 'versets (vide = chapitre)' });
    v.append(el('div', { class: 'card' }, el('div', { class: 'form-grid' }, el('div', null, el('div', { class: 'muted', text: 'Livre' }), sel), el('div', null, el('div', { class: 'muted', text: 'Chapitre' }), chI), el('div', null, el('div', { class: 'muted', text: 'Versets' }), vI)),
      el('button', { class: 'btn primary', style: 'margin-top:10px;width:100%;height:44px', onclick: () => go('#/t/' + key + '/' + sel.value + '/' + chI.value + '/' + vI.value.trim()) }, 'Appliquer à ce passage')));
    const guide = open => acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'La technique : définition, étapes, exemple' })), bd => bd.append(el('div', { class: 'p', text: def }), el('ol', { class: 'bul' }, et.map(x => el('li', { text: x }))), el('div', { class: 'label', text: 'EXEMPLE' }), el('div', { class: 'p', text: ex }), el('div', { class: 'label', text: 'PIÈGE À ÉVITER' }), el('div', { class: 'p', text: piege })), open);
    if (!pb) { v.append(guide(true)); return; }
    const out = el('div', { class: 'muted', text: 'Analyse en cours…' }); v.append(out);
    let X; try { X = await critData(b0.id, pc, pv); await loadLivres(); } catch (e) { out.textContent = 'Passage introuvable : vérifiez le livre, le chapitre et les versets.'; return; }
    out.innerHTML = ''; out.className = '';
    const { b, bid, c0, cL, firstN, lastN } = X;
    CURP.set({ b: bid, c: c0, vr: (pv || '').trim(), label: b.abbr + ' ' + c0 + (pv ? ',' + pv : '') });
    const fr = X.P[X.fr1] || [], R = ({ c, x }) => c + ',' + (x.lab || x.n);
    const card = (t, ...kids) => el('div', { class: 'card' }, el('div', { class: 'tt', text: t }), ...kids);
    const line = (a, t) => el('div', { class: 'tcg' }, el('b', { text: a }), t);
    const hint = t => el('div', { class: 'muted', style: 'font-size:13px;margin:4px 0', text: t });
    out.append(el('div', { class: 'card gold' }, el('div', { class: 'tt', text: titre + ' — ' + b.name + ' ' + c0 + ',' + firstN + '-' + lastN }), el('div', { class: 'p', style: 'font-size:14px', text: fr.map(({ c, x }) => (x.lab || x.n) + ' ' + x.text).join(' ').slice(0, 1400) + (fr.length > 25 ? '…' : '') })));
    const lemCard = async (titre2, txt) => { const Lm = await passLemmas(X); if (!Lm || !Lm.list.length) return null;
      return card(titre2, hint(txt), el('div', { class: 'kw-grid' }, Lm.list.map(o => el('button', { class: 'ex-link', onclick: () => go('#/occurrences/' + Lm.L + '/' + o.s) }, el('b', { class: X.nt ? '' : 'orig', text: o.w + ' ' }), (o.tr ? o.tr + ' — ' : '') + (o.g || '') + ' (' + o.k + '× ; voir tous les emplois)')))); };
    if (key === 'intertexte') {
      out.append(card('1. Citations explicites', X.ci.length ? el('ul', { class: 'bul' }, X.ci.map(o => el('li', { text: citRef(o.nt) + ' cite ' + o.ot.map(citRef).join(' ; ') + (o.f ? ' — ' + FOLLOW[o.f][0] : '') }))) : el('div', { class: 'p', text: 'Aucune citation explicite répertoriée pour ce passage.' }),
        el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => go('#/citations') }, ico('citations', 16), ' Toutes les citations AT → NT')));
      const fm = fr.filter(({ x }) => /il est écrit|comme dit|afin que s.accompl|selon les écritures|dans les écritures|moïse|les prophètes|david dit|la loi/i.test(x.text)).map(R);
      out.append(card('2. Formules qui renvoient à l\'Écriture', fm.length ? line('Versets : ', fm.join(' ; ')) : el('div', { class: 'p', text: 'Pas de formule d\'introduction de citation.' })));
      const refs = new Set(); for (let c = c0; c <= cL; c++) Object.entries((X.notesT || {})[c] || {}).forEach(([kk, arr]) => { const n = parseInt(kk, 10); if ((c === c0 && n < firstN) || (c === cL && n > lastN)) return; arr.forEach(t => (t.match(/\b(?:[1-3] )?[A-Z][a-zé]{0,3} \d+[.,]\d+(?:[-–]\d+)?/g) || []).forEach(r => refs.add(r))); });
      out.append(card('3. Allusions et renvois signalés (notes de la TOB)', hint('Textes que les notes rapprochent du passage : à ouvrir et comparer.'), refs.size ? el('div', { class: 'tcg', text: [...refs].slice(0, 60).join(' ; ') }) : el('div', { class: 'p', text: 'Aucun renvoi dans les notes.' })));
      out.append(card('4. Textes parallèles', X.pr.length ? el('ul', { class: 'bul' }, X.pr.slice(0, 10).map(p => el('li', null, el('b', { text: p.titre + ' : ' }), p.refs.map(([bb, r, l]) => (l ? '≈ ' : '') + book(bb).abbr + ' ' + r).join(' ; ')))) : el('div', { class: 'p', text: 'Aucun parallèle répertorié.' })));
      const lc = await lemCard('5. Échos dans la langue originale', 'Mots significatifs du passage : touchez-en un pour voir tous ses emplois dans la Bible et repérer les textes qui partagent le même vocabulaire (indice d\'allusion).'); if (lc) out.append(lc);
      out.append(card('6. Évaluer une allusion : grille', el('ul', { class: 'bul' }, ['Disponibilité : l\'auteur et ses lecteurs connaissaient-ils le texte source ?', 'Volume : combien de mots ou de motifs communs ? Sont-ils rares ?', 'Récurrence : l\'auteur cite-t-il ailleurs ce même texte ?', 'Cohérence : le rapprochement éclaire-t-il le sens du passage ?', 'Histoire de l\'interprétation : les Pères ou les commentateurs l\'ont-ils vu ?'].map(x => el('li', { text: x })))));
    } else if (key === 'lexique' || key === 'champ') {
      out.append(card('Mots répétés dans la traduction', line('', X.top.map(([w, n]) => w + ' (' + n + ')').join(', ') || 'aucun')));
      const lc = await lemCard(key === 'lexique' ? 'Mots-clés dans la langue originale' : 'Vocabulaire original (base des champs lexicaux)', key === 'lexique' ? 'Touchez un mot pour voir son sens et tous ses emplois dans la Bible.' : 'Regroupez ces mots par familles de sens et repérez les oppositions.'); if (lc) out.append(lc);
      if (key === 'champ') {
        const PAIRS = [['lumière', 'ténèbres'], ['vie', 'mort'], ['ciel', 'terre'], ['haut', 'bas'], ['jour', 'nuit'], ['juste', 'méchant'], ['voir', 'aveugle'], ['premier', 'dernier'], ['riche', 'pauvre'], ['chair', 'esprit'], ['vérité', 'mensonge'], ['joie', 'tristesse'], ['monter', 'descendre'], ['bénédiction', 'malédiction']];
        const t2 = norm(fr.map(({ x }) => x.text).join(' ')); const fo = PAIRS.filter(([a, z]) => t2.includes(norm(a).slice(0, 5)) && t2.includes(norm(z).slice(0, 5)));
        out.append(card('Oppositions présentes', fo.length ? line('', fo.map(([a, z]) => a + ' / ' + z).join(' · ')) : el('div', { class: 'p', text: 'Pas d\'opposition classique détectée.' })));
        const grid = el('div'); ['Champ 1 :', 'Champ 2 :', 'Champ 3 :'].forEach((l, i) => grid.append(el('div', { class: 'label', text: l }), noteBox('champ_' + bid + '_' + c0 + '_' + i, 'Mots de ce champ…', 2)));
        out.append(card('Vos champs lexicaux', grid));
      }
    } else if (key === 'grammaire') {
      const pas = fr.filter(({ x }) => /\b(sera|seront|fut|furent|a été|ont été|sont) (\w+és?|\w+ées?|\w+is|\w+us)\b/i.test(x.text)).map(R);
      const con = {}; fr.forEach(fx => (fx.x.text.match(/\b(car|donc|mais|afin que|pour que|c'est pourquoi|ainsi|or|parce que|lorsque|alors)\b/gi) || []).forEach(m => (con[m.toLowerCase()] = con[m.toLowerCase()] || []).push(R(fx))));
      const imp = fr.filter(({ x }) => /!|\b(allez|venez|écoutez|voyez|soyez|faites|prenez|lève-toi|va|viens)\b/i.test(x.text)).map(R), qs = fr.filter(({ x }) => /\?/.test(x.text)).map(R);
      out.append(card('Verbes au passif (passif divin possible)', hint('À vérifier dans le grec ou l\'hébreu : un passif sans agent désigne souvent Dieu.'), line('', pas.join(' ; ') || 'aucun repéré')));
      out.append(card('Connecteurs logiques', Object.keys(con).length ? el('ul', { class: 'bul' }, Object.entries(con).map(([w, r]) => el('li', null, el('b', { text: '« ' + w + ' » : ' }), [...new Set(r)].join(', ')))) : el('div', { class: 'p', text: 'Peu de connecteurs.' })));
      out.append(card('Impératifs, exclamations et questions', line('Impératifs / exclamations : ', imp.join(', ') || 'aucun'), line('Questions : ', qs.join(', ') || 'aucune')));
      out.append(el('div', { class: 'row', style: 'margin:8px 0' }, el('button', { class: 'btn', onclick: () => go('#/analyse/' + bid + '/' + c0 + '/' + firstN) }, ico('recherche', 16), ' Mot à mot (temps, modes, analyse)')));
    } else if (key === 'contexte') {
      out.append(card('Contexte immédiat', X.prev ? line('Avant : ', X.prev.text) : null, X.next ? line('Après : ', X.next.text) : null, hint('Le début et la fin sont-ils une vraie coupure ? Le passage répond-il à une question posée avant ?')));
      const LB = (window.BC_LIVRES || {})[bid] || {};
      if (LB.p && LB.p.length) out.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Le passage dans le plan du livre' })), bd => bd.append(bullets(LB.p)), true));
      if (LB.th && LB.th.length) out.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Thèmes du livre' })), bd => bd.append(bullets(LB.th)), false));
      out.append(card('Contexte canonique', X.pr.length ? line('Parallèles : ', X.pr.slice(0, 8).map(p => p.titre).join(' ; ')) : el('div', { class: 'p', text: 'Pas de parallèle direct ; cherchez les mots-clés dans d\'autres livres.' }), el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => go('#/intro/' + bid) }, ico('glossaire2', 16), ' Introduction au livre')));
    } else if (key === 'figures') {
      const F = [[/\bcomme\b|semblable à|pareil à|tel que/i, 'Comparaisons'], [/\bje suis (le|la|l')/i, 'Métaphores « Je suis… »'], [/\?/, 'Questions (rhétoriques ?)'], [/!/, 'Exclamations'], [/premiers?.*derniers?|derniers?.*premiers?|perd.*trouv|humili.*élev|élev.*humili/i, 'Paradoxes et renversements'], [/main du seigneur|bras|yeux du seigneur|bouche du seigneur|narines|colère du seigneur|le seigneur se repentit|regretta/i, 'Anthropomorphismes'], [/mille|tous|jamais|toujours|chameau|montagne/i, 'Hyperboles possibles']];
      const found = F.map(([rx, l]) => [l, fr.filter(({ x }) => rx.test(x.text)).map(R)]).filter(([, r]) => r.length);
      out.append(card('Figures repérées automatiquement', hint('Repérage par indices : lisez chaque verset pour confirmer la figure et dire sa fonction.'), found.length ? el('ul', { class: 'bul' }, found.map(([l, r]) => el('li', null, el('b', { text: l + ' : ' }), r.join(', ')))) : el('div', { class: 'p', text: 'Aucun indice net.' })));
      out.append(card('Images du passage', line('Mots concrets répétés : ', X.top.slice(0, 10).map(([w]) => w).join(', '))));
    } else if (key === 'typologie') {
      const TY = [['agneau', 'L\'agneau pascal (Ex 12) → le Christ immolé (Jn 1,29 ; 1 Co 5,7)'], ['manne', 'La manne (Ex 16) → le pain de vie (Jn 6)'], ['serpent', 'Le serpent d\'airain (Nb 21) → le Christ élevé (Jn 3,14)'], ['jonas', 'Jonas (Jon 2) → la résurrection (Mt 12,40)'], ['adam', 'Adam → le Christ, nouvel Adam (Rm 5 ; 1 Co 15)'], ['moïse', 'Moïse → le Christ, nouveau législateur (Mt 5)'], ['déluge', 'Le déluge (Gn 7) → le baptême (1 P 3,20-21)'], ['mer', 'Le passage de la mer (Ex 14) → le baptême (1 Co 10,1-2)'], ['rocher', 'Le rocher (Ex 17) → le Christ (1 Co 10,4)'], ['melchisédech', 'Melchisédech (Gn 14) → le sacerdoce du Christ (He 7)'], ['isaac', 'Isaac offert (Gn 22) → le Fils livré (Rm 8,32)'], ['temple', 'Le Temple → le corps du Christ (Jn 2,21)'], ['pain', 'Le pain (manne, pains de proposition) → l\'Eucharistie'], ['pâque', 'La Pâque → la Pâque du Christ'], ['désert', 'Le désert, l\'épreuve d\'Israël → l\'épreuve de Jésus (Mt 4)'], ['berger', 'Le berger (Ez 34 ; Ps 23) → le bon Pasteur (Jn 10)'], ['david', 'David → le Messie fils de David']];
      const t2 = norm(fr.map(({ x }) => x.text).join(' ')); const fo = TY.filter(([w]) => t2.includes(norm(w)));
      out.append(card('Types possibles dans ce passage', fo.length ? el('ul', { class: 'bul' }, fo.map(([, l]) => el('li', { text: l }))) : el('div', { class: 'p', text: 'Aucun type classique repéré par les mots du passage.' }), hint('Vérifiez que le NT ou la tradition fait ce lien, et respectez d\'abord le sens littéral.')));
      if (X.ci.length) out.append(card('Citations (pistes d\'accomplissement)', el('ul', { class: 'bul' }, X.ci.map(o => el('li', { text: citRef(o.nt) + ' ← ' + o.ot.map(citRef).join(' ; ') })))));
    } else if (key === 'actualisation') {
      const qs = ['Conclusion théologique : ce que le texte dit de Dieu :', '… du Christ :', '… de l\'Église et du croyant :', 'Pour un mémoire : contexte d\'aujourd\'hui étudié (données, sources) :', 'Pour un mémoire : ce que les résultats exégétiques y apportent (sans concordisme) :'];
      const box = el('div'); qs.forEach((q, i) => box.append(el('div', { class: 'label', text: q.toUpperCase() }), noteBox('actu_' + bid + '_' + c0 + '_' + i, '…', 2)));
      out.append(card('Grille d\'actualisation', box));
      const LB = (window.BC_LIVRES || {})[bid] || {}; if (LB.th && LB.th.length) out.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Thèmes théologiques du livre' })), bd => bd.append(bullets(LB.th)), false));
    }
    out.append(guide(false));
    out.append(el('div', { class: 'card' }, el('div', { class: 'label', style: 'margin-top:0', text: 'MES NOTES — ' + titre.toUpperCase() }), noteBox('tech_' + key + '_' + bid + '_' + c0, 'Vos observations…', 6)));
    out.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin:8px 0' }, TECH.filter(x => x[0] !== key).map(x => el('button', { class: 'btn sm', onclick: () => go('#/t/' + x[0] + '/' + bid + '/' + c0 + '/' + (pv || '')) }, x[1]))));
  }
  // ================================================================ INTRODUCTION EXÉGÉTIQUE D'UN LIVRE
  const LIVK = [['p', 'Plan et structure'], ['g', 'Genres littéraires et formes'], ['f', 'Formation du texte : sources, traditions, rédaction'], ['d', 'Auteur, date et milieu'], ['t', 'Histoire du texte (critique textuelle)'], ['q', 'Questions disputées'], ['th', 'Thèmes théologiques'], ['m', 'Ce que chaque méthode peut apporter'], ['r', 'Réception : Nouveau Testament, Pères, liturgie']];
  const loadLivres = () => Promise.all(['livres1', 'livres2', 'livres3'].map(f => loadScript('data/' + f + '.js', () => window.BC_LIVRES && window.BC_LIVRES[f === 'livres1' ? 'gn' : f === 'livres2' ? 'ps' : 'mt']))).then(() => window.BC_LIVRES || {});
  function livreBlock(bid, keys, open) {
    const X = (window.BC_LIVRES || {})[bid]; if (!X) return null;
    const box = el('div');
    LIVK.filter(([k]) => (!keys || keys.includes(k)) && X[k] && X[k].length).forEach(([k, t]) => box.append(el('div', { class: 'label', text: t.toUpperCase() }), bullets(X[k])));
    return box;
  }
  async function pageIntro(bid) {
    const b = book(bid) || book('ne');
    setTop('Introduction exégétique', b.name, true);
    const v = view();
    const sel = el('select', { class: 'field', onchange: e => go('#/intro/' + e.target.value) }, GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => el('option', { value: id, selected: id === b.id, text: book(id).name })))));
    v.append(el('div', { class: 'card' }, el('div', { class: 'muted', text: 'Livre' }), sel));
    const [L, BI] = await Promise.all([loadLivres(), loadBookInfo(), loadScript('data/biblio.js', () => window.BC_BIBLIO)]);
    const X = L[b.id];
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'tt', text: b.name }), el('div', { class: 'p', style: 'margin-top:4px', text: 'Tout ce qu\'il faut savoir sur ce livre pour un travail exégétique, quelle que soit la méthode : plan, genres et formes, sources et formation, date et milieu, histoire du texte, débats, thèmes, apports des méthodes, réception.' }),
      el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin-top:8px' }, el('button', { class: 'btn sm', onclick: () => go('#/book/' + b.id) }, ico('read', 16), ' Lire le livre'), el('button', { class: 'btn sm', onclick: () => go('#/atlas/' + b.id + '/1') }, ico('atlas', 16), ' Carte'), el('button', { class: 'btn sm', onclick: () => go('#/chrono/' + b.id) }, ico('chrono', 16), ' Chronologie'))));
    const bi = BI[b.id];
    if (bi) v.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'En bref : auteur, contexte, personnages' })), bd => { bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Auteur et date : ' }), bi.auteur || ''), el('div', { class: 'tcg' }, el('b', { text: 'Contexte : ' }), bi.histoire || '')); if (bi.personnages) bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Personnages : ' }), bi.personnages.map(p => p[0] + ' (' + p[1] + ')').join(' ; '))); }, false));
    if (X) LIVK.forEach(([k, t], i) => { if (X[k] && X[k].length) v.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: t })), bd => bd.append(bullets(X[k])), i < 2)); });
    const list = ((window.BC_BIBLIO || {}).B || {})[b.id] || [];
    if (list.length) v.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', text: 'Commentaires de référence' })), bd => list.forEach(t => bd.append(el('div', { class: 'bib-item' }, el('span', { text: t }), el('a', { href: '#', class: 'bib-link', onclick: e => { e.preventDefault(); openUrl('https://search.worldcat.org/search?q=' + encodeURIComponent(t.split(',').slice(0, 2).join(' '))); } }, 'Trouver en bibliothèque ↗')))), false));
    v.append(el('div', { class: 'muted', style: 'font-size:12.5px;margin-top:8px', text: 'Synthèse rédigée pour Bible Comparée d\'après les positions communes des introductions et commentaires de référence (Bible de Jérusalem, TOB, grandes collections citées). Les hypothèses sont présentées comme telles ; à vérifier et approfondir dans les commentaires.' }));
  }
  // ================================================================ PARCOURS EXÉGÉTIQUE : toutes les étapes pour un passage
  const GENRE_HINT = { pent: 'Récits (origines, patriarches, Exode) et textes législatifs : distinguer récit, loi, généalogie, poème.', hist: 'Récit historiographique : narration orientée par une lecture théologique de l\'histoire ; repérer aussi listes, discours, prières, lettres citées.', poet: 'Poésie et sagesse : parallélisme, images, genres du psaume (hymne, supplication, action de grâce), proverbe, dialogue sapientiel.', proph: 'Oracles prophétiques : formule du messager, oracle de jugement ou de salut, récit de vocation, vision, action symbolique.', ev: 'Évangile : récits (miracle, controverse, vocation, passion) et paroles (parabole, sentence, discours).', ep: 'Lettre : adresse, action de grâce, corps argumentatif, exhortation (parénèse), salutations.', apo: 'Apocalypse : visions, symboles, chiffres, hymnes célestes, lettres aux Églises.' };
  async function pageParcours(pb, pc, pv) {
    const cp = CURP.get();
    if (!pb && cp) { pb = cp.b; pc = cp.c; pv = cp.vr; }
    const b0 = book(pb) || book('ne');
    setTop('Parcours exégétique', 'Toutes les étapes de l\'exégèse, réglées sur votre passage', true);
    const v = view();
    const sel = el('select', { class: 'field' }, GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => el('option', { value: id, selected: id === b0.id, text: book(id).name })))));
    const chI = el('input', { class: 'field', type: 'number', min: 1, value: pc || 6, inputmode: 'numeric' }), vI = el('input', { class: 'field', value: pb ? (pv || '') : '1-19', placeholder: 'ex. 1-19 (vide = chapitre entier)' });
    v.append(el('div', { class: 'card' }, el('div', { class: 'form-grid' }, el('div', null, el('div', { class: 'muted', text: 'Livre' }), sel), el('div', null, el('div', { class: 'muted', text: 'Chapitre' }), chI), el('div', null, el('div', { class: 'muted', text: 'Versets' }), vI)),
      el('button', { class: 'btn primary', style: 'margin-top:10px;width:100%;height:44px', onclick: () => go('#/parcours/' + sel.value + '/' + chI.value + '/' + vI.value.trim()) }, 'Ouvrir le parcours de ce passage')));
    if (!pb) { v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'Le parcours exégétique rassemble, pour un passage, tout ce que l\'application sait : texte, traductions, variantes, structure, genre, contexte, lieux, parallèles, citations, mots-clés en hébreu ou en grec traduits, notes de la TOB, bibliographie. Chaque étape a sa consigne et votre zone de notes (reliée à votre Labo).' }))); return; }
    const out = el('div', { class: 'muted', text: 'Préparation du parcours…' }); v.append(out);
    let X, L, BI;
    try {
      [X, L] = await Promise.all([ficheBlocks(b0.id, +pc, (pv || '').trim(), '__data', { vers: (store('fiche_vers') || 'jerusalem,tob').split(',') }), ensureLabo(), loadTcx(), loadScript('data/biblio.js', () => window.BC_BIBLIO), loadAtlas().catch(() => null), loadLivres()]);
    } catch (e) { out.textContent = 'Passage introuvable : vérifiez le livre, le chapitre et les versets.'; return; }
    out.innerHTML = ''; out.className = '';
    const { b, bid, nt, base, c0, cL, firstN, lastN } = X;
    const lab = b.abbr + ' ' + c0 + ',' + firstN + (lastN !== firstN || cL !== c0 ? '-' + (cL !== c0 ? cL + ',' : '') + lastN : '');
    CURP.set({ b: bid, c: c0, vr: (pv || '').trim(), label: b.abbr + ' ' + c0 + (pv ? ',' + pv : '') });
    if (!store('note_passage').trim()) store('note_passage', lab);
    const TX = (window.BC_TCX || {})[bid] || {}, XC = TX[c0] || {}, XI = TX.intro && TX.intro[c0];
    const xIn = (n, t) => Object.keys(XC).map(Number).filter(k => k >= firstN && k <= lastN).sort((a, z) => a - z).flatMap(k => XC[k].filter(e => e.t === t).map(e => [k, e]));
    const dos = store('note_passage').trim();
    out.append(el('div', { class: 'card gold' }, el('div', { class: 'tt', text: b.name + ' ' + c0 + ',' + firstN + '-' + lastN }),
      el('div', { class: 'muted', style: 'font-size:13px;margin-top:4px', text: base.length + ' versets · méthode générale en 13 étapes · vos notes sont celles de votre Labo' + (dos && norm(dos).indexOf(norm(b.abbr + ' ' + c0)) < 0 ? ' (attention : votre dossier porte actuellement sur « ' + dos + ' »)' : '') + '.' }),
      el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin-top:8px' }, el('button', { class: 'btn sm', onclick: () => goCurp('read') }, ico('read', 16), ' Lire'), el('button', { class: 'btn sm', onclick: () => go('#/labo') }, ico('labo', 16), ' Mon dossier'), el('button', { class: 'btn sm primary', onclick: () => { store('fiche_notes', '1'); goCurp('fiche'); } }, ico('fiche', 16), ' Fiche Word avec mes notes'))));
    out.append(acc(el('div', { class: 'row grow' }, el('div', { class: 'num', text: 'i' }), el('div', null, el('div', { class: 'tt', text: 'Introduction exégétique au livre de ' + b.name.replace(/^(Le livre de |Le |La |Les |L')/, '') }), el('div', { class: 'rs', text: 'Plan, genres et formes, sources, date, histoire du texte, débats, thèmes, méthodes' }))), bd => { const lb = livreBlock(bid); if (lb) bd.append(lb); bd.append(el('button', { class: 'btn sm', style: 'margin-top:8px', onclick: () => go('#/intro/' + bid) }, ico('glossaire2', 16), ' Ouvrir la page complète')); }, false));
    const stepsL = L.steps;
    const tool = (ic, t, k) => el('button', { class: 'btn sm', onclick: () => goCurp(k) }, ico(ic, 16), ' ' + t);
    const pBox = (...k) => el('div', { class: 'p' }, ...k);
    const versesOf = id => (X.P[id] || []).map(({ c, x }) => el('div', { class: 'pv' }, el('sup', { text: (c !== c0 ? c + ',' : '') + (x.lab || x.n) + ' ' }), id === X.orig ? (x.orig || x.text) : x.text));
    const D = {
      0: bd => { bd.append(el('div', { class: 'label', text: 'LE TEXTE (' + X.vers(X.fr1).name.toUpperCase() + ')' }), el('div', { class: 'passage-txt' }, versesOf(X.fr1))); },
      1: bd => {
        bd.append(pBox('Le passage va de ' + b.abbr + ' ' + c0 + ',' + firstN + ' à ' + cL + ',' + lastN + ' (' + base.length + ' versets).' + (X.pers.length ? ' Péricope de la synopse : « ' + X.pers.map(p => p.titre).join(' », « ') + ' ».' : '')));
        if (X.prev) bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Verset qui précède (' + c0 + ',' + X.prev.n + ') : ' }), X.prev.text));
        if (X.next) bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Verset qui suit (' + cL + ',' + X.next.n + ') : ' }), X.next.text));
        if (XI && XI.titre) bd.append(el('div', { class: 'retenir' }, el('b', { text: 'Unité : ' }), XI.titre));
        const lp = livreBlock(bid, ['p']); if (lp) bd.append(lp);
      },
      2: async bd => {
        const xt = xIn(0, 'tc');
        bd.append(pBox(xt.length ? xt.length + ' lieux variants étudiés en détail (texte massorétique, Septante, Vulgate), ' : '', X.tcl.length + ' variante(s) ou ketiv/qeré relevés automatiquement.'));
        xt.slice(0, 3).forEach(([n, e]) => bd.append(el('div', { class: 'tcg' }, el('b', { text: b.abbr + ' ' + c0 + ',' + n + ' — « ' + e.fr + ' » : ' }), e.n.split(/\.\s(?=[A-ZÉÈÀ«])/)[0].replace(/\.$/, '') + '.')));
        if (xt.length > 3) bd.append(el('div', { class: 'muted', style: 'font-size:13px', text: '… et ' + (xt.length - 3) + ' autres dans la page Critique textuelle.' }));
        { const ntk = nt, okM = !(ntk ? NTMS_BOOKS : DSS_BOOKS).has(bid) ? false : await loadScript('data/' + (ntk ? 'ntms/' : 'dss/') + bid + '.js', () => (ntk ? window.NTMSD : window.DSSD) && (ntk ? window.NTMSD : window.DSSD)[bid]);
          const DD = ((ntk ? window.NTMSD : window.DSSD) || {})[bid], CC = DD && DD[c0]; let wit = new Set(), nv = 0, ab = 0;
          if (CC) Object.entries(CC).forEach(([k, L]) => { const n = +k; if (n < firstN || n > lastN) return; L.forEach(e => { wit.add(e.s); if (e.abs) ab++; nv += (e.v || []).filter(x => x.k !== 'or').length; }); });
          bd.append(el('div', { class: 'tcg' }, el('b', { text: ntk ? 'Manuscrits grecs antérieurs à 400 : ' : 'Manuscrits de Qumrân : ' }), wit.size ? wit.size + ' témoin(s), ' + nv + ' différence(s) de sens' + (ab ? ', ' + ab + ' absence(s) de verset' : '') + ' (détail dans la critique textuelle).' : 'aucun témoin pour ce passage dans les données disponibles.')); }
        const lt = livreBlock(bid, ['t']); if (lt) bd.append(lt);
        bd.append(el('div', { class: 'row', style: 'margin-top:6px' }, tool('critique', 'Ouvrir la critique textuelle complète (manuscrits, Qumrân, versions)', 'critique')));
      },
      3: bd => {
        const ids = X.V;
        bd.append(el('div', { class: 'pscroll' }, el('table', { class: 'ptable' }, el('tr', null, el('th', { text: 'v.' }), ids.map(id => el('th', { text: X.vers(id).short || X.vers(id).name }))),
          base.slice(0, 12).map(({ c, x }) => el('tr', null, el('td', { class: 'vcol', text: x.n }), ids.map(id => { const y = (X.P[id] || []).find(z => z.c === c && z.x.n === x.n); return el('td', { class: id === X.orig && !nt ? 'rtl' : '', text: y ? (id === X.orig ? (y.x.orig || y.x.text) : y.x.text) : '—' }); }))))));
        if (base.length > 12) bd.append(el('div', { class: 'muted', style: 'font-size:13px', text: 'Tableau limité aux 12 premiers versets : voir l\'exégèse comparée pour la suite.' }));
        bd.append(el('div', { class: 'row', style: 'margin-top:6px' }, tool('exegese', 'Comparer toutes les versions', 'exegese')));
      },
      4: bd => {
        bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Mots répétés : ' }), X.top.map(([w, n]) => w + ' (' + n + ')').join(', ') || 'aucun'));
        bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Inclusion possible (premier et dernier verset) : ' }), X.incl.join(', ') || 'aucune'));
        bd.append(el('div', { class: 'row', style: 'margin-top:6px' }, tool('structure', 'Analyser la structure (répétitions, chiasme)', 'structure')));
      },
      5: bd => {
        const g = b.group, hint = GENRE_HINT[g] || GENRE_HINT[nt ? (bid === 're' ? 'apo' : ['mt', 'mk', 'lc', 'jn'].includes(bid) ? 'ev' : 'ep') : 'hist'];
        bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Genre du livre : ' }), hint));
        if (XI && XI.genre) bd.append(el('div', { class: 'retenir' }, el('b', { text: 'Ce passage : ' }), XI.genre));
        const lg = livreBlock(bid, ['g']); if (lg) bd.append(lg);
        bd.append(el('div', { class: 'row', style: 'margin-top:6px' }, el('button', { class: 'btn sm', onclick: () => go('#/genres') }, ico('genres', 16), ' Reconnaître le genre')));
      },
      6: bd => {
        if (X.bi) { bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Auteur et date : ' }), X.bi.auteur || '')); if (X.bi.histoire) bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Contexte : ' }), X.bi.histoire)); }
        const txt = norm(base.map(({ x }) => x.text).join(' '));
        const here = (X.bi && X.bi.personnages || []).filter(p => p[0].split(/\s+et\s+|,\s*/).some(n => txt.includes(norm(n.split(' ')[0]))));
        if (here.length) bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Personnages présents : ' }), here.map(p => p[0] + ' (' + p[1] + ')').join(' ; ')));
        const A = window.BC_ATLAS, Lx = [];
        if (A) { const ix = A.idx[bid] || {}; for (let c = c0; c <= cL; c++) (ix[c] || []).forEach(i => { const p = A.places[i]; if (p[6].some(r => { const [bb, cc, vv] = r.split('.'); return bb === bid && +cc >= c0 && +cc <= cL && (+cc > c0 || +vv >= firstN) && (+cc < cL || +vv <= lastN); }) && !Lx.includes(p[0])) Lx.push(p[0]); }); }
        bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Lieux : ' }), Lx.join(', ') || 'aucun lieu géolocalisé'));
        const ld = livreBlock(bid, ['d']); if (ld) bd.append(ld);
        bd.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin-top:6px' }, tool('atlas', 'Carte du passage', 'atlas'), el('button', { class: 'btn sm', onclick: () => go('#/chrono/' + bid) }, ico('chrono', 16), ' Chronologie')));
      },
      7: bd => {
        if (X.pr.length) X.pr.slice(0, 10).forEach(p => bd.append(el('div', { class: 'tcg' }, el('b', { text: p.titre + ' : ' }), p.refs.map(([bb, r, l]) => (l ? '≈ ' : '') + book(bb).abbr + ' ' + r).join(' ; '))));
        else bd.append(pBox('Aucun texte parallèle répertorié dans la synopse de l\'application.'));
        const lf = livreBlock(bid, ['f']); if (lf) bd.append(lf);
        if (X.ci.length) bd.append(el('div', { class: 'label', text: 'CITATIONS DE L\'ÉCRITURE' }), ...X.ci.map(o => el('div', { class: 'tcg', text: citRef(o.nt) + ' cite ' + o.ot.map(citRef).join(' ; ') + (o.f ? ' (' + FOLLOW[o.f][0] + ')' : '') })));
        bd.append(el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap;margin-top:6px' }, tool('synopse', 'Synopse', 'synopse'), el('button', { class: 'btn sm', onclick: () => go('#/citations') }, ico('citations', 16), ' Citations AT → NT')));
      },
      8: async bd => {
        const L2 = nt ? 'g' : 'h', okM = await loadScript('data/m/' + L2 + '/' + bid + '.js', () => morphs[L2 + '/' + bid]).catch(() => false);
        await loadScript('data/m/lex_' + L2 + '.js', () => lexs[L2]);
        const M = morphs[L2 + '/' + bid] || {}, lx = lexs[L2] || {}, cnt = {};
        const SKIP = nt ? /^(3588|2532|1161|846|1722|1519|3754|3739|3756|1063|3361|1537|575|4314|1909|1223|3326|2596|5259|4012|2443|5613|235|3767|1437|1487|1510|1473|4771|2249|5210|3778|1565|302|5037|2228|5100|5101)$/ : /^(853|413|5921|834|3588|3808|3605|1961|559|4480|5704|1571|2088|1931|1992|589|859|3651|6258|518|8033|854|5973|408|2009|3966)$/;
        for (let c = c0; c <= cL; c++) Object.entries(M[c] || {}).forEach(([vn, ws]) => { const n = +vn; if ((c === c0 && n < firstN) || (c === cL && n > lastN)) return; ws.forEach(w => { const sn = nt ? w[3] : ((w[1] || '').split('/').map(x => x.trim()).find(x => /^\d/.test(x)) || '').replace(/\s*[a-z+]$/, '').replace(/\s.*/, ''); if (!sn || SKIP.test(sn)) return; if (!nt && /^HNp/.test(w[2] || '')) return; if (nt && /^N-----/.test(w[2]) && /^[A-ZΑ-Ω]/.test(w[1])) return; if (/name of|an Israelite|a place in|a city|a son of/i.test((lx[sn] || [])[2] || '')) return; cnt[sn] = (cnt[sn] || 0) + 1; }); });
        const kw = Object.entries(cnt).sort((a, z) => z[1] - a[1]).slice(0, 14);
        if (kw.length) bd.append(el('div', { class: 'label', text: 'MOTS-CLÉS DU PASSAGE (' + (nt ? 'GREC' : 'HÉBREU') + ', TRADUITS)' }), el('div', { class: 'kw-grid' }, kw.map(([sn, n]) => { const e = lx[sn] || []; return el('button', { class: 'kw-card', onclick: () => go('#/occurrences/' + L2 + '/' + sn) }, el('div', { class: nt ? 'serif' : 'orig rtl', style: 'font-size:19px', text: e[0] || '' }), el('div', { class: 'tcx-tr', text: e[1] || '' }), el('div', { class: 'tcx-fr', text: (e[5] || (e[2] || '').split(/[;,(]/)[0]) }), el('div', { class: 'muted', style: 'font-size:12px', text: n + '× ici · ' + (nt ? 'G' : 'H') + sn })); })),
          el('div', { class: 'muted', style: 'font-size:12px;margin-top:4px', text: 'Touchez un mot pour voir tous ses emplois dans la Bible. Équivalents français calculés sur les traductions françaises ; sens détaillé (anglais) : lexique de Strong.' }));
        const ex = xIn(0, 'ex');
        if (ex.length) { bd.append(el('div', { class: 'label', text: 'NOTES EXÉGÉTIQUES VERSET PAR VERSET' })); ex.forEach(([n, e]) => bd.append(tcxNode(b, c0, n, e))); }
        const tn = [];
        for (let c = c0; c <= cL; c++) Object.entries((X.notesT || {})[c] || {}).forEach(([k, arr]) => { const n = parseInt(k, 10); if ((c === c0 && n < firstN) || (c === cL && n > lastN)) return; arr.forEach(t => tn.push([c, k, t])); });
        if (tn.length) { bd.append(el('div', { class: 'label', text: 'NOTES DE LA TOB SUR CE PASSAGE' })); tn.forEach(([c, k, t]) => bd.append(el('div', { class: 'tcg' }, el('b', { text: b.abbr + ' ' + c + ',' + k + ' : ' }), t))); }
      },
      9: bd => {
        const BB = (window.BC_BIBLIO || {}).B || {}, list = BB[bid] || [];
        const wc = t => 'https://search.worldcat.org/search?q=' + encodeURIComponent(t.replace(/,.*?,\s*(Waco|Philadelphia|Garden|Neuchâtel|Paris|Genève|Grand|Édimbourg|Minneapolis|Stuttgart|Berlin|Atlanta|Louisville).*$/, '').replace(/[.]/g, ' ').slice(0, 120));
        bd.append(el('div', { class: 'label', text: 'COMMENTAIRES DE RÉFÉRENCE (BIBLIOTHÈQUE)' }));
        list.forEach(t => bd.append(el('div', { class: 'bib-item' }, el('span', { text: t }), el('a', { href: '#', class: 'bib-link', onclick: e => { e.preventDefault(); openUrl(wc(t)); } }, 'Trouver en bibliothèque ↗'))));
        const it = L.intros && L.intros[bid]; if (it && it.refs && it.refs.length) bd.append(el('div', { class: 'muted', style: 'font-size:13px;margin-top:4px', text: 'Voir aussi : ' + it.refs.join(' ; ') }));
        bd.append(el('div', { class: 'label', text: 'RESSOURCES LIBRES EN LIGNE (DOMAINE PUBLIC)' }));
        ((window.BC_BIBLIO || {}).LIBRES || []).forEach(([t, u]) => bd.append(el('a', { class: 'link', href: '#', onclick: e => { e.preventDefault(); openUrl(u); } }, el('span', { class: 'lt', text: t + ' ↗' }))));
        bd.append(linksPanel(b, c0, firstN, 'LIENS DIRECTS POUR ' + lab));
        if (b.sef) bd.append(el('a', { class: 'link', href: '#', onclick: e => { e.preventDefault(); openUrl('https://www.sefaria.org/' + b.sef.replace(/ /g, '_') + '.' + c0 + '.' + firstN + '-' + lastN + '?lang=bi&with=all'); } }, el('span', { class: 'lt', text: 'Sefaria : commentaires juifs classiques du passage (Rashi, Ibn Ezra, Malbim…) ↗' }), el('span', { class: 'ld', text: 'hébreu et anglais' })));
      },
      10: bd => {
        const lq = livreBlock(bid, ['q', 'm']); if (lq) bd.append(lq);
        bd.append(el('div', { class: 'retenir' }, 'Le Concile demande d\'interpréter l\'Écriture en tenant compte « du contenu et de l\'unité de toute l\'Écriture », de « la Tradition vivante de toute l\'Église » et de « l\'analogie de la foi ».', el('br'), el('span', { class: 'muted', style: 'font-size:12px', text: 'CONCILE VATICAN II, Constitution dogmatique Dei Verbum, 18 novembre 1965, n° 12.' })));
        if (X.ci.length) bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Unité des deux Testaments : ' }), X.ci.map(o => citRef(o.nt) + ' / ' + o.ot.map(citRef).join(' ; ')).join(' · ')));
        const refs = new Set(); for (let c = c0; c <= cL; c++) Object.values((X.notesT || {})[c] || {}).flat().forEach(t => (t.match(/\b(?:[1-3] )?[A-Z][a-zé]{0,3} \d+[.,]\d+(?:[-–]\d+)?/g) || []).forEach(r => refs.add(r)));
        if (refs.size) bd.append(el('div', { class: 'tcg' }, el('b', { text: 'Passages parallèles indiqués par la TOB (à relire) : ' }), [...refs].join(' ; ')));
      },
      11: bd => { const lr = livreBlock(bid, ['th', 'r']); if (lr) bd.append(lr); bd.append(pBox('Relisez le passage dans la prière (lectio divina) : que dit le texte ? que me dit-il ? que lui répondre ? quelle conversion appelle-t-il pour l\'Église et pour moi aujourd\'hui ?')); },
      12: bd => { bd.append(pBox('Votre fiche Word reprend automatiquement le texte, les traductions, les variantes, la structure, les parallèles, les lieux… et vos notes de chaque étape.'), el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, el('button', { class: 'btn primary', onclick: () => { store('fiche_notes', '1'); goCurp('fiche'); } }, ico('fiche', 16), ' Préparer la fiche Word'), el('button', { class: 'btn', onclick: () => go('#/labo') }, ico('labo', 16), ' Voir mon dossier'))); }
    };
    stepsL.forEach(st => {
      const key = st.noteKey || ('step_' + st.num), has = store('note_' + key).trim().length > 0;
      out.append(acc(el('div', { class: 'row grow' }, el('div', { class: 'num', text: st.num }), el('div', null, el('div', { class: 'tt', text: st.titre }), el('div', { class: 'rs', text: st.resume }), has ? el('div', { class: 'saved', text: '✎ notes enregistrées' }) : null)), async body => {
        body.append(el('div', { class: 'label', style: 'margin-top:4px', text: 'POUR CE PASSAGE' }));
        const box = el('div'); body.append(box);
        try { await (D[st.num] || (() => {}))(box); } catch (e) { box.append(el('div', { class: 'muted', text: 'Données indisponibles pour cette étape.' })); }
        body.append(acc(el('div', { class: 'grow' }, el('div', { class: 'tt', style: 'font-size:15px', text: 'La méthode : consignes et questions' })), b2 => { for (const s2 of st.sections) { b2.append(el('div', { class: 'label', text: s2.titre.toUpperCase() })); b2.append(bullets(s2.items)); } }, false));
        body.append(el('div', { class: 'label', text: 'MES NOTES (LABO)' }), noteBox(key, 'Vos observations pour cette étape…', 5));
      }, st.num === 0));
    });
  }
  // ================================================================ MÉMORISATION DE VERSETS (répétition espacée)
  const MEMO_INT = [0, 1, 3, 7, 14, 30, 90];
  const memoGet = () => { try { return JSON.parse(store('memo') || '[]'); } catch (e) { return []; } };
  const memoSet = L => store('memo', JSON.stringify(L));
  const MEMO_START = ['jn 3,16', 'ps 23,1-3', 'mt 11,28-29', 'ro 8,28', 'ph 4,13', 'is 41,10', 'prv 3,5-6', 'jos 1,9', 'mt 28,19-20', '1co 13,4-7', 'ga 2,20', 'jr 29,11', 'ps 119,105', 'he 11,1', 'mt 6,33', 'ro 12,2', '2ti 3,16-17', 'lc 1,38', 'jn 14,6', 'eph 2,8-9', 'mi 6,8', 'ps 51,12', 'mt 5,3', 'jn 1,14', '1jn 4,8'];
  function memoAdd(bid, ref, vid) {
    const L = memoGet(); const k = bid + ' ' + ref;
    if (L.some(x => x.k === k)) return toast('Déjà dans vos versets à mémoriser.');
    L.push({ k, v: vid || 'jerusalem', b: 0, due: Date.now() }); memoSet(L); toast('Ajouté à « Mémoriser » : ' + book(bid).abbr + ' ' + ref);
  }
  async function memoText(c) {
    const [bid, ref] = c.k.split(' '); const vid = stat(c.v, bid) ? c.v : 'jerusalem';
    await ensureBook(vid, bid); return (passageVerses(vid, bid, ref) || []).map(({ x }) => x.text).join(' ');
  }
  async function pageMemo() {
    setTop('Mémoriser des versets', 'Répétition espacée : chaque verset revient au bon moment', true);
    const v = view(); let L = memoGet();
    const due = L.filter(c => c.due <= Date.now());
    v.append(el('div', { class: 'card gold' }, el('div', { class: 'p', text: 'Révisez chaque jour quelques minutes. Un verset bien su revient de plus en plus tard (1, 3, 7, 14, 30, puis 90 jours) ; un verset oublié revient le lendemain.' }),
      el('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap;margin-top:8px' },
        el('button', { class: 'btn primary', disabled: !due.length, onclick: () => memoReview(due, 'recall') }, '🧠 Réviser (' + due.length + ' à revoir)'),
        el('button', { class: 'btn', disabled: !L.length, onclick: () => memoReview(L.slice().sort(() => Math.random() - 0.5), 'trous') }, '✎ Texte à trous'),
        el('button', { class: 'btn', onclick: () => { const vid = stat(store('readver'), 'jn') ? store('readver') : 'jerusalem'; MEMO_START.forEach(r => { const [b, x] = r.split(' '); if (!memoGet().some(c => c.k === r)) { const M = memoGet(); M.push({ k: r, v: vid, b: 0, due: Date.now() }); memoSet(M); } }); route(); } }, '＋ Versets classiques (25)')),
      el('div', { class: 'muted', style: 'margin-top:6px;font-size:13px', text: 'Pour ajouter un verset : en lecture, touchez-le puis « 🧠 Mémoriser ».' })));
    if (!L.length) return v.append(el('div', { class: 'muted', text: 'Aucun verset pour l\'instant.' }));
    const box = el('div', { class: 'card' });
    const days = t => { const d = Math.ceil((t - Date.now()) / 864e5); return d <= 0 ? 'à revoir' : 'dans ' + d + ' j'; };
    L.forEach((c, i) => { const [b, r] = c.k.split(' '); box.append(el('div', { class: 'prow', style: 'display:flex;gap:8px;align-items:center' }, el('b', { style: 'min-width:110px', text: book(b).abbr + ' ' + r }),
      el('span', { class: 'muted', style: 'flex:1', text: '★'.repeat(c.b) + '☆'.repeat(6 - c.b) + ' · ' + days(c.due) }),
      el('button', { class: 'btn sm', onclick: () => { const M = memoGet(); M.splice(i, 1); memoSet(M); route(); } }, '✕'))); });
    v.append(box);
  }
  async function memoReview(list, mode) {
    const v = view(); v.innerHTML = ''; let i = 0, ok = 0;
    const card = el('div', { class: 'card memo-card' }); v.append(card);
    const next = async () => {
      if (i >= list.length) { card.innerHTML = ''; card.append(el('div', { class: 'tt', text: 'Révision terminée' }), el('div', { class: 'p', text: ok + ' / ' + list.length + ' su(s).' }), el('button', { class: 'btn primary', onclick: () => route() }, 'Retour')); return; }
      const c = list[i], [b, r] = c.k.split(' '), txt = await memoText(c);
      card.innerHTML = '';
      card.append(el('div', { class: 'muted', text: (i + 1) + ' / ' + list.length }), el('div', { class: 'tt', style: 'font-size:22px;margin:6px 0', text: book(b).name + ' ' + r }));
      const grade = good => { const M = memoGet(); const m = M.find(x => x.k === c.k); if (m) { m.b = good ? Math.min(6, m.b + 1) : 0; m.due = Date.now() + MEMO_INT[good ? m.b : 1] * 864e5; memoSet(M); } if (good) ok++; i++; next(); };
      const gbtn = el('div', { class: 'row', style: 'gap:8px;margin-top:10px;flex-wrap:wrap' }, el('button', { class: 'btn', onclick: () => grade(false) }, '✗ À revoir'), el('button', { class: 'btn primary', onclick: () => grade(true) }, '✓ Je savais'));
      if (mode === 'recall') {
        const t = el('div', { class: 'memo-text hidden', text: txt });
        card.append(el('div', { class: 'muted', text: 'Récitez le verset de mémoire, puis vérifiez.' }), t, el('button', { class: 'btn', style: 'margin-top:8px', onclick: e => { t.classList.remove('hidden'); e.target.remove(); card.append(gbtn); } }, 'Afficher le texte'));
      } else {
        const words = txt.split(/(\s+)/); let hidden = 0;
        const t = el('div', { class: 'memo-text' }, words.map((w, k) => { if (/\s/.test(w) || w.length < 4 || (k / 2) % 3 !== 1) return w; hidden++; const s = el('span', { class: 'memo-hole', text: w[0] + '…', title: 'Touchez pour voir' }); s.onclick = () => { s.textContent = w; s.classList.add('shown'); }; return s; }));
        card.append(el('div', { class: 'muted', text: 'Retrouvez les mots manquants (' + hidden + '), touchez-les pour vérifier.' }), t, gbtn);
      }
    };
    next();
  }

  // ================================================================ MODE PROJECTION (cours, catéchèse)
  async function pageProjection(bid, vid, ch, from) {
    const b = book(bid); ch = +ch || 1; vid = stat(vid, bid) ? vid : 'jerusalem';
    const vid2 = store('proj2') || '';
    await ensureBook(vid, bid); if (vid2 && stat(vid2, bid)) await ensureBook(vid2, bid);
    const vs = (texts[vid + '/' + bid] || {})[ch] || [];
    if (!vs.length) return go('#/read/' + bid + '/' + vid + '/' + ch);
    let i = Math.max(0, vs.findIndex(x => x.n === (+from || vs[0].n)));
    const ov = el('div', { class: 'proj' }); document.body.append(ov);
    const close = () => { ov.remove(); document.removeEventListener('keydown', key); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); history.back(); };
    const showV = () => {
      const x = vs[i], y = vid2 && stat(vid2, bid) ? ((texts[vid2 + '/' + bid] || {})[ch] || []).find(z => z.n === x.n) : null;
      ov.innerHTML = '';
      const sz = Math.max(26, Math.min(64, Math.round(1800 / Math.sqrt((x.text.length + (y ? y.text.length : 0)) + 40))));
      ov.append(el('div', { class: 'proj-in' },
        el('div', { class: 'proj-ref', text: b.name + ' ' + ch + ',' + (x.lab || x.n) }),
        el('div', { class: 'proj-txt', style: 'font-size:' + sz + 'px' }, x.text),
        y ? el('div', { class: 'proj-txt2', style: 'font-size:' + Math.round(sz * 0.75) + 'px' }, y.orig || y.text) : null,
        el('div', { class: 'proj-foot' }, el('span', { text: version(vid).name + (y ? ' · ' + version(vid2).name : '') + '   ·   ' + (i + 1) + ' / ' + vs.length }), el('span', { text: SIGN }))),
        el('div', { class: 'proj-bar' }, el('button', { class: 'btn sm', onclick: e => { e.stopPropagation(); prev(); } }, '‹'), el('button', { class: 'btn sm', onclick: e => { e.stopPropagation(); nextV(); } }, '›'),
          el('select', { class: 'field', style: 'width:auto', onclick: e => e.stopPropagation(), onchange: e => { store('proj2', e.target.value); ov.remove(); document.removeEventListener('keydown', key); pageProjection(bid, vid, ch, vs[i].n); } }, el('option', { value: '', text: 'Une seule version' }), VERSIONS.filter(z => z.id !== vid && stat(z.id, bid)).map(z => el('option', { value: z.id, selected: z.id === vid2, text: '+ ' + z.name }))),
          el('button', { class: 'btn sm', onclick: e => { e.stopPropagation(); (ov.requestFullscreen ? ov.requestFullscreen() : Promise.resolve()).catch(() => {}); } }, '⛶ Plein écran'),
          el('button', { class: 'btn sm', onclick: e => { e.stopPropagation(); close(); } }, '✕ Quitter')));
    };
    const nextV = () => { if (i < vs.length - 1) { i++; showV(); } };
    const prev = () => { if (i > 0) { i--; showV(); } };
    const key = e => { if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); nextV(); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); } else if (e.key === 'Escape' && !document.fullscreenElement) close(); };
    document.addEventListener('keydown', key);
    ov.addEventListener('click', e => { if (e.target.closest('.proj-bar')) return; (e.clientX > innerWidth / 2 ? nextV : prev)(); });
    showV();
    setTop(b.name + ' ' + ch, 'Projection', true);
  }

  // ================================================================ STRUCTURE LITTÉRAIRE (répétitions, inclusion, chiasme)
  const STRUCT_COL = ['#E07B39', '#4A8FD8', '#4CAF7A', '#C05E8E', '#C9A55E', '#9B6BD3', '#d8554a', '#3fb5a8', '#b58b2a', '#7a8fd8', '#a36bd3', '#5fa83f'];
  async function pageStructure(bid, ch, vr, mode) {
    const b0 = book(bid) || book('lc');
    setTop('Structure littéraire', 'Répétitions, inclusions, symétries', true);
    const v = view();
    const sel = el('select', { class: 'field' }, GROUPS.map(g => el('optgroup', { label: g.name }, g.books.map(id => el('option', { value: id, selected: id === b0.id, text: book(id).name })))));
    const chI = el('input', { class: 'field', type: 'number', min: 0, value: ch || 1 }), vI = el('input', { class: 'field', value: vr || '', placeholder: 'ex. 13-35' });
    const modeS = el('select', { class: 'field' }, el('option', { value: 'fr', text: 'Sur le français (BJ)' }), el('option', { value: 'or', selected: mode === 'or', text: 'Sur l\'original (lemmes grecs / racines hébraïques)' }));
    v.append(el('div', { class: 'card' }, el('div', { class: 'form-grid' }, el('div', null, el('div', { class: 'muted', text: 'Livre' }), sel), el('div', null, el('div', { class: 'muted', text: 'Chapitre' }), chI), el('div', null, el('div', { class: 'muted', text: 'Versets' }), vI)),
      el('div', { style: 'margin-top:6px' }, modeS), el('button', { class: 'btn primary', style: 'margin-top:10px;width:100%;height:44px', onclick: () => go('#/structure/' + sel.value + '/' + chI.value + '/' + vI.value.trim() + '/' + modeS.value) }, 'Analyser la structure')));
    if (!bid) { v.append(el('div', { class: 'card' }, el('div', { class: 'p', text: 'Choisissez une péricope. L\'outil colore les mots répétés, dresse la carte de leurs emplois verset par verset et signale les indices de composition : inclusion (mêmes mots au début et à la fin), reprises symétriques (structure concentrique ou chiasme possible). Ces indices aident à proposer un plan ; ils se vérifient toujours par la lecture.' }))); return; }
    const b = book(bid), ref = ch + (vr ? ',' + vr : ''), nt = NTB.has(bid);
    const useOr = mode === 'or' && (nt || HEBB.has(bid));
    const vid = stat('jerusalem', bid) ? 'jerusalem' : 'segond';
    await ensureBook(vid, bid);
    const P = passageVerses(vid, bid, ref) || [];
    if (!P.length) return v.append(el('div', { class: 'muted', text: 'Passage introuvable.' }));
    // jetons par verset : [{show, key}]
    let toks;
    if (useOr) {
      const l = nt ? 'g' : 'h';
      await loadScript('data/m/' + l + '/' + bid + '.js', () => morphs[l + '/' + bid]);
      const M = morphs[l + '/' + bid] || {};
      if (nt) toks = P.map(({ c, x }) => ((M[c] || {})[x.n] || []).map(w => ({ show: w[0], key: w[1], pos: w[2][0] })));
      else toks = P.map(({ c, x }) => ((M[c] || {})[x.n] || []).map(w => { const parts = String(w[1]).split('/'), mor = String(w[2]).replace(/^H|^A/, '').split('/'); const k = parts[parts.length - 1].replace(/[a-z\s]+$/, '').trim(); return { show: w[0].replace(/\//g, ''), key: /^\d+$/.test(k) ? 'H' + k : '', pos: (mor[mor.length - 1] || '')[0] }; }));
    } else {
      toks = P.map(({ x }) => x.text.split(/([\p{L}'’-]+)/u).map(s => { if (!/\p{L}/u.test(s)) return { show: s, key: '' }; const n = norm(s).replace(/^(qu|[ldjmtsnc])['’]/, '').replace(/(s|x)$/, ''); return { show: s, key: n.length > 3 && !STOPFR.has(n) && !STOPFR.has(n + 's') ? n : '' }; }));
    }
    const SKIPPOS = new Set(['C', 'R', 'D', 'T', 'P', 'X', 'S']);
    const cnt = {}, where = {};
    toks.forEach((L, vi) => L.forEach(t => { if (!t.key || (useOr && SKIPPOS.has(t.pos))) return; if (useOr && nt && ['ὁ', 'καί', 'αὐτός', 'εἰμί', 'δέ', 'ἐν', 'εἰς', 'οὐ', 'ὅτι', 'λέγω', 'γάρ', 'σύ', 'ἐγώ'].includes(t.key)) return; cnt[t.key] = (cnt[t.key] || 0) + 1; (where[t.key] = where[t.key] || new Set()).add(vi); }));
    const rep = Object.keys(cnt).filter(k => cnt[k] >= 2 && where[k].size >= 2).sort((a, z) => cnt[z] - cnt[a]).slice(0, 12);
    const firstShow = {}; toks.forEach(L => L.forEach(t => { if (t.key && !firstShow[t.key]) firstShow[t.key] = (t.show || '').replace(/[^\p{L}\p{M}'’-]/gu, ''); }));
    const lab = k => useOr && nt ? k : (firstShow[k] || k);
    const col = {}; rep.forEach((k, i) => col[k] = STRUCT_COL[i]);
    const n = P.length;
    const incl = rep.filter(k => where[k].has(0) && where[k].has(n - 1));
    const sym = []; for (let i = 0; i < Math.floor(n / 2); i++) { const j = n - 1 - i; const common = rep.filter(k => where[k].has(i) && where[k].has(j)); if (common.length) sym.push([i, j, common]); }
    const text = el('div', { class: 'card' }, el('div', { class: 'tt', text: b.name + ' ' + ref + (useOr ? (nt ? ' — grec (lemmes)' : ' — hébreu (racines)') : ' — ' + version(vid).name) }),
      P.map(({ c, x }, vi) => el('div', { class: 'struct-v' + (useOr && !nt ? ' rtl orig' : '') }, el('sup', { text: c + ',' + x.n + ' ' }), toks[vi].map((t, k) => { const s = (useOr ? t.show + ' ' : t.show); return col[t.key] && !(useOr && SKIPPOS.has(t.pos)) ? el('mark', { class: 'struct-m', style: 'background:' + col[t.key] + '45;border-bottom:2px solid ' + col[t.key], title: lab(t.key) + ' (' + cnt[t.key] + ')', text: s }) : s; }))));
    // carte des répétitions
    const grid = el('div', { class: 'struct-grid', style: 'grid-template-columns:130px repeat(' + n + ',minmax(20px,1fr));min-width:' + (140 + 22 * n) + 'px' });
    grid.append(el('div'), ...P.map(({ c, x }) => el('div', { class: 'muted', style: 'font-size:10px;text-align:center', text: String(x.n) })));
    rep.forEach(k => { grid.append(el('div', { style: 'font-size:13px;color:' + col[k], text: lab(k) + ' ×' + cnt[k] })); for (let i = 0; i < n; i++) grid.append(el('div', { style: 'text-align:center' }, where[k].has(i) ? el('span', { class: 'struct-dot', style: 'background:' + col[k] }) : '')); });
    const ind = el('div', { class: 'card gold' }, el('div', { class: 'tt', text: 'Indices de composition' }),
      el('div', { class: 'p', style: 'margin-top:6px' }, el('b', { text: 'Inclusion : ' }), incl.length ? 'les mots ' + incl.map(k => '« ' + lab(k) + ' »').join(', ') + ' encadrent le passage (premier et dernier verset).' : 'aucune inclusion lexicale nette entre le premier et le dernier verset.'),
      el('div', { class: 'p', style: 'margin-top:6px' }, el('b', { text: 'Reprises symétriques : ' }), sym.length ? sym.map(([i, j, c2]) => 'v. ' + P[i].x.n + ' ↔ v. ' + P[j].x.n + ' (' + c2.slice(0, 3).map(lab).join(', ') + ')').join(' ; ') + (sym.length >= 3 ? '. Plusieurs reprises en miroir : une structure concentrique (A B … B\' A\') est possible.' : '.') : 'aucune reprise en miroir détectée.'),
      el('div', { class: 'p', style: 'margin-top:6px' }, el('b', { text: 'Mots-crochets : ' }), (() => { const L = []; for (let i = 0; i < n - 1; i++) { const c2 = rep.filter(k => where[k].has(i) && where[k].has(i + 1)); if (c2.length) L.push('v. ' + P[i].x.n + '-' + P[i + 1].x.n + ' (' + lab(c2[0]) + ')'); } return L.length ? L.slice(0, 8).join(' ; ') + ' : ces mots relient des versets voisins.' : 'aucun.'; })()),
      el('div', { class: 'muted', style: 'margin-top:6px;font-size:12px', text: 'Repérage automatique : sur le français, il dépend de la traduction ; sur l\'original, les lemmes (grec) et numéros Strong (hébreu) permettent de reconnaître un même mot sous des formes différentes.' }));
    scrollToEl(ind);
    v.append(ind, text, el('div', { class: 'card' }, el('div', { class: 'tt', text: 'Carte des répétitions (mots × versets)' }), el('div', { class: 'pscroll' }, grid)),
      el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, el('button', { class: 'btn', onclick: () => go('#/fiche/' + bid + '/' + ch + '/' + (vr || '')) }, '📝 Fiche d\'exégèse (Word)'), el('button', { class: 'btn', onclick: () => go('#/read/' + bid + '/' + vid + '/' + P[0].c + '/' + P[0].x.n) }, 'Lire le passage')));
  }
  // ================================================================ EXPORT WORD D'UN TABLEAU (Mode professeur)
  function buildTableDocx(title, sub, headers, rows, foot) {
    const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    const run = (t, rp) => '<w:r>' + (rp ? '<w:rPr>' + rp + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + xesc(t) + '</w:t></w:r>';
    const p = (t, rp, pp) => '<w:p><w:pPr>' + (pp || '') + '</w:pPr>' + String(t).split('\n').map((l, i) => (i ? '<w:r><w:br/></w:r>' : '') + run(l, rp)).join('') + '</w:p>';
    const n = headers.length, wcol = Math.floor(14400 / n);
    const cell = (t, hdr) => '<w:tc><w:tcPr><w:tcW w:w="' + wcol + '" w:type="dxa"/>' + (hdr ? '<w:shd w:val="clear" w:color="auto" w:fill="E7DCC4"/>' : '') + '</w:tcPr>' + p(t, hdr ? '<w:b/>' : '', '<w:spacing w:after="40"/>') + '</w:tc>';
    const border = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(x => '<w:' + x + ' w:val="single" w:sz="4" w:color="999999"/>').join('') + '</w:tblBorders>';
    const tbl = '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>' + border + '</w:tblPr><w:tblGrid>' + headers.map(() => '<w:gridCol w:w="' + wcol + '"/>').join('') + '</w:tblGrid>' +
      '<w:tr><w:trPr><w:tblHeader/></w:trPr>' + headers.map(h => cell(h, 1)).join('') + '</w:tr>' + rows.map(r => '<w:tr>' + r.map(t => cell(t || '—')).join('') + '</w:tr>').join('') + '</w:tbl>';
    const body = p(title, '<w:b/><w:sz w:val="32"/>', '<w:jc w:val="center"/>') + p(sub, '<w:i/>', '<w:jc w:val="center"/><w:spacing w:after="200"/>') + tbl + p(foot, '<w:i/><w:sz w:val="18"/>', '<w:spacing w:before="200"/>');
    const doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + NS + '><w:body>' + body + '<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>';
    const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>';
    const ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
    const rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
    const drels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
    return zip([['[Content_Types].xml', ct], ['_rels/.rels', rels], ['word/document.xml', doc], ['word/styles.xml', styles], ['word/_rels/document.xml.rels', drels]]);
  }
  const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  // ================================================================ ACCUEIL : outils et favoris
  const TOOLS = [['⌕', 'Recherche', 'mot ou référence', '#/recherche'], ['★', 'Favoris', 'surlignages et notes', '#/favoris'], ['🔬', 'Critique textuelle', 'variantes, fautes de copie', '#/critique'],
    ['🗺', 'Atlas', 'lieux et voyages', '#/atlas'], ['⏳', 'Chronologie', 'histoire du salut', '#/chrono'], ['☷', 'Plan de lecture', 'Bible en un an, AELF', '#/plan'],
    ['?', 'Quiz', 'réviser', '#/quiz'], ['⚙', 'Réglages', 'texte, thème, sauvegarde', '#/reglages'], ['📜', 'Citations AT → NT', 'la citation et sa source', '#/citations'], ['📝', 'Fiche d\'exégèse', 'plan Word aux normes ICMA', '#/fiche'], ['🧩', 'Structure littéraire', 'répétitions, inclusion, chiasme', '#/structure'], ['🧠', 'Mémoriser', 'versets, répétition espacée', '#/memo'], ['ⓘ', 'Sources', 'versions, données, licences', '#/sources'], ['', 'Parcours exégétique', 'toutes les étapes d\'un passage', '#/parcours'], ['', 'Critique littéraire', 'doublets, ruptures, sources', '#/m/litteraire'], ['', 'Techniques d\'explication', 'intertextualité, mots-clés…', '#/techniques'], ['', 'Fautes des copistes', 'typologie et exemples', '#/fautes'], ['', 'Choisir une leçon', 'critères de critique textuelle', '#/criteres']];
  const TOOLIC = { '#/recherche': 'recherche', '#/favoris': 'favoris', '#/critique': 'critique', '#/atlas': 'atlas', '#/chrono': 'chrono', '#/plan': 'plan', '#/quiz': 'quiz', '#/reglages': 'reglages', '#/citations': 'citations', '#/fiche': 'fiche', '#/structure': 'structure', '#/memo': 'memo', '#/synopse': 'synopse', '#/exegese': 'exegese', '#/labo': 'labo', '#/parcours': 'parcours', '#/guide': 'guide', '#/histoire': 'histoire', '#/methodes': 'methodes', '#/glossaire': 'glossaire', '#/genres': 'genres', '#/intro': 'glossaire2', '#/fautes': 'fautes', '#/criteres': 'criteres', '#/m/litteraire': 'crlit', '#/techniques': 'techniques', '#/sources': 'sources' };
  function homeTools() {
    let fav; try { fav = JSON.parse(store('hometools') || 'null'); } catch (e) { fav = null; }
    const order = fav && fav.length ? fav.map(i => TOOLS[i]).filter(Boolean).concat(TOOLS.filter((t, i) => !fav.includes(i))) : TOOLS;
    return el('div', { class: 'tools' }, order.map(([i, t, s2, h]) => el('div', { class: 'tool', onclick: () => go(h) }, el('div', { class: 'ti' }, icoC(TOOLIC[h] || 'home', 22)), el('div', { class: 'tt2', text: t }), el('div', { class: 'ts', text: s2 }))));
  }
  function homeToolsSettings() {
    let fav; try { fav = JSON.parse(store('hometools') || '[]'); } catch (e) { fav = []; }
    const box = el('div');
    const draw = () => { box.innerHTML = ''; TOOLS.forEach(([ic, t], i) => box.append(el('label', { class: 'muted', style: 'display:flex;gap:8px;align-items:center;margin:4px 0;font-size:14px' },
      el('input', { type: 'checkbox', checked: fav.includes(i), onchange: e => { fav = fav.filter(x => x !== i); if (e.target.checked) fav.push(i); store('hometools', JSON.stringify(fav)); } }), ic + '  ' + t))); };
    draw();
    return el('div', { class: 'card' }, el('div', { class: 'tt', text: 'Personnaliser l\'accueil' }), el('div', { class: 'p', style: 'margin:6px 0', text: 'Cochez vos outils préférés : ils apparaîtront en premier sur l\'accueil, dans l\'ordre où vous les cochez.' }), box,
      el('button', { class: 'btn sm', style: 'margin-top:8px', onclick: () => tour(true) }, 'Revoir la visite guidée'));
  }

  splash();
})();
