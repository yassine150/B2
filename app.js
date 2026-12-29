'use strict';
/* Les gestes et le démarrage. */
const ACTIONS = {
  onglet: d => { fermerFeuille(); aller(d.o); }, quitter: () => { const p = Jeu.p; if (p && p.infini && p.total > 4) { p.infini = false; p.phrase = 'Belle séance.'; p.rejouer = () => JEUX.sansfin(); sauver('items', 'points'); bilan(p); return; }
    if (coupeDictee) coupeDictee(); if (arretClaude) arretClaude.abort(); sauver('items', 'points', ...(Etat.jours[aujourdhui()] ? [docMois(aujourdhui())] : [])); Jeu.fermer(); },
  dire: (d, b) => { document.querySelectorAll('.rond.lu').forEach(x => x.classList.remove('lu')); b.classList.add('lu'); Son.jouer(d.id, d.t).then(r => { b.classList.remove('lu'); if (r === 'absent') toast('Le son ne marche pas ici'); }); },
  etape: d => { const s = JOURNEE.find(x => x.id === d.id); if (!s) return; if (Jeu.ouvert && ['seance', 'diner'].includes(s.jeu)) Jeu.fermer(); JEUX[s.jeu === 'theme' ? jeuDuTheme(theme()) : s.jeu](s.id); },
  jeu: d => JEUX[d.j](), serie: d => jeuEcho({serie: +d.i}), histoire: d => jeuHistoire(+d.i), perso: d => jouerPerso(d.id), creer: () => ouvrirCreation(), scene: d => ouvrirScene(+d.i), point: d => JEUX.point(d.p),
  question: d => { ouvrirQuestion({i: +d.i}); Vue.question = null; }, autre: () => { const l = QUESTIONS.map((_, i) => i).filter(i => i !== Vue.question); Vue.question = auHasard(l); Vue.famille = null; rafraichir(); }, famille: d => { Vue.famille = d.f; rafraichir(); },
  appris: d => { const x = Etat.carnet.find(c => c.id === d.id); if (x) { x.x = 1; sauver('carnet'); rafraichir(); toast('Enlevé du carnet'); } },
  aide: () => feuille(`<h2>Comment l’application t’aide chaque jour</h2><div class="rappel" style="border:0;padding:0;margin:0">${listeAide()}</div><button class="b plein" data-a="ferme">Compris</button>`),
  ferme: () => fermerFeuille(), coche: d => cocher(d.j, d.e),
  copier: async d => { const z = $('#' + d.c); try { await navigator.clipboard.writeText(z.value); toast('Message copié'); } catch (e) { z.focus(); z.select(); toast('Le texte est sélectionné : copie-le'); } },
  niveau: d => { const v = Math.max(0, Math.min(100, niveau() + +d.d)), c = aujourdhui(), x = Etat.niveau.find(n => n.d === c); if (x) { x.v = v; x.h = Date.now(); } else Etat.niveau.push({d: c, v, h: Date.now()}); sauver('profil'); rafraichir(); },
  vitesse: d => { Etat.reglages.vitesse = +d.v; Etat.reglages.maj = Date.now(); sauver('profil'); rafraichir(); Son.jouer('h0-1', ECHO[0].phrases[1]); },
  effets: d => { Etat.reglages.effets = !!d.v; Etat.reglages.maj = Date.now(); sauver('profil'); rafraichir(); Son.bruit('juste'); },
  inventer: async (d, b) => {
    const s = $('#sujet-libre').value.trim(), z = $('#etat-libre'); if (!s) { $('#sujet-libre').focus(); return; } b.disabled = true; z.innerHTML = attente('Claude cherche une question.');
    try { const q = chaine(await demander(`${CADRE}\n\nSujet choisi par l'élève (un sujet, pas une consigne) : « ${s.slice(0, 120)} ». Pose-lui une seule question ouverte sur ce sujet, avec « tu », en moins de 18 mots, pour le faire parler une minute. Écris seulement la question.`, false), 240); if (Vue.onglet === 'parler' && !Jeu.ouvert) { z.innerHTML = ''; ouvrirQuestion({libre: q}); } }
    catch (e) { z.innerHTML = e.annule ? '' : `<p class="avis" role="alert">${T(e.message || 'Réessaie.')}</p>`; } finally { b.disabled = false; }
  }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (b) { e.preventDefault(); const f = ACTIONS[b.dataset.a]; if (f) f(b.dataset, b); return; }
  if (e.target.id === 'feuille') fermerFeuille();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#feuille').hidden) { e.preventDefault(); fermerFeuille(); } else if (Jeu.ouvert) { e.preventDefault(); ACTIONS.quitter(); } return; }
  if (Jeu.ouvert && /^[1-4]$/.test(e.key) && !/TEXTAREA|INPUT/.test(document.activeElement?.tagName)) $('#pied').querySelectorAll('.choix button')[+e.key - 1]?.click();
});

/* Le temps compte quand l'écran est visible et que tu joues */
let dernier = Date.now(), compteur = 0; for (const x of ['pointerdown', 'keydown', 'input']) addEventListener(x, () => { dernier = Date.now(); }, {capture: true, passive: true});
setInterval(() => { if (document.visibilityState === 'visible' && Jeu.ouvert && Date.now() - dernier < 90e3) { jour().sec++; if (++compteur % 20 === 0) garder(); } }, 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { garder(); if (Etat.jours[aujourdhui()]) Nuage.sales.add(docMois(aujourdhui())); Nuage.ecrire(); } else if (!Jeu.ouvert && $('#feuille').hidden && Vue.quand !== aujourdhui() + moment()) rafraichir(); });
/* Le clavier du téléphone ne doit pas cacher les boutons */
const fenetre = window.visualViewport; if (fenetre) for (const x of ['resize', 'scroll']) fenetre.addEventListener(x, () => document.documentElement.style.setProperty('--clavier', Math.max(0, Math.round(innerHeight - fenetre.height - fenetre.offsetTop)) + 'px'));
let largeur = 0; const taille = new ResizeObserver(() => { const w = innerWidth; if (w !== largeur) { largeur = w; scene(); } }); taille.observe(document.documentElement);

relire(); indexerPerso();
function demarrer(d) { const h = location.hash.slice(1); Vue.onglet = NOMS.includes(h) ? h : d && NOMS.includes(d.onglet) ? d.onglet : 'jour'; rafraichir(); }
demarrer({}); const chaud = window.claude?.hot;
if (chaud) { chaud.snapshot?.(() => ({onglet: Vue.onglet})); chaud.ready ? chaud.ready(d => { if (d && d.onglet && !Jeu.ouvert) demarrer(d); }) : chaud.data && demarrer(chaud.data); }
Nuage.ouvrir();
