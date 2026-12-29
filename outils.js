'use strict';
/* Petits outils, mémoire des progrès (appareil + compte) et choix des phrases à revoir. */

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
/* Texte affiché : échappé, puis avec l'apostrophe et les espaces de la typographie française */
const T = s => esc(s).replace(/&#39;/g, '’').replace(/ ([?!;])/g, '\u202f$1').replace(/ ([:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const melange = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const auHasard = l => l[Math.floor(Math.random() * l.length)];
const pluriel = (n, mot, plus = mot + 's') => `${n} ${n > 1 ? plus : mot}`;
/* « _ » remplacé par le mot, avec les bonnes espaces */
const remplir = (p, m) => p.replace('_', m).replace(/' /g, "'").replace(/ ([.,])/g, '$1');

/* ---------- dates : la journée change à 4 h du matin ---------- */
const deux = n => String(n).padStart(2, '0');
const cleDate = d => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
const maintenant = () => new Date(Date.now() - 4 * 3600e3);
const aujourdhui = () => cleDate(maintenant());
const enDate = c => { const [a, m, j] = c.split('-').map(Number); return new Date(a, m - 1, j, 12); };
const numJour = (c = aujourdhui()) => { const [a, m, j] = c.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, j) / 864e5); };
const jourPlus = (c, n) => { const d = enDate(c); d.setDate(d.getDate() + n); return cleDate(d); };
const dateLongue = c => enDate(c).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long'}).replace(/^1 /, '1er ');

/* ---------- mémoire ---------- */
const CLE = 'pont-b2-v1';
const Etat = {
  jours: {},          // {date: {faits:[], extra, sec, dit, ok, ko, rates:[]}}
  items: {},          // {id: [boîte, jour prévu, justes, fautes, heure]}
  points: {},         // {point: {n, r:"1101…"}}
  carnet: [],         // corrections de Claude
  perso: [],          // phrases créées avec Claude
  records: {},        // {jeu: meilleur score}
  niveau: [{d: '2026-12-29', v: 50}],
  reglages: {vitesse: 1, effets: true, maj: 0}
};
const DOCS = {
  profil: {lire: () => ({niveau: Etat.niveau, reglages: Etat.reglages, records: Etat.records}),
    fondre: r => { if (r.reglages && (r.reglages.maj || 0) > (Etat.reglages.maj || 0)) Etat.reglages = {...Etat.reglages, ...r.reglages};
      const parDate = {}; for (const x of [...(r.niveau || []), ...Etat.niveau]) if (x && x.d) parDate[x.d] = !parDate[x.d] || (x.h || 0) >= (parDate[x.d].h || 0) ? x : parDate[x.d];
      Etat.niveau = Object.values(parDate).sort((a, b) => a.d < b.d ? -1 : 1);
      for (const [k, v] of Object.entries(r.records || {})) Etat.records[k] = Math.max(v, Etat.records[k] || 0); }},
  items: {lire: () => ({i: Etat.items}), fondre: r => { for (const [k, v] of Object.entries(r.i || {})) if (!Etat.items[k] || v[4] > Etat.items[k][4]) Etat.items[k] = [...v]; }},
  points: {lire: () => ({p: Etat.points}), fondre: r => { for (const [k, v] of Object.entries(r.p || {})) if (!Etat.points[k] || v.n > Etat.points[k].n) Etat.points[k] = {...v}; }},
  carnet: {lire: () => ({l: Etat.carnet}), fondre: r => { Etat.carnet = unir(Etat.carnet, r.l, 160); }},
  perso: {lire: () => ({l: Etat.perso}), fondre: r => { Etat.perso = unir(Etat.perso, r.l, 60); }}
};
function unir(a, b, max) {
  const m = new Map(); for (const x of [...(b || []), ...a]) if (x && x.id) { const v = m.get(x.id); m.set(x.id, v && v.x && !x.x ? v : {...x}); }
  return [...m.values()].sort((p, q) => q.ts - p.ts).slice(0, max);
}
const docMois = c => 'jours-' + c.slice(0, 7);
function fondreJours(r) {
  for (const [c, v] of Object.entries(r.j || {})) {
    const l = Etat.jours[c]; if (!l) { Etat.jours[c] = {...v, faits: [...(v.faits || [])], rates: [...(v.rates || [])]}; continue; }
    l.faits = [...new Set([...(l.faits || []), ...(v.faits || [])])]; l.rates = [...new Set([...(l.rates || []), ...(v.rates || [])])];
    for (const k of ['extra', 'sec', 'dit', 'ok', 'ko']) l[k] = Math.max(l[k] || 0, v[k] || 0);
  }
}
const lireMois = d => ({j: Object.fromEntries(Object.entries(Etat.jours).filter(([c]) => docMois(c) === d))});
const lireDoc = d => DOCS[d] ? DOCS[d].lire() : lireMois(d);
const copie = o => JSON.parse(JSON.stringify(o));
const canon = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(x => [x, v[x]])) : v);

