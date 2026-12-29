'use strict';
/* Les jeux : une partie est une file d'étapes. Chaque type d'étape sait se montrer et dit si la réponse est juste. */

const Jeu = {
  ouvert: false, seq: 0, p: null, boucle: 0,
  ouvrir(titre) {
    this.seq++; this.ouvert = true; clearInterval(this.boucle); Son.arreter(); const j = $('#jeu');
    j.innerHTML = `<header class="tete"><button class="rond" data-a="quitter" aria-label="Quitter">${ICONE.fermer}</button><div class="lampions" id="lampions"></div><span class="compte" id="compte"></span></header><div class="corps" id="corps"></div><footer class="pied" id="pied"></footer>`;
    j.setAttribute('aria-label', titre); j.hidden = false; $('#app').inert = true;
  },
  fermer() { this.ouvert = false; this.seq++; this.p = null; clearInterval(this.boucle); Son.arreter(); const j = $('#jeu'); j.hidden = true; j.innerHTML = ''; $('#app').inert = false; rafraichir(); },
  corps(h, haut) { const c = $('#corps'); c.className = 'corps' + (haut ? ' haut' : ''); c.innerHTML = h; c.scrollTop = 0; },
  pied(h) { $('#pied').innerHTML = h; }
};
const BRAVO = ['Juste', 'Très bien', 'C’est ça', 'Exact', 'Bien dit'];
const bouton = (id, texte, classe = 'plein') => `<button class="b ${classe}" id="${id}">${texte}</button>`;
const ecouter = (id, texte) => Son.possible(id) ? `<button class="rond" data-a="dire" data-id="${esc(id)}" data-t="${esc(texte)}" aria-label="Écouter : ${esc(texte)}">${ICONE.son}</button>` : '';
/* Met en couleur les mots qui ont changé par rapport à la phrase de départ */
function marquer(texte, depart) {
  const net = m => m.toLowerCase().replace(/[^a-zà-ÿœ']/g, ''), vus = depart.split(' ').map(net);
  return texte.split(' ').map(m => { const i = vus.indexOf(net(m)); if (i >= 0) { vus.splice(i, 1); return T(m); } return `<mark>${T(m)}</mark>`; }).join(' ').replace(/ (<mark>)?([?!;])/g, '\u202f$1$2');
}
const trou = (p, long) => { const [a, b] = p.split('_'); return T(a.replace(/' $/, "'")) + `<span class="trou${long ? ' long' : ''}"><span class="vh">mot manquant</span></span>` + T(b.replace(/^ ([.,])/, '$1')); };
const plein = (p, mot) => { const [a, b] = p.split('_'); return T(a.replace(/' $/, "'")) + `<mark>${T(mot)}</mark>` + T(mot.endsWith("'") ? b.trimStart() : b.replace(/^ ([.,])/, '$1')); };

/* ---------- déroulement ---------- */
const etapeDe = id => ({type: ITEMS[id].type, id});
function lancer(p) {
  Object.assign(p, {i: -1, marques: [], rates: p.rates || [], ok: p.ok || 0, total: p.total || 0}); if (!p.continuer) Jeu.ouvrir(p.titre); Jeu.p = p;
  Son.preparer(p.file.map(e => e.id).filter(Boolean)); avancer();
}
/* La progression est une guirlande de guinguette : une ampoule par phrase */
function guirlande(n, etat) {
  const z = $('#lampions'), W = z.clientWidth || 280, pas = W / n, r = Math.min(6, pas * .3), y = t => 9 + 4 * 17 * t * (1 - t); let s = `<path d="M0,9Q${W / 2},43 ${W},9" fill="none" stroke="#5F565A" stroke-width="2"/>`;
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n, x = (t * W).toFixed(1), h = y(t), e = etat(i), c = {ok: '#FFE3A1', ko: '#FFA595', ici: '#7A6E72'}[e] || '#352F32';
    s += `<path d="M${x},${(h - 1).toFixed(1)}v5" stroke="#8A7E82" stroke-width="${Math.min(4, r)}"/>${e === 'ok' ? `<circle cx="${x}" cy="${(h + 4 + r).toFixed(1)}" r="${(r * 2.3).toFixed(1)}" fill="#FFE3A1" opacity=".2"/>` : ''}<circle cx="${x}" cy="${(h + 4 + r).toFixed(1)}" r="${r.toFixed(1)}" fill="${c}"${e === 'ici' ? ' stroke="#F7EBDD" stroke-width="2"' : ''}/>`;
  }
  z.innerHTML = `<svg viewBox="0 0 ${W} 52" width="${W}" height="52" role="img" aria-label="Phrase ${Math.min(n, Array.from({length: n}, (_, i) => etat(i)).filter(e => e === 'ok' || e === 'ko').length + 1)} sur ${n}">${s}</svg>`;
}
function lampions() {
  const p = Jeu.p; if (!p) return;
  if (p.infini) { const n = p.total % 10; guirlande(10, i => i < n ? 'ok' : i === n ? 'ici' : ''); $('#compte').textContent = p.suite > 2 ? `${p.suite} de suite` : pluriel(p.total, 'phrase'); return; }
  guirlande(p.file.length, i => i in p.marques ? (p.marques[i] ? 'ok' : 'ko') : i === p.i ? 'ici' : '');
}
function avancer() {
  const p = Jeu.p; if (!p) return; Son.arreter(); p.i++;
  if (p.infini && p.i >= p.file.length) p.file.push(piocher(p));
  if (p.i >= p.file.length) { sauver('items', 'points', docMois(aujourdhui())); return p.fin ? p.fin(p) : bilan(p); }
  lampions(); const e = p.file[p.i], seq = Jeu.seq; let vu = false;
  MONTRE[e.type](e, ok => { if (vu || seq !== Jeu.seq || Jeu.p !== p) return; vu = true; noterEtape(p, e, ok); avancer(); });
}
function noterEtape(p, e, ok) {
  if (ok === null || ok === undefined) return;
  p.marques[p.i] = ok;
  if (e.id && ITEMS[e.id]) noter(e.id, ok); else if (e.it) noterPoint(e.it.point, ok);
  if (!e.bis) { p.total++; if (ok) p.ok++; }
  p.suite = ok ? (p.suite || 0) + 1 : 0;
  if (!ok) { if (!p.rates.some(r => r.t === texteDe(e))) p.rates.push({id: e.id, t: texteDe(e)}); if (!e.bis && !p.infini && !p.sansBis) p.file.push({...e, bis: true}); }
  if (p.infini && p.total % 10 === 0 && !e.bis) { jour().extra++; sauver('items', 'points', docMois(aujourdhui())); Son.bruit('lampe'); toast('Une étoile de plus dans ton ciel'); }
}
const texteDe = e => (e.it || ITEMS[e.id] || {}).texte || e.texte || '';

function verdict(ok, o, suite) {
  Son.bruit(ok ? 'juste' : 'faute');
  Jeu.pied(`<div class="verdict ${ok ? 'oui' : 'non'}" role="status"><h2>${ok ? auHasard(BRAVO) : 'Pas tout à fait'}</h2><p class="regle">${T(o.regle)}</p><p>Répète la phrase à voix haute.</p>
    <div class="rang">${ecouter(o.id, o.texte)}${bouton('dit', 'C’est dit', '')}</div></div>`);
  const seq = Jeu.seq; setTimeout(() => { if (seq === Jeu.seq && $('#dit')) Son.jouer(o.id, o.texte); }, ok ? 260 : 420);
  $('#dit').onclick = () => { jour().dit++; suite(ok); }; $('#dit').focus({preventScroll: true});
}
/* Après une phrase dite sans micro : c'est toi qui juges */
function auto(o, suite) {
  Jeu.pied(`<div class="empile"><p class="consigne" style="text-align:center">${T(o.demande || 'Tu as dit la même chose ?')}</p><div class="choix deux"><button class="faux" id="non">Non</button><button class="juste" id="oui">Oui</button></div></div>`);
  $('#oui').onclick = () => { Son.bruit('juste'); jour().dit++; suite(true); }; $('#non').onclick = () => { Son.bruit('faute'); suite(false); };
}
function glisser(el, cb) {
  let x0 = null, dx = 0;
  el.onpointerdown = e => { x0 = e.clientX; dx = 0; try { el.setPointerCapture(e.pointerId); } catch (x) { /* souris */ } el.style.transition = 'none'; };
  el.onpointermove = e => { if (x0 === null) return; dx = e.clientX - x0; el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; };
  el.onpointerup = el.onpointercancel = () => { if (x0 === null) return; x0 = null; el.style.transition = 'transform .2s'; el.style.transform = ''; if (Math.abs(dx) > 70) { el.onpointerdown = null; cb(dx); } };
}

/* ---------- les types d'étapes ---------- */
const MONTRE = {
  genre(e, fini) {
    const it = ITEMS[e.id]; let clos = false;
    Jeu.corps(`<p class="consigne">Un ou une ? Touche, ou glisse la carte.</p><div class="nom ${it.nom.length > 8 ? 'petit' : ''}" id="carte">${T(it.nom)}</div>`);
    Jeu.pied('<div class="choix deux"><button class="un" data-g="m">un</button><button class="une" data-g="f">une</button></div>');
    const dire = g => { if (clos) return; clos = true; const [, ...reste] = it.texte.split(' '); $('#carte').onpointerdown = null; $('#carte').classList.add('petit');
      $('#carte').innerHTML = `<span><span class="g-${it.g}">${it.g === 'm' ? 'un' : 'une'}</span> ${T(reste.join(' '))}</span>`; verdict(g === it.g, {id: e.id, ...it}, fini); };
    $('#pied').querySelectorAll('[data-g]').forEach(b => b.onclick = () => dire(b.dataset.g)); glisser($('#carte'), dx => dire(dx < 0 ? 'm' : 'f'));
  },
  choix(e, fini) {
    const it = ITEMS[e.id], bon = it.choix[0], l = melange(it.choix), court = Math.max(...l.map(x => x.length)) < 9;
    Jeu.corps(`<p class="consigne">${T(it.consigne)}</p>${it.question ? `<p class="demande">${T(it.question)}</p>` : ''}<p class="phrase" id="ph">${trou(it.trou)}</p>${it.verbe ? `<p class="adire">avec le verbe <b>${T(it.verbe)}</b></p>` : ''}`);
    Jeu.pied(`<div class="choix ${court ? (l.length === 2 ? 'deux' : 'trois') : ''}">${l.map((c, i) => `<button data-c="${i}">${T(c)}</button>`).join('')}</div>`);
    $('#pied').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { $('#ph').innerHTML = plein(it.trou, bon); verdict(l[b.dataset.c] === bon, {id: e.id, ...it}, fini); });
  },
  place(e, fini) {
    const it = ITEMS[e.id], tous = it.trou.split(' '), sol = tous.indexOf('_'), mots = tous.filter(m => m !== '_');
    Jeu.corps(`<p class="consigne">Ce mot est tombé. Touche sa place.</p><p class="mot-tombe">${T(it.mot)}</p><p class="phrase" id="ph">${mots.map((m, i) => (i && !/^[?!.,]/.test(m) ? `<button class="espace" data-k="${i}" aria-label="Avant « ${esc(m)} »"></button>` : '') + (/^[?!]/.test(m) ? '\u202f' : '') + `<span>${T(m)}</span>`).join('')}</p>`);
    Jeu.pied('');
    $('#ph').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { $('#ph').innerHTML = plein(it.trou, it.mot); $('.mot-tombe').remove(); verdict(+b.dataset.k === sol, {id: e.id, ...it}, fini); });
  },
  si(e, fini) {
    const it = ITEMS[e.id], bon = it.choix[0], l = melange(it.choix);
    Jeu.corps(`<p class="consigne">Finis la phrase à voix haute.</p><p class="phrase" id="ph">${T(it.debut)} <span class="trou long"></span></p><p class="adire" id="ad">à dire : <b>${T(it.dire)}</b></p>`);
    Jeu.pied(bouton('fait', 'Je l’ai dit'));
    $('#fait').onclick = () => {
      Jeu.pied(`<div class="empile"><p class="consigne" style="text-align:center">Qu’est-ce que tu as dit ?</p><div class="choix">${l.map((c, i) => `<button data-c="${i}">${T(c)}…</button>`).join('')}</div></div>`);
      $('#pied').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { $('#ph').innerHTML = T(it.texte).replace(T(bon), `<mark>${T(bon)}</mark>`); $('#ad').remove(); verdict(l[b.dataset.c] === bon, {id: e.id, ...it}, fini); });
    };
  },
  oreille(e, fini) {
    const it = ITEMS[e.id], seq = Jeu.seq;
    Jeu.corps(`<p class="consigne">Écoute. Un souvenir, ou une idée avec « si » ?</p><button class="onde ecoute" id="jouer" aria-label="Écouter encore"><span>Écoute</span></button>`);
    Jeu.pied(`<div class="choix deux"><button data-c="0">Souvenir<small>${T(it.formes[0])}</small></button><button data-c="1">Idée<small>${T(it.formes[1])}</small></button></div>`);
    const son = () => Son.jouer(e.id, it.texte).then(r => { if (seq !== Jeu.seq || !$('#jouer')) return; if (r === 'absent') { toast('Le son ne marche pas ici. Essaie un autre jeu.'); Jeu.fermer(); } else if (r !== 'remplace') { $('#jouer').classList.remove('ecoute'); $('#jouer').classList.add('toi'); $('#jouer span').textContent = 'Encore'; } });
    son(); $('#jouer').onclick = son;
    $('#pied').querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      Jeu.corps(['a', 'b'].map((k, n) => `<div class="paire"${n === it.idee ? '' : ' style="opacity:.6"'}><p class="phrase longue">${T(it.phrases[n]).replace(T(it.formes[n]), `<mark>${T(it.formes[n])}</mark>`)}</p>${ecouter(`o${it.paire}${k}`, it.formes[n])}</div>`).join(''));
      verdict(+b.dataset.c === it.idee, {id: e.id, ...it}, fini);
    });
  },
  passe(e, fini) {
    const it = e.it || ITEMS[e.id];
    Jeu.corps(`<p class="consigne">${T(e.consigne || 'Avant… Dis cette phrase au passé, à voix haute.')}</p><p class="phrase">${T(it.present)}</p>`); Jeu.pied(bouton('voir', 'Vérifier'));
    $('#voir').onclick = () => { Jeu.corps(`<p class="consigne">${T(it.present)}</p><p class="phrase">${marquer(it.texte, it.present)}</p>${ecouter(e.id || '', it.texte)}`); Son.jouer(e.id || '', it.texte); auto({}, fini); };
  },
  verdict(e, fini) {
    const it = ITEMS[e.id];
    Jeu.corps(`<p class="consigne">Lis à voix haute. Juste ou faute ?</p><p class="phrase" id="ph">${T(it.affiche)}</p>`);
    Jeu.pied('<div class="choix deux"><button class="faux" data-c="0">Faute</button><button class="juste" data-c="1">Juste</button></div>');
    $('#pied').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { if (!it.juste) $('#ph').innerHTML = marquer(it.texte, it.affiche); verdict(!!+b.dataset.c === it.juste, {id: e.id, ...it}, fini); });
  },
  redire(e, fini) {
    const it = ITEMS[e.id];
    Jeu.corps(`<p class="consigne">Il y a une faute. Dis la phrase juste à voix haute.</p><p class="phrase" style="color:var(--rouge)">${T(it.affiche)}</p>`); Jeu.pied(bouton('voir', 'Vérifier'));
    $('#voir').onclick = () => { Jeu.corps(`<p class="phrase">${marquer(it.texte, it.affiche)}</p><p class="consigne">${T(it.regle)}</p>${ecouter(e.id, it.texte)}`); Son.jouer(e.id, it.texte); auto({}, fini); };
  },
  echo(e, fini) {
    Jeu.corps(`<p class="consigne">Écoute, puis répète.</p><p class="phrase">${T(e.texte)}</p>`); Jeu.pied(`<div class="verdict oui" style="background:none"><div class="rang">${ecouter(e.son, e.texte)}${bouton('dit', 'C’est dit', '')}</div></div>`);
    Son.jouer(e.son, e.texte); $('#dit').onclick = () => { jour().dit++; fini(null); };
  },
  oral(e, fini) {
    const q = QUESTIONS[e.q]; Jeu.corps(`<p class="consigne">Réponds à voix haute, sans t’arrêter.</p><p class="phrase longue">${T(q.q)}</p><div class="onde toi">${anneau(25)}<span id="tps">25</span></div>`); Jeu.pied(bouton('rep', 'J’ai répondu'));
    Son.jouer('q' + e.q, q.q); rebours(25, n => { if ($('#tps')) $('#tps').textContent = n; });
    $('#rep').onclick = () => { clearInterval(Jeu.boucle); jour().dit++; Jeu.corps(`<p class="consigne">Une réponse possible</p><p class="phrase longue" style="font-size:21px;line-height:1.45">${T(q.modele)}</p>${ecouter(`q${e.q}m`, q.modele)}`); Jeu.pied(bouton('ok', 'Continuer')); $('#ok').onclick = () => fini(null); };
  },
  pause(e, fini) {
    Jeu.corps(`<p class="consigne">Pause parlée : lâche l’écran deux minutes.</p><p class="phrase longue">${T(e.texte)}</p>`); Jeu.pied(bouton('ok', 'C’est fait')); $('#ok').onclick = () => { jour().dit += 3; fini(null); };
  }
};
const anneau = s => `<svg viewBox="0 0 210 210" aria-hidden="true"><circle class="piste" cx="105" cy="105" r="98"/><circle class="arc" cx="105" cy="105" r="98" stroke-dasharray="616" stroke-dashoffset="0"><animate attributeName="stroke-dashoffset" from="0" to="616" dur="${s}s" fill="freeze"/></circle></svg>`;
function rebours(s, cb, fin) { clearInterval(Jeu.boucle); const t0 = performance.now(); Jeu.boucle = setInterval(() => { const r = Math.max(0, Math.ceil(s - (performance.now() - t0) / 1000)); cb(r); if (!r) { clearInterval(Jeu.boucle); if (fin) fin(); } }, 200); }

/* ---------- fin de partie : une lampe ou une étoile ---------- */
function recompenser(jeu, etape) {
  const j = jour(), th = theme(), vrai = s => s.jeu === 'theme' ? jeuDuTheme(th) : s.jeu;
  const s = JOURNEE.find(x => x.id === etape && !j.faits.includes(x.id)) || JOURNEE.find(x => vrai(x) === jeu && !j.faits.includes(x.id));
  if (s) j.faits.push(s.id); else j.extra++;
  sauver('items', 'points', docMois(aujourdhui())); return s ? j.faits.length - 1 : null;
}
function bilan(p) {
  const lampe = recompenser(p.jeu, p.etape), total = p.total, j = jour(); let record = '';
  if (total >= 5) { const pc = Math.round(100 * p.ok / total); if (pc > (Etat.records[p.jeu] || 0)) { if (Etat.records[p.jeu]) record = ' C’est ton record.'; Etat.records[p.jeu] = pc; sauver('profil'); } }
  Son.bruit('lampe'); clearInterval(Jeu.boucle);
  $('#lampions').innerHTML = ''; $('#compte').textContent = '';
  const n = etapeSuivante(), tout = j.faits.length === JOURNEE.length && lampe !== null;
  Jeu.corps(`<div class="empile fin" style="gap:18px"><div class="mini"><svg id="mini" role="img" aria-label="Le pont, avec ${pluriel(j.faits.length, 'lampe allumée', 'lampes allumées')}"></svg></div>
    <h1>${tout ? 'Tout le pont est allumé' : lampe !== null ? 'Une lampe de plus' : 'Une étoile de plus'}</h1>
    <p class="consigne">${p.phrase ? T(p.phrase) + ' ' : ''}${total ? `${p.ok} ${p.ok > 1 ? 'justes' : 'juste'} sur ${total}.` : ''}${record} ${lampe !== null ? `${pluriel(j.faits.length, 'lampe')} sur ${JOURNEE.length} aujourd’hui.` : ''}</p>
    ${p.rates.length ? `<div class="redire"><h3>À redire encore une fois</h3><ul>${p.rates.slice(0, 6).map(r => `<li>${ecouter(r.id || '', r.t)}<span>${T(r.t)}</span></li>`).join('')}</ul></div>` : ''}</div>`, true);
  Jeu.pied(`<div class="empile">${n ? `<button class="b plein" data-a="etape" data-id="${n.id}">Continuer : ${T(n.nom)}</button>` : '<button class="b plein" data-a="jeu" data-j="sansfin">Mode sans fin</button>'}
    <div style="display:flex;gap:10px">${p.rejouer ? '<button class="b sobre" style="flex:1" id="rejouer">Rejouer</button>' : ''}<button class="b sobre" style="flex:1" data-a="quitter">Accueil</button></div></div>`);
  if (p.rejouer) $('#rejouer').onclick = p.rejouer;
  dessinerPont($('#mini'), {lampes: j.faits.length, neuve: lampe, etoiles: j.extra, niveau: niveau(), heure: new Date().getHours(), mini: true});
}

/* ---------- lancer chaque jeu ---------- */
const TAILLE = {genre: 10, mots: 10, si: 8, etre: 10, oreille: 10};
const JEUX = {
  genre: (etape) => serieDe('genre', 'Un ou une', groupe('g'), etape),
  mots: (etape) => serieDe('mots', 'Le mot tombé', [...groupe('m'), ...groupe('p')], etape),
  si: (etape) => serieDe('si', 'Avec des si', groupe('c'), etape),
  etre: (etape) => { const a = tirer(groupe('e'), 5), b = tirer(groupe('u'), 5); lancer({jeu: 'etre', titre: 'Être ou avoir, il faut que', etape, file: [...a, ...b].map(etapeDe), rejouer: () => JEUX.etre()}); },
  subj: (etape) => serieDe('subj', 'Il faut que', groupe('u'), etape, 10),
  avoir: (etape) => serieDe('avoir', 'Être ou avoir', groupe('e'), etape, 10),
  oreille: (etape) => { const vus = new Set(), l = tirer(groupe('o'), 40).filter(k => { const n = ITEMS[k].paire; return !vus.has(n) && vus.add(n); }).slice(0, TAILLE.oreille); lancer({jeu: 'oreille', titre: '-ait ou -rait', etape, file: l.map(etapeDe), rejouer: () => JEUX.oreille()}); },
  retour: (etape) => {
    let l = [...new Set([...[...voirJour().rates].reverse().filter(k => ITEMS[k]), ...aRevoir().sort((a, b) => Etat.items[b][4] - Etat.items[a][4])])].slice(0, 12);
    if (l.length < 6) { const faibles = Object.keys(POINTS).filter(p => reussite(p) !== null).sort((a, b) => reussite(a) - reussite(b)).slice(0, 3), pts = faibles.length ? faibles : ['imp', 'ne', 'si']; l = [...l, ...tirer(Object.keys(ITEMS).filter(k => pts.includes(ITEMS[k].point) && !l.includes(k) && ITEMS[k].type !== 'oreille'), 8 - l.length)]; }
    lancer({jeu: 'retour', titre: 'Match retour', etape, file: l.map(k => ITEMS[k].type === 'verdict' && !ITEMS[k].juste ? {type: 'redire', id: k} : etapeDe(k)), rejouer: () => JEUX.retour()});
  },
  point: (p) => { const ids = Object.keys(ITEMS).filter(k => ITEMS[k].point === p && ITEMS[k].type !== 'oreille'); lancer({jeu: 'point', titre: POINTS[p].nom, file: tirer(ids, 10).map(k => ITEMS[k].type === 'verdict' && !ITEMS[k].juste && Math.random() < .5 ? {type: 'redire', id: k} : etapeDe(k)), rejouer: () => JEUX.point(p)}); },
  sansfin: () => lancer({jeu: 'sansfin', titre: 'Mode sans fin', infini: true, recents: [], n: 0, suite: 0, file: []}),
  round: etape => jeuRound(etape), souvenirs: etape => jeuHistoire(null, etape), echo: etape => jeuEcho({serie: moinsRecent('ec', ECHO.length), etape}),
  question: etape => ouvrirQuestion({etape, i: etape === 'so2' ? questionDe('souvenirs') : questionDe(null)}), scene: etape => ouvrirScene(moinsRecent('sc', SCENES.length), etape),
  seance: etape => feuilleSeance(etape), diner: etape => feuilleDiner(etape),
  nuit: etape => {
    const l = [...voirJour().rates].reverse().filter(k => ITEMS[k]).slice(0, 5).map(k => ({son: k, texte: ITEMS[k].texte})); const s = ECHO[2];
    while (l.length < 5) { const j = l.length; l.push({son: 'h2-' + j, texte: s.phrases[j]}); }
    jeuEcho({titre: 'Avant de dormir', liste: l, etape, jeu: 'nuit', vitesse: .9});
  }
};
/* La série ou la scène que tu n'as pas faite depuis le plus longtemps */
const moinsRecent = (cle, n) => { const v = Array.from({length: n}, (_, i) => Etat.records[cle + i] || 0); return v.indexOf(Math.min(...v)); };
const marquerVu = cle => { Etat.records[cle] = Math.floor(Date.now() / 1000); sauver('profil'); };
function serieDe(jeu, titre, ids, etape, n = TAILLE[jeu]) { lancer({jeu, titre, etape, file: tirer(ids, n).map(etapeDe), rejouer: () => JEUX[jeu]()}); }
/* Le mode sans fin mélange tout : fautes à revoir, point de la semaine, écho, questions, pauses */
function piocher(p) {
  p.n++; if (p.n % 24 === 0) return {type: 'pause', texte: auHasard(PAUSES)};
  if (p.n % 9 === 0) return {type: 'oral', q: Math.floor(Math.random() * QUESTIONS.length)};
  if (p.n % 5 === 0) { const s = Math.floor(Math.random() * ECHO.length), j = Math.floor(Math.random() * ECHO[s].phrases.length); return {type: 'echo', son: `h${s}-${j}`, texte: ECHO[s].phrases[j]}; }
  const r = Math.random(), dus = aRevoir(), th = theme(); let ids;
  if (dus.length && r < .4) ids = dus; else if (th.points.length && r < .68) ids = Object.keys(ITEMS).filter(k => th.points.includes(ITEMS[k].point)); else ids = groupe(auHasard(['g', 'r', 'm', 'p', 'c', 'e', 'u', 's', 'o']));
  ids = ids.filter(k => !p.recents.includes(k)); if (!ids.length) ids = groupe('r'); const id = tirer(ids, 1)[0]; p.recents = [id, ...p.recents].slice(0, 40); return etapeDe(id);
}

/* ---------- le round : 60 secondes contre une faute ---------- */
function jeuRound(etape) {
  const gagnes = Etat.records.ko || 0, adv = ADVERSAIRES[gagnes % 3]; Jeu.ouvrir('Le round'); const seq = Jeu.seq;
  Jeu.corps(`<div class="ring" id="ring">${dessinerRing(adv)}</div><h1 style="font-size:32px">${T(adv.nom)}</h1><p class="consigne">60 secondes. Lis chaque phrase à voix haute. Juste ou faute ? Chaque bonne réponse est un coup.</p>`);
  Jeu.pied(bouton('go', 'Commencer le round'));
  const faux = tirer(groupe('r').filter(k => !ITEMS[k].juste), 14), vrais = tirer(groupe('r').filter(k => ITEMS[k].juste), 14), file = [];
  while (faux.length || vrais.length) file.push(...melange([faux.pop(), vrais.pop()].filter(Boolean)));
  Son.preparer(['r0']); let vie = adv.vie, reste = 60, tic = 0, pause = false, i = -1, ok = 0, total = 0; const rates = [], fautives = [];
  const anime = (s, c) => { const x = $(s); if (!x) return; x.classList.remove('touche', 'frappe', 'part'); void x.getBoundingClientRect(); x.classList.add(c); };
  const vies = () => { $('#vie').innerHTML = Array.from({length: adv.vie}, (_, n) => `<i class="${n < vie ? '' : 'vide'}"></i>`).join(''); };
  $('#go').onclick = () => {
    Son.bruit('cloche'); Jeu.corps(`<div class="vie" id="vie" role="img" aria-label="Force de l’adversaire"></div><div class="ring" id="ring">${dessinerRing(adv)}</div><p class="phrase longue" id="ph" style="min-height:4.2em;display:grid;place-items:center"></p>`);
    vies(); tic = performance.now(); clearInterval(Jeu.boucle);
    Jeu.boucle = setInterval(() => { const t = performance.now(); if (!pause) reste -= (t - tic) / 1000; tic = t; if (seq !== Jeu.seq) return; $('#compte').innerHTML = `<span class="chrono">${Math.max(0, Math.ceil(reste))}</span>`; if (reste <= 0 && !pause) finir(false); }, 200);
    suivant();
  };
  const boutons = () => { Jeu.pied('<div class="choix deux"><button class="faux" data-c="0">Faute</button><button class="juste" data-c="1">Juste</button></div>'); $('#pied').querySelectorAll('[data-c]').forEach(b => b.onclick = () => repondre(!!+b.dataset.c)); };
  function suivant() { if (seq !== Jeu.seq) return; pause = false; i++; if (i >= file.length) return finir(false); $('#ph').innerHTML = `<span>${T(ITEMS[file[i]].affiche)}</span>`; boutons(); }
  function repondre(c) {
    const id = file[i], it = ITEMS[id], bien = c === it.juste; noter(id, bien); total++; if (!it.juste) fautives.push(id); $('#pied').querySelectorAll('button').forEach(b => b.disabled = true);
    if (bien) {
      ok++; vie--; Son.bruit('coup'); anime('.poing', 'part'); anime('.blot', 'touche'); vies(); if (vie <= 0) return finir(true);
      if (!it.juste) { $('#ph').innerHTML = `<span>${marquer(it.texte, it.affiche)}</span>`; pause = true; }
      setTimeout(suivant, it.juste ? 380 : 1500);
    } else {
      pause = true; rates.push({id, t: it.texte}); Son.bruit('faute'); anime('.blot', 'frappe'); if (!it.juste) $('#ph').innerHTML = `<span>${marquer(it.texte, it.affiche)}</span>`;
      Jeu.pied(`<div class="verdict non" role="status"><h2>${it.juste ? 'Elle était juste' : 'Il y avait une faute'}</h2><p class="regle">${T(it.regle)}</p><div class="rang">${ecouter(id, it.texte)}${bouton('dit', 'Compris', '')}</div></div>`); $('#dit').onclick = () => { Son.arreter(); suivant(); };
    }
  }
  function finir(ko) {
    clearInterval(Jeu.boucle); if (seq !== Jeu.seq) return; pause = true; Son.bruit('cloche'); if (ko) { $('.blot').className.baseVal = 'blot ko'; Etat.records.ko = gagnes + 1; sauver('profil'); } $('#compte').textContent = '';
    $('#ph').innerHTML = `<span>${ko ? `K.-O. en ${Math.round(60 - reste)} secondes !` : 'Fin du round !'}</span>`;
    const deux = [...new Set([...rates.map(r => r.id).filter(k => !ITEMS[k].juste), ...fautives])].slice(0, 5);
    Jeu.pied(deux.length ? bouton('deux', 'Deuxième round : parler') : bouton('deux', 'Voir le bilan'));
    $('#deux').onclick = () => { const p = {jeu: 'round', titre: 'Deuxième round', etape, continuer: true, sansBis: true, phrase: ko ? 'Victoire par K.-O.' : '', file: deux.map(k => ({type: 'redire', id: k})), ok, total, rates, rejouer: () => jeuRound()}; lancer(p); };
  }
}

/* ---------- souvenirs : une histoire entière à l'imparfait ---------- */
function jeuHistoire(k, etape) {
  const persos = Etat.perso.filter(p => !p.x && p.type === 'histoire'); let h = typeof k === 'string' ? persos.find(p => p.id === k) : null, n = k;
  if (!h) { if (n === null || n === undefined) { const vus = SOUVENIRS.map((_, i) => Math.max(0, ...[0, 7].map(j => (Etat.items[`s${i}-${j}`] || [0, 0, 0, 0, 0])[4]))); n = vus.indexOf(Math.min(...vus)); } h = SOUVENIRS[n]; }
  const son = j => h.id ? '' : `s${n}-${j}`, file = h.lignes.map((l, j) => h.id ? {type: 'passe', it: {point: 'imp', present: l[0], texte: l[1]}} : {type: 'passe', id: son(j)});
  Jeu.ouvrir(h.titre);
  Jeu.corps(`<div style="width:120px">${IMAGE.souvenirs}</div><h1 style="font-size:36px">${T(h.titre)}</h1><p class="consigne">Je te dis l’histoire au présent. Toi, dis chaque phrase au passé : « Avant, c’était… »</p>`);
  Jeu.pied(bouton('go', 'Commencer l’histoire')); $('#go').onclick = () => lancer({jeu: 'souvenirs', titre: h.titre, etape, continuer: true, sansBis: true, file, fin: toute, rejouer: () => jeuHistoire()});
  function toute(p) {
    const seq = Jeu.seq; $('#lampions').innerHTML = '';
    Jeu.corps(`<h1 style="font-size:28px">Toute l’histoire</h1><div class="histoire">${h.lignes.map((l, j) => `<p id="l${j}">${T(l[1])}</p>`).join('')}</div>`, true);
    Jeu.pied(`<div class="empile">${h.id && !Son.peutDire() ? '' : bouton('ec', 'Écouter l’histoire', 'plein sobre')}${bouton('go2', 'La raconter sans lire')}</div>`);
    if ($('#ec')) $('#ec').onclick = async () => { for (let j = 0; j < h.lignes.length; j++) { if (seq !== Jeu.seq || !$('#l' + j)) return; document.querySelectorAll('.histoire .ici').forEach(x => x.classList.remove('ici')); const l = $('#l' + j); l.classList.add('ici'); l.scrollIntoView({block: 'center', behavior: 'smooth'}); const r = await Son.jouer(son(j), h.lignes[j][1]); if (r === 'remplace' || r === 'arret' || r === 'refus') return; } };
    $('#go2').onclick = () => {
      Son.arreter(); Jeu.corps(`<p class="consigne">Raconte l’histoire à voix haute. Reste à l’imparfait jusqu’à la fin.</p><div class="cles">${(h.cles || []).map(c => `<span>${T(c)}</span>`).join('')}</div><div class="onde toi">${anneau(60)}<span id="tps">60</span></div>`);
      Jeu.pied(bouton('fini', 'J’ai fini')); rebours(60, s => { if ($('#tps')) $('#tps').textContent = s; });
      $('#fini').onclick = () => { clearInterval(Jeu.boucle); jour().dit += 5; Jeu.corps('<p class="phrase longue">C’était, il y avait, on faisait…</p>'); auto({demande: 'Tu es resté à l’imparfait jusqu’à la fin ?'}, oui => { noterPoint('imp', oui); p.phrase = oui ? 'Belle histoire, à l’imparfait jusqu’au bout.' : 'Demain, garde l’imparfait jusqu’à la dernière phrase.'; bilan(p); }); };
    };
  }
}

/* ---------- écho : écouter, répéter, sans toucher l'écran ---------- */
function jeuEcho(o) {
  let serieN = o.serie ?? 0; const liste = () => o.liste || ECHO[serieN].phrases.map((t, j) => ({son: `h${serieN}-${j}`, texte: t})), titre = () => o.titre || ECHO[serieN].nom;
  let l = liste(), i = 0, joue = false, cache = false, enchaine = false, tour = 0, v = o.vitesse || Etat.reglages.vitesse; Jeu.ouvrir(titre()); const seq = Jeu.seq; let jeton = 0;
  Son.preparer(l.map(x => x.son));
  const dort = ms => new Promise(r => setTimeout(r, ms));
  function dessin() {
    guirlande(l.length, n => n < i ? 'ok' : n === i ? 'ici' : '');
    Jeu.corps(`<h1 style="font-size:24px;color:var(--pierre2)">${T(titre())}</h1><div class="onde" id="onde"><span>Prêt ?</span></div><p class="phrase longue" id="ph" style="min-height:4em">${cache ? '<span style="opacity:.5">…</span>' : T(l[i].texte)}</p>`);
  }
  function commandes() {
    Jeu.pied(`<div class="commandes"><button class="rond" id="av" aria-label="Phrase d’avant">${ICONE.avant}</button><button class="rond grand" id="pl" aria-label="${joue ? 'Pause' : 'Écouter'}">${joue ? ICONE.pause : ICONE.lecture}</button><button class="rond" id="ap" aria-label="Phrase suivante">${ICONE.apres}</button></div>
      <div class="puces">${[[.85, 'Lent'], [1, 'Normal'], [1.15, 'Rapide']].map(([x, t]) => `<button class="puce" data-v="${x}" aria-pressed="${Math.abs(v - x) < .06}">${t}</button>`).join('')}<button class="puce" id="ca" aria-pressed="${cache}">Sans le texte</button>${o.liste ? '' : `<button class="puce" id="en" aria-pressed="${enchaine}">Enchaîner les séries</button>`}</div>`);
    $('#pl').onclick = () => { joue = !joue; commandes(); if (joue) boucle(); else { jeton++; Son.arreter(); $('#onde').className = 'onde'; $('#onde').innerHTML = '<span>Pause</span>'; } };
    const saute = d => { jeton++; Son.arreter(); i = Math.max(0, Math.min(l.length - 1, i + d)); tour = 0; dessin(); if (joue) boucle(); }; $('#av').onclick = () => saute(-1); $('#ap').onclick = () => i >= l.length - 1 ? terminer() : saute(1);
    $('#pied').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { v = +b.dataset.v; commandes(); }); $('#ca').onclick = () => { cache = !cache; $('#ph').innerHTML = cache ? '<span style="opacity:.5">…</span>' : T(l[i].texte); commandes(); }; if ($('#en')) $('#en').onclick = () => { enchaine = !enchaine; commandes(); };
  }
  async function boucle() {
    const mon = ++jeton, vif = () => mon === jeton && seq === Jeu.seq && joue;
    while (vif()) {
      const x = l[i], on = $('#onde'); on.className = 'onde ecoute'; on.innerHTML = `<span>${tour ? 'Encore' : 'Écoute'}</span>`;
      const r = await Son.jouer(x.son, x.texte, v); if (!vif()) return;
      if (r === 'refus' || r === 'absent') { joue = false; commandes(); on.className = 'onde'; on.innerHTML = '<span>Touche lecture</span>'; if (r === 'absent') toast('Le son ne marche pas ici. Lis la phrase à voix haute.'); return; }
      const temps = Son.duree(x.son) / v * 1.35 + 1; on.className = 'onde toi'; on.innerHTML = anneau(temps.toFixed(1)) + '<span>À toi</span>'; await dort(temps * 1000); if (!vif()) return;
      jour().dit++; if (tour++ < 1) continue; tour = 0; if (++i >= l.length) return terminer(); dessin(); await dort(350);
    }
  }
  function terminer() {
    jeton++; if (!o.liste) marquerVu('ec' + serieN); if (enchaine && !o.liste) { recompenser('echo', o.etape); o.etape = null; Son.bruit('lampe'); toast('Série finie, on continue'); serieN = (serieN + 1) % ECHO.length; l = liste(); i = 0; tour = 0; Son.preparer(l.map(x => x.son)); dessin(); if (joue) setTimeout(boucle, 900); return; }
    Jeu.p = {rates: []}; bilan({jeu: o.jeu || 'echo', etape: o.etape, total: 0, ok: 0, rates: [], phrase: `${pluriel(l.length, 'phrase répétée', 'phrases répétées')}.`, rejouer: () => jeuEcho(o.liste ? {...o, etape: null} : {serie: moinsRecent('ec', ECHO.length)})});
  }
  dessin(); commandes();
}
