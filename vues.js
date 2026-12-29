'use strict';
/* Les écrans : aujourd'hui, jouer, parler, fautes, progrès. */

const PRENOM = 'Yassine';
const MOMENTS = ['Matin', 'Midi', 'Après-midi', 'Soir'];
/* La journée : 17 activités, 17 lampes */
const JOURNEE = [
  {id: 'ma1', m: 'Matin', nom: 'Écho du matin', quoi: 'Tu écoutes 10 phrases et tu les répètes.', min: 4, jeu: 'echo'},
  {id: 'ma2', m: 'Matin', nom: 'Un ou une', quoi: '10 noms, chacun avec un adjectif.', min: 3, jeu: 'genre'},
  {id: 'ma3', m: 'Matin', nom: 'Le point de la semaine', quoi: '', min: 5, jeu: 'theme'},
  {id: 'ma4', m: 'Matin', nom: 'Séance avec Claude', quoi: 'Tes 30 minutes à l\'oral, le matin.', min: 30, jeu: 'seance'},
  {id: 'mi1', m: 'Midi', nom: 'Le round', quoi: '60 secondes de boxe contre une faute.', min: 3, jeu: 'round'},
  {id: 'mi2', m: 'Midi', nom: 'Le mot tombé', quoi: 'Tu remets ne, que, y, en, le à leur place.', min: 4, jeu: 'mots'},
  {id: 'mi3', m: 'Midi', nom: '-ait ou -rait', quoi: 'Tu écoutes : un souvenir ou une idée ?', min: 3, jeu: 'oreille'},
  {id: 'mi4', m: 'Midi', nom: 'La question du midi', quoi: 'Tu réponds à l\'oral, Claude te corrige.', min: 4, jeu: 'question'},
  {id: 'ap1', m: 'Après-midi', nom: 'Souvenirs', quoi: 'Une histoire entière à l\'imparfait.', min: 5, jeu: 'souvenirs'},
  {id: 'ap2', m: 'Après-midi', nom: 'Avec des si', quoi: 'Tu finis 8 phrases au conditionnel ou au futur.', min: 4, jeu: 'si'},
  {id: 'ap3', m: 'Après-midi', nom: 'Une scène avec « vous »', quoi: 'Un client, un voisin, une vendeuse : tu réponds.', min: 5, jeu: 'scene'},
  {id: 'ap4', m: 'Après-midi', nom: 'Être ou avoir, il faut que', quoi: '10 phrases à dire, puis à choisir.', min: 3, jeu: 'etre'},
  {id: 'so1', m: 'Soir', nom: 'Dîner en français', quoi: '3 questions à poser à ta femme.', min: 15, jeu: 'diner'},
  {id: 'so2', m: 'Soir', nom: 'Raconte', quoi: 'Un souvenir avec tes mots, corrigé par Claude.', min: 4, jeu: 'question'},
  {id: 'so3', m: 'Soir', nom: 'Match retour', quoi: 'Les phrases ratées reviennent.', min: 4, jeu: 'retour'},
  {id: 'so4', m: 'Soir', nom: 'Séance avec Claude', quoi: 'Tes 30 minutes à l\'oral, le soir.', min: 30, jeu: 'seance'},
  {id: 'so5', m: 'Soir', nom: 'Avant de dormir', quoi: '5 phrases à écouter et à répéter doucement.', min: 3, jeu: 'nuit'}
];
const NOMS_JEUX = {souvenirs: 'une histoire au passé', oreille: 'souvenir ou idée, à l\'oreille', mots: 'le mot tombé', si: 'avec des si', genre: 'un ou une', retour: 'tes phrases ratées', round: 'un round'};
const jeuDuTheme = t => t.jeux[numJour() % t.jeux.length];
const moment = () => { const h = new Date().getHours(); return h >= 4 && h < 11 ? 'Matin' : h >= 11 && h < 14 ? 'Midi' : h >= 14 && h < 18 ? 'Après-midi' : 'Soir'; };
function etapeSuivante() {
  const f = voirJour().faits, reste = JOURNEE.filter(s => !f.includes(s.id)), m = moment(), im = MOMENTS.indexOf(m);
  return reste.find(s => s.m === m) || reste.find(s => MOMENTS.indexOf(s.m) < im) || reste[0] || null;
}
const quoi = s => s.jeu === 'theme' ? `${theme().nom} : ${NOMS_JEUX[jeuDuTheme(theme())]}.` : s.quoi;
const AIDE = [
  ['Le matin, tu te réveilles en français.', '10 phrases à répéter, 10 noms avec un ou une, puis le point de la semaine. Tu arrives prêt à ta séance.'],
  ['Toute la journée, tu joues contre tes vraies fautes.', 'Elles viennent de tes séances de décembre : on a allé, il faut pas, il y a au lieu de il y avait.'],
  ['Une phrase ratée revient.', 'Le jour même, puis après 1, 2, 4 et 8 jours, jusqu\'à ce qu\'elle soit facile.'],
  ['Tu parles, Claude te corrige.', 'Toujours dans ton format : ma phrase, la correction, la règle, deux exemples. Tout reste dans ton carnet.'],
  ['Le soir, tu racontes.', 'Un souvenir, un dîner en français, les phrases ratées du jour, et cinq phrases avant de dormir.'],
  ['Chaque activité finie allume une lampe.', 'Avec 4 lampes, la journée compte dans ta série. Après les 17, chaque exercice ajoute une étoile.']
];
const listeAide = () => `<ul>${AIDE.map(([a, b]) => `<li><b>${T(a)}</b> ${T(b)}</li>`).join('')}</ul>`;