function garder() { try { localStorage.setItem(CLE, JSON.stringify(Etat)); } catch (e) { /* pas de mémoire sur cet appareil */ } }
function relire() {
  try {
    const s = JSON.parse(localStorage.getItem(CLE) || 'null'); if (!s) return;
    for (const k of Object.keys(Etat)) if (s[k] && typeof s[k] === typeof Etat[k]) Etat[k] = k === 'reglages' ? {...Etat.reglages, ...s[k]} : s[k];
  } catch (e) { /* rien à relire */ }
}

/* Copie dans le compte : un document par sujet, une écriture à la fois */
const Nuage = {
  db: null, base: '', pret: false, etat: 'attente', sales: new Set(), distant: {}, minuterie: 0, occupe: false,
  async ouvrir() {
    try {
      const c = window.claude; if (!c || !c.use) { this.etat = 'local'; return; }
      const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
      const id = user && await user.id(); if (!db || !id) { this.etat = 'local'; majEtatNuage(); return; }
      this.db = db; this.base = 'data/users/' + id;
      const attente = setTimeout(() => { if (!this.pret) { this.etat = 'local'; majEtatNuage(); } }, 10000);
      db.collection(this.base).onSnapshot(s => {
        if (s.metadata.hasPendingWrites) return;
        let change = false;
        for (const d of s.docs) {
          const r = copie(d.data() || {}); if (canon(r) === this.distant[d.id]) continue;
          this.distant[d.id] = canon(r); const avant = canon(lireDoc(d.id));
          if (DOCS[d.id]) DOCS[d.id].fondre(r); else if (d.id.startsWith('jours-')) fondreJours(r); else continue;
          const apres = canon(lireDoc(d.id)); if (apres !== avant) change = true;
          if (apres !== this.distant[d.id]) this.sales.add(d.id);
        }
        if (!s.metadata.fromCache) {
          clearTimeout(attente);
          if (!this.pret) for (const d of [...Object.keys(DOCS), ...new Set(Object.keys(Etat.jours).map(docMois))]) if (!this.distant[d] && !vide(lireDoc(d))) this.sales.add(d);
          this.pret = true; if (this.etat !== 'erreur') this.etat = 'compte';
        }
        if (change) { garder(); indexerPerso(); if (!Jeu.ouvert) rafraichir(); }
        majEtatNuage(); if (this.sales.size) this.bientot();
      }, () => { clearTimeout(attente); this.pret = false; this.db = null; this.etat = 'local'; majEtatNuage(); });
    } catch (e) { this.etat = 'local'; majEtatNuage(); }
  },
  bientot(ms = 2500) { clearTimeout(this.minuterie); this.minuterie = setTimeout(() => this.ecrire(), ms); },
  async ecrire() {
    if (!this.db || !this.pret || this.occupe || !this.sales.size) return;
    this.occupe = true;
    for (const d of [...this.sales]) {
      this.sales.delete(d); const v = copie(lireDoc(d)); if (canon(v) === this.distant[d]) continue;
      try { await this.db.doc(this.base + '/' + d).set(v); this.distant[d] = canon(v); this.etat = 'compte'; }
      catch (e) { if (e && ['unavailable', 'resource_exhausted'].includes(e.code)) { this.sales.add(d); this.bientot(20000 + Math.random() * 10000); } else this.etat = 'erreur'; break; }
    }
    this.occupe = false; majEtatNuage();
  }
};
/* On n'enregistre rien tant qu'il n'y a rien de nouveau */
const vide = o => o.niveau ? !o.reglages.maj && o.niveau.length < 2 && !Object.keys(o.records).length : Object.values(o).every(v => !v || (typeof v === 'object' && !Object.keys(v).length));
function sauver(...docs) { for (const d of docs) Nuage.sales.add(d); garder(); Nuage.bientot(); }

/* ---------- la journée ---------- */
const JOUR_VIDE = Object.freeze({faits: Object.freeze([]), extra: 0, sec: 0, dit: 0, ok: 0, ko: 0, rates: Object.freeze([])});
const voirJour = (c = aujourdhui()) => Etat.jours[c] || JOUR_VIDE;
/* jour() sert à écrire : il crée la journée si elle n'existe pas encore */
function jour(c = aujourdhui()) { return Etat.jours[c] || (Etat.jours[c] = {faits: [], extra: 0, sec: 0, dit: 0, ok: 0, ko: 0, rates: []}); }
const lampes = c => (Etat.jours[c]?.faits || []).length;
function serie() { let c = aujourdhui(), n = 0; if (lampes(c) < 4) c = jourPlus(c, -1); while (lampes(c) >= 4) { n++; c = jourPlus(c, -1); } return n; }
function theme(c = aujourdhui()) {
  const t = CALENDRIER.find(x => c >= x.du && c <= x.au); if (t) return {id: t.theme, au: t.au, ...THEMES[t.theme]};
  const ordre = ['imp', 'mots', 'si', 'genre'], n = numJour(c) + 3, id = ordre[Math.floor(n / 7) % 4]; // semaines du lundi au dimanche
  return {id, au: jourPlus(c, 6 - n % 7), ...THEMES[id]};
}
const niveau = () => Etat.niveau[Etat.niveau.length - 1]?.v ?? 50;

/* ---------- toutes les phrases, avec leur boîte de révision ---------- */
const ITEMS = {};
const nomEnId = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
GENRE.forEach(g => ITEMS['g-' + nomEnId(g[0])] = {type: 'genre', point: 'genre', nom: g[0], g: g[1], texte: g[2], regle: INDICES[g[3]]});
ROUND.forEach((r, i) => ITEMS['r' + i] = {type: 'verdict', point: r[3], affiche: r[0], juste: !!r[1], texte: r[1] ? r[0] : r[2], regle: r[4]});
SOUVENIRS.forEach((s, i) => s.lignes.forEach((l, j) => ITEMS[`s${i}-${j}`] = {type: 'passe', point: 'imp', present: l[0], texte: l[1], regle: 'Un souvenir : garde l\'imparfait.'}));
MOTS.forEach((m, i) => ITEMS['m' + i] = {type: 'choix', point: m[3], question: m[0], trou: m[1], choix: m[2], texte: remplir(m[1], m[2][0]), regle: m[4], consigne: 'Quel petit mot est tombé ?'});
PLACE.forEach((m, i) => ITEMS['p' + i] = {type: 'place', point: m[2], trou: m[0], mot: m[1], texte: remplir(m[0], m[1]), regle: m[3]});
OREILLE.forEach((o, i) => ['a', 'b'].forEach((k, n) => ITEMS[`o${i}${k}`] = {type: 'oreille', point: 'si', idee: n, formes: [o[0], o[1]], texte: o[n], phrases: [o[2], o[3]], paire: i, regle: 'Un souvenir : -ait. Une idée imaginée : -rait.'}));
SI.forEach((c, i) => ITEMS['c' + i] = {type: 'si', point: 'si', debut: c[0], dire: c[1], choix: c[3], texte: c[0] + ' ' + c[2], regle: REGLES_SI[c[4]]});
ETRE.forEach((e, i) => ITEMS['e' + i] = {type: 'choix', point: 'etre', trou: e[0], choix: e[1], texte: remplir(e[0], e[1][0]), regle: e[2], consigne: 'Être ou avoir ?'});
SUBJ.forEach((u, i) => ITEMS['u' + i] = {type: 'choix', point: 'subj', trou: u[0], verbe: u[1], choix: u[2], texte: remplir(u[0], u[2][0]), regle: u[3], consigne: 'Dis la phrase, puis choisis.'});
function indexerPerso() {
  for (const p of Etat.perso) if (!p.x && p.type === 'phrases') p.phrases.forEach((q, i) => ITEMS[`${p.id}-${i}`] = {type: 'choix', point: POINTS[q.point] ? q.point : 'nat', question: q.question || '', trou: q.phrase, choix: q.choix, texte: remplir(q.phrase, q.choix[0]), regle: q.regle, consigne: 'Quel mot va ici ?', perso: true});
}
const groupe = pre => Object.keys(ITEMS).filter(k => new RegExp('^' + pre + '\\d').test(k) || (pre === 'g' && k.startsWith('g-')));

const DELAIS = [0, 1, 2, 4, 8, 16, 32];
function noterPoint(p, ok) { const x = Etat.points[p] || (Etat.points[p] = {n: 0, r: ''}); x.n++; x.r = (x.r + (ok ? '1' : '0')).slice(-30); }
function noter(id, ok) {
  const it = ITEMS[id], j = jour(), n = numJour(), x = Etat.items[id] || [0, 0, 0, 0, 0], neuf = !x[2] && !x[3];
  if (ok) { x[2]++; x[0] = Math.min(6, neuf ? 2 : x[0] + 1); j.ok++; } else { x[3]++; x[0] = 0; j.ko++; if (!j.rates.includes(id)) j.rates.push(id); }
  x[1] = n + DELAIS[x[0]]; x[4] = Date.now(); Etat.items[id] = x;
  if (it) noterPoint(it.point, ok);
}
const reussite = p => { const x = Etat.points[p]; return x && x.r.length >= 5 ? Math.round(100 * [...x.r].filter(c => c === '1').length / x.r.length) : null; };
const aRevoir = () => { const n = numJour(); return Object.keys(Etat.items).filter(k => ITEMS[k] && Etat.items[k][3] > 0 && Etat.items[k][0] < 5 && Etat.items[k][1] <= n); };
/* Choisir n phrases : d'abord les fautes à revoir, puis les nouvelles, puis les plus anciennes */
function tirer(ids, n) {
  const auj = numJour(), t = Date.now();
  const note = k => { const x = Etat.items[k]; if (!x) return 2 + Math.random() * 1.4; const du = x[1] <= auj; return (du && x[3] ? 3 : 0) + (du ? 1 : 0) - x[0] * .3 - (t - x[4] < 15 * 60e3 ? 2.5 : 0) + Math.random() * 1.4; };
  return melange(ids.map(k => [note(k), k]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]));
}