const VUES = {
  jour() {
    const j = voirJour(), n = etapeSuivante(), th = theme(), h = new Date().getHours(), m = moment(), s = serie(), auj = aujourdhui();
    const ligne = x => { const fait = j.faits.includes(x.id); return `<li><button class="pas${fait ? ' fait' : ''}${n && n.id === x.id ? ' ici' : ''}" data-a="etape" data-id="${x.id}">${AMPOULE(fait)}<span><b>${T(x.nom)}</b><small>${T(quoi(x))}</small></span><em>${fait ? 'Fait' : x.min + ' min'}</em></button></li>`; };
    const bilanDans = numJour(BILAN.date) - numJour(auj);
    return `<section class="scene"><svg id="pont" role="img" aria-label="Le pont de pierre la nuit : ${pluriel(j.faits.length, 'lampe allumée', 'lampes allumées')} sur ${JOURNEE.length}"></svg>
        <button class="rond outil" data-a="aide" aria-label="Comment l’application t’aide">${ICONE.aide}</button>
        <div class="dit"><h1>${h >= 18 || h < 4 ? 'Bonsoir' : 'Bonjour'} ${PRENOM}</h1><p>${j.faits.length ? `${pluriel(j.faits.length, 'lampe allumée', 'lampes allumées')} sur ${JOURNEE.length}` : '17 activités,<br>17 lampes à allumer'}${j.extra || s > 1 ? '<br>' + [j.extra ? pluriel(j.extra, 'étoile') : '', s > 1 ? `${s} jours de suite` : ''].filter(Boolean).join(', ') : ''}</p></div></section>
      <div class="accueil"><div class="gauche"><section class="suite"><div>${n ? `<h2>${T(n.nom)}</h2><p>${T(quoi(n))}${n.jeu === 'seance' ? '' : ` ${n.min} minutes.`}</p><button class="b plein" data-a="etape" data-id="${n.id}">Commencer</button>` : `<h2>Tout le pont est allumé</h2><p>Tu as fini les 17 activités. Tu peux continuer sans fin : chaque dizaine de phrases ajoute une étoile.</p><button class="b plein" data-a="jeu" data-j="sansfin">Mode sans fin</button>`}</div></section>
        <section class="semaine"><div><h2>${T(th.nom)}</h2><p class="ex">${T(th.exemple)}</p><p>${T(th.regle)}</p><p style="margin-top:6px">Le point de la semaine, jusqu’au ${dateLongue(th.au)}.${bilanDans > 0 ? ` Bilan dans ${pluriel(bilanDans, 'jour')}.` : ''}</p></div></section></div>
      <section class="fil" aria-label="Ta journée">${MOMENTS.map(x => { const l = JOURNEE.filter(y => y.m === x), f = l.filter(y => j.faits.includes(y.id)).length; return `<details ${x === m || (n && n.m === x) ? 'open' : ''}><summary><h3>${x}<span>${f} sur ${l.length}</span></h3>${ICONE.suite}</summary><ul>${l.map(ligne).join('')}</ul></details>`; }).join('')}</section></div>
      <section class="plus"><button class="b sobre plein" data-a="jeu" data-j="sansfin">Mode sans fin</button><div class="rappel"><h2>Comment l’application t’aide chaque jour</h2>${listeAide()}</div></section>`;
  },
  jouer() {
    const rv = aRevoir().length, arche = (a, img, nom, sous, plus = '') => `<button class="arche" ${a}>${IMAGE[img]}<span><b>${nom}</b><small>${sous}</small></span></button>`, rec = (j, t) => Etat.records[j] ? `Record : ${Etat.records[j]} %` : t;
    const persos = Etat.perso.filter(p => !p.x);
    return `<div class="page"><h1>Jouer</h1><p class="chapo">Toutes les phrases viennent de tes fautes et de ta vie. Dis-les toujours à voix haute.</p>
      <div class="arches"><button class="arche large" data-a="jeu" data-j="sansfin">${IMAGE.sansfin}<span><b>Mode sans fin</b><small>Tous les jeux mélangés, avec tes phrases ratées, des questions et des pauses. Tu t’arrêtes quand tu veux.</small></span></button>
        ${arche('data-a="jeu" data-j="round"', 'round', 'Le round', Etat.records.ko ? pluriel(Etat.records.ko, 'K.-O.', 'K.-O.') : '60 secondes')}
        ${arche('data-a="jeu" data-j="genre"', 'genre', 'Un ou une', rec('genre', '150 noms'))}
        ${arche('data-a="jeu" data-j="souvenirs"', 'souvenirs', 'Souvenirs', rec('souvenirs', '10 histoires'))}
        ${arche('data-a="jeu" data-j="mots"', 'mots', 'Le mot tombé', rec('mots', 'Ne, que, y, en, le'))}
        ${arche('data-a="jeu" data-j="oreille"', 'oreille', '-ait ou -rait', rec('oreille', 'Écoute bien'))}
        ${arche('data-a="jeu" data-j="si"', 'si', 'Avec des si', rec('si', 'Finis la phrase'))}
        ${arche('data-a="jeu" data-j="echo"', 'echo', 'Écho', 'Écoute et répète')}
        ${arche('data-a="jeu" data-j="scene"', 'scenes', 'Avec « vous »', '8 scènes')}
        ${arche('data-a="jeu" data-j="avoir"', 'etre', 'Être ou avoir', rec('avoir', 'On est, on a'))}
        ${arche('data-a="jeu" data-j="subj"', 'subj', 'Il faut que', rec('subj', 'Le subjonctif'))}
        ${arche('data-a="jeu" data-j="retour"', 'retour', 'Match retour', rv ? pluriel(rv, 'phrase à revoir', 'phrases à revoir') : 'Tes points faibles')}
        ${arche('data-a="creer"', 'creer', 'Créer', 'Phrases nouvelles')}</div>
      ${persos.length ? `<section class="section"><h2>Créées avec Claude</h2>${persos.map(p => `<button class="ligne" data-a="perso" data-id="${esc(p.id)}"><span>${T(p.titre)}<small>${p.type === 'histoire' ? 'Histoire à l’imparfait' : T(POINTS[p.point]?.nom || '10 phrases')}</small></span>${ICONE.suite}</button>`).join('')}</section>` : ''}
      <section class="section"><h2>Séries à répéter</h2>${ECHO.map((e, i) => `<button class="ligne" data-a="serie" data-i="${i}"><span>${T(e.nom)}<small>${T(e.sous)}</small></span>${ICONE.suite}</button>`).join('')}</section>
      <section class="section"><h2>Histoires au passé</h2>${SOUVENIRS.map((s, i) => `<button class="ligne" data-a="histoire" data-i="${i}"><span>${T(s.titre)}</span>${ICONE.suite}</button>`).join('')}</section></div>`;
  },
  parler() {
    const i = Vue.question ?? (Vue.question = questionDe(null)), q = QUESTIONS[i], f = Vue.famille || q.f;
    return `<div class="page serre"><h1>Parler</h1><p class="chapo">L’application te pose une question. Tu réponds avec le micro de ton clavier, et Claude te corrige.</p></div>
      <section class="suite"><div><h2>${T(q.q)}</h2><p>Commence par : ${T(q.debut)}</p><div style="display:flex;flex-wrap:wrap;gap:10px"><button class="b" style="flex:1 1 180px" data-a="question" data-i="${i}">Répondre</button><button class="b" style="flex:1 1 150px;background:var(--lie);color:var(--pierre)" data-a="autre">Une autre</button></div><p class="note">Une correction utilise un peu de ton forfait Claude. Les jeux et les voix, non.</p></div></section>
      <div class="page" style="padding-top:0"><section class="section"><h2>Choisir un thème</h2><div class="puces">${Object.entries(FAMILLES).map(([k, x]) => `<button class="puce" data-a="famille" data-f="${k}" aria-pressed="${k === f}">${x.nom}</button>`).join('')}</div>
        <div style="margin-top:8px">${QUESTIONS.map((x, n) => x.f === f ? `<button class="ligne" data-a="question" data-i="${n}"><span>${T(x.q)}</span>${ICONE.suite}</button>` : '').join('')}</div></section>
      <section class="section"><h2>Scènes avec « vous »</h2>${SCENES.map((s, n) => `<button class="ligne" data-a="scene" data-i="${n}"><span>${T(s.nom)}<small>${T(s.role)}</small></span>${ICONE.suite}</button>`).join('')}</section>
      <section class="section"><h2>Une question sur ton sujet</h2><p class="consigne" style="margin-bottom:12px">Donne un sujet, Claude te pose une question nouvelle.</p><div class="empile"><input type="text" id="sujet-libre" maxlength="120" aria-label="Ton sujet" placeholder="Par exemple : le dernier épisode de ma série" autocomplete="off"><button class="b sobre plein" data-a="inventer">Pose-moi une question</button><div id="etat-libre"></div></div></section></div>`;
  },
  fautes() {
    const rv = aRevoir().length, c = Etat.carnet.filter(x => !x.x);
    return `<div class="page"><h1>Mes fautes</h1><p class="chapo">Les points de tes séances, du plus important au plus simple. Touche un point pour voir ta phrase, la correction, la règle et deux exemples.</p>
      ${rv ? `<button class="b plein" data-a="jeu" data-j="retour">Rejouer ${pluriel(rv, 'phrase ratée', 'phrases ratées')}</button>` : ''}
      <section class="section" style="margin-top:${rv ? 22 : 0}px">${FICHE.map((f, i) => { const r = reussite(f[0]); return `<details class="faute"><summary><span>${T(f[1])}<small>${T(f[3])}${r === null ? '' : ` (${r} % juste dans l’application)`}</small></span>${ICONE.suite}</summary>${carteCorrection({phrase: f[2], correction: f[3], regle: f[4], exemples: [f[5], f[6]]}, ['f' + i, `f${i}a`, `f${i}b`], `<button class="b sobre plein" data-a="point" data-p="${f[0]}">S’entraîner sur ce point</button>`)}</details>`; }).join('')}</section>
      <section class="section"><h2>Mon carnet</h2>${c.length ? `<p class="consigne" style="margin-bottom:10px">Ce que Claude a corrigé quand tu as parlé dans l’application.</p>${c.slice(0, 60).map(x => `<details class="faute"><summary><span>${T(x.correction)}<small>${T(POINTS[x.point]?.nom || '')}, ${dateLongue(cleDate(new Date(x.ts)))}</small></span>${ICONE.suite}</summary>${carteCorrection({...x, exemples: x.exemples || []}, [], `<button class="b sobre plein" data-a="appris" data-id="${esc(x.id)}">C’est appris, je l’enlève</button>`)}</details>`).join('')}` : `<p class="consigne" style="margin-bottom:14px">Il est vide pour l’instant. Réponds à une question : les corrections de Claude arrivent ici.</p><button class="b sobre plein" data-a="onglet" data-o="parler">Répondre à une question</button>`}</section></div>`;
  },
  progres() {
    const auj = aujourdhui(), sem = Array.from({length: 7}, (_, i) => jourPlus(auj, i - 6)), v = niveau(), d = Etat.niveau[Etat.niveau.length - 1].d, dans = numJour(BILAN.date) - numJour(auj);
    const tous = Object.values(Etat.jours), somme = k => tous.reduce((a, j) => a + (j[k] || 0), 0), min = Math.round(somme('sec') / 60);
    const pts = Object.entries(POINTS).map(([k, p]) => [k, p, reussite(k)]).sort((a, b) => (a[2] ?? 101) - (b[2] ?? 101));
    return `<div class="page"><h1>Progrès</h1><p class="chapo">Ton chemin de B1 à B2, et ce que tu réussis dans l’application.</p>
      <div class="niveau"><p class="chiffre">${v}<span style="font-size:36px">\u202f%</span></p><p>À l’oral, entre B1 et B2. C’est l’estimation de Claude du ${dateLongue(d)}.</p><div class="pas-a-pas"><button class="rond" data-a="niveau" data-d="-1" aria-label="Baisser d’un point" style="font:700 26px/1 var(--texte)">−</button><button class="rond" data-a="niveau" data-d="1" aria-label="Monter d’un point" style="font:700 26px/1 var(--texte)">+</button></div></div>
      <div class="route" role="img" aria-label="${v} % du chemin entre B1 et B2"><i style="width:${v}%"></i>${dans > 0 ? `<b style="left:${BILAN.but}%">But ${BILAN.but}\u202f%</b>` : ''}</div><div><span>B1</span><span>B2</span></div>
      <p class="consigne" style="margin-top:12px">${dans > 0 ? `Bilan le ${dateLongue(BILAN.date)}, dans ${pluriel(dans, 'jour')}. ` : ''}Change ce chiffre après chaque bilan avec Claude : l’application ne le devine pas.</p>
      <section class="section"><h2>Lampes de la semaine</h2>${sem.some(c => lampes(c)) ? '' : '<p class="consigne" style="margin-bottom:10px">Finis une activité : ta première lampe s’affiche ici.</p>'}<div class="jours" ${sem.some(c => lampes(c)) ? '' : 'style="height:84px"'}>${sem.map(c => { const n = lampes(c); return `<div role="img" aria-label="${dateLongue(c)} : ${pluriel(n, 'lampe')}" ${c === auj ? 'class="auj"' : ''}><span class="tube"><i style="height:${Math.round(100 * n / JOURNEE.length)}%"></i></span><b>${n}</b><span>${enDate(c).toLocaleDateString('fr-FR', {weekday: 'short'}).replace('.', '')}</span></div>`; }).join('')}</div></section>
      <section class="section"><div class="totaux"><div><b>${serie()}</b>${serie() > 1 ? 'jours' : 'jour'} de suite</div><div><b>${somme('dit')}</b>${somme('dit') > 1 ? 'phrases dites' : 'phrase dite'}</div><div><b>${min < 100 ? min : Math.floor(min / 60)}</b>${min < 100 ? (min > 1 ? 'minutes' : 'minute') : 'heures'} de jeu</div></div></section>
      <section class="section"><h2>Point par point</h2><p class="consigne">Tes 30 dernières réponses dans l’application. À l’oral, sans modèle, c’est plus difficile : les deux chiffres ne se comparent pas.</p>${pts.map(([k, p, r]) => `<div class="mesure"><b>${T(p.nom)}</b><span>${r === null ? '' : r + '\u202f%'}</span><div class="rail"><i style="width:${r ?? 0}%"></i></div><small>${r === null ? 'Pas encore assez de réponses.' : ''}${p.oral === null ? '' : ` À l’oral le 29 décembre : ${p.oral}\u202f%.`}</small></div>`).join('')}</section>
      <section class="section"><h2>Pour ta séance avec Claude</h2><p class="consigne" style="margin-bottom:12px">Ce message résume ta journée. Colle-le au début de ta séance.</p><div class="empile"><textarea id="resume" readonly rows="7" aria-label="Message pour Claude">${esc(resumePourClaude())}</textarea><button class="b sobre plein" data-a="copier" data-c="resume">Copier le message</button></div></section>
      <section class="section"><h2>Réglages</h2><div class="reglage"><span>Vitesse des voix</span><div class="puces">${[[.85, 'Lente'], [1, 'Normale'], [1.15, 'Rapide']].map(([x, t]) => `<button class="puce" data-a="vitesse" data-v="${x}" aria-pressed="${Etat.reglages.vitesse === x}">${t}</button>`).join('')}</div></div>
        <div class="reglage"><span>Bruits du jeu</span><div class="puces"><button class="puce" data-a="effets" data-v="1" aria-pressed="${!!Etat.reglages.effets}">Avec</button><button class="puce" data-a="effets" data-v="" aria-pressed="${!Etat.reglages.effets}">Sans</button></div></div>
        <p class="consigne" id="nuage" style="font-size:16px;margin-top:10px"></p><p class="consigne" style="font-size:14px;margin-top:14px">Voix : Siwis (CC BY 4.0) avec Kokoro, Tom et UPMC Pierre (CC BY-SA 4.0) avec Piper. Polices : Young Serif et Figtree.</p></section></div>`;
  }
};
const Vue = {onglet: 'jour', question: null, famille: null};
const NOMS = ['jour', 'jouer', 'parler', 'fautes', 'progres'];
function rafraichir(neuve) {
  Vue.quand = aujourdhui() + moment();
  const v = $('#vue'), haut = v.scrollTop, champ = $('#sujet-libre')?.value; v.innerHTML = VUES[Vue.onglet](); v.scrollTop = haut; if (champ && $('#sujet-libre')) $('#sujet-libre').value = champ;
  document.querySelectorAll('#onglets button').forEach(b => b.dataset.o === Vue.onglet ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  scene(neuve); majEtatNuage();
}
function scene(neuve) { const p = $('#pont'); if (!p) return; const j = voirJour(); dessinerPont(p, {lampes: j.faits.length, neuve: typeof neuve === 'number' ? neuve : null, etoiles: j.extra, niveau: niveau(), heure: new Date().getHours(), haut: Math.max(0, parseFloat(getComputedStyle($('.scene .dit')).paddingTop) - 18)}); }
function aller(o) { if (!NOMS.includes(o)) o = 'jour'; const change = o !== Vue.onglet; Vue.onglet = o; if (change) $('#vue').scrollTop = 0; rafraichir(); if (change) $('#vue').scrollTop = 0; try { history.replaceState(null, '', o === 'jour' ? '#' : '#' + o); } catch (e) { /* adresse fixe */ } }
function majEtatNuage() { const n = $('#nuage'); if (n) n.textContent = {compte: 'Tes progrès sont gardés dans ton compte.', attente: 'Connexion à ton compte…', local: 'Tes progrès sont gardés seulement sur cet appareil.', erreur: 'Le dernier enregistrement n’est pas passé. Tes progrès restent sur cet appareil.'}[Nuage.etat]; }
let finToast = 0; function toast(t) { const x = $('#toast'); x.textContent = t; x.hidden = false; clearTimeout(finToast); finToast = setTimeout(() => { x.hidden = true; }, 3200); }

/* ---------- feuilles ---------- */
function feuille(h) { const f = $('#feuille'); f.innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; f.hidden = false; $('#app').inert = true; f.querySelector('button')?.focus({preventScroll: true}); }
function fermerFeuille() { $('#feuille').hidden = true; $('#feuille').innerHTML = ''; if (!Jeu.ouvert) $('#app').inert = false; Son.arreter(); }
function cocher(jeu, etape) { const n = recompenser(jeu, etape); Son.bruit('lampe'); fermerFeuille(); if (Jeu.ouvert) Jeu.fermer(); Vue.onglet = 'jour'; rafraichir(n); $('#vue').scrollTo({top: 0, behavior: 'smooth'}); toast(n === null ? 'Une étoile de plus dans ton ciel' : 'Une lampe de plus sur le pont'); }
function resumePourClaude() {
  const l = [...voirJour().rates].reverse().map(k => ITEMS[k]).filter(Boolean).slice(0, 6), f = Object.keys(POINTS).filter(p => reussite(p) !== null && reussite(p) < 80).sort((a, b) => reussite(a) - reussite(b)).slice(0, 3);
  return `Bonjour Claude ! On commence ma séance orale de 30 minutes. Point de la semaine : ${theme().nom.toLowerCase()}.${l.length ? ` Phrases ratées aujourd'hui dans mon application : ${l.map(x => `« ${x.texte} »`).join(' ')}` : ''}${f.length ? ` Mes points les plus faibles dans l'application : ${f.map(p => `${POINTS[p].nom.toLowerCase()} (${reussite(p)} %)`).join(', ')}.` : ''} Fais-moi parler avec ces points et corrige-moi comme d'habitude : ma phrase, la correction, la règle, deux exemples.`;
}
function feuilleSeance(etape) {
  feuille(`<h2>Séance avec Claude, 30 minutes</h2><p class="consigne">Elle se passe dans une conversation vocale avec Claude, pas ici. Copie ce message, colle-le dans la conversation, puis parle.</p><textarea id="msg" readonly rows="6" aria-label="Message pour Claude">${esc(resumePourClaude())}</textarea>
    <button class="b plein" data-a="copier" data-c="msg">Copier le message</button><button class="b sobre plein" data-a="coche" data-j="seance" data-e="${etape || ''}">J’ai fait ma séance</button><button class="b nu plein" data-a="ferme">Plus tard</button>`);
}
function feuilleDiner(etape) {
  const n = numJour() * 3; feuille(`<h2>Dîner en français</h2><p class="consigne">Trois questions à poser à ta femme. Écoute-les, dis-les, puis laisse le téléphone.</p><ul>${[0, 1, 2].map(i => { const k = (n + i) % DINER.length; return `<li class="ligne"><span style="font:400 21px/1.3 var(--titre)">${T(DINER[k])}</span>${ecouter('d' + k, DINER[k])}</li>`; }).join('')}</ul>
    <button class="b plein" data-a="coche" data-j="diner" data-e="${etape || ''}">On a parlé français</button><button class="b nu plein" data-a="ferme">Plus tard</button>`);
}
