'use strict';
/* Les voix enregistrées (audio/*.mp3), la voix du navigateur pour les phrases nouvelles, et les petits bruits du jeu. */
const MUET = 'data:audio/mpeg;base64,//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
const Son = (() => {
  const el = new Audio(); el.preload = 'auto';
  const paquets = new Map(); let url = null, finir = null, debloque = false, tts = null, voixFr = null, contexte = null, minuteur = 0;

  /* Un téléphone n'accepte le son qu'après un premier toucher */
  function debloquer() {
    if (debloque) return; debloque = true;
    if (!el.src) { el.src = MUET; el.play().catch(() => { debloque = false; }); }
    try { contexte = contexte || new (window.AudioContext || window.webkitAudioContext)(); contexte.resume(); } catch (e) { contexte = null; }
  }
  addEventListener('touchend', debloquer, {capture: true, passive: true}); addEventListener('click', debloquer, true); addEventListener('keydown', debloquer, true);

  const connu = id => typeof AUDIO !== 'undefined' && id in AUDIO.clips;
  function paquet(n) {
    if (!paquets.has(n)) paquets.set(n, fetch('audio/' + AUDIO.paquets[n] + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(e => { paquets.delete(n); throw e; }));
    return paquets.get(n);
  }
  const duree = id => connu(id) ? AUDIO.clips[id][3] / 100 : 2.5;
  const preparer = ids => { for (const n of new Set(ids.filter(connu).map(id => AUDIO.clips[id][0]))) paquet(n).catch(() => {}); };

  function arreter(raison = 'arret') {
    clearTimeout(minuteur); el.onended = el.onerror = null; if (!el.paused) el.pause();
    if (window.speechSynthesis) speechSynthesis.cancel(); if (tts && tts.active()) tts.stop().catch(() => {});
    const f = finir; finir = null; if (f) f(raison);
  }
  /* Rend 'fini', 'arret', 'refus' ou 'absent' */
  async function jouer(id, texte, vitesse) {
    arreter('remplace'); const v = vitesse || Etat.reglages.vitesse || 1;
    if (!connu(id)) return dire(texte, v);
    let ok; const attente = new Promise(r => { ok = r; }); finir = ok;
    try {
      const [n, debut, long] = AUDIO.clips[id], son = await paquet(n); if (finir !== ok) return attente;
      if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([son.slice(debut, debut + long)], {type: 'audio/mpeg'}));
      const fin = r => { if (finir === ok) { clearTimeout(minuteur); finir = null; ok(r); } };
      el.onended = () => fin('fini'); el.onerror = () => fin('erreur');
      el.src = url; el.defaultPlaybackRate = el.playbackRate = v; el.preservesPitch = true;
      minuteur = setTimeout(() => fin('fini'), (duree(id) / v + 4) * 1000);
      await el.play().catch(() => fin('refus'));
    } catch (e) { if (finir === ok) { finir = null; ok(texte ? await dire(texte, v) : 'absent'); } }
    return attente;
  }
  /* Phrases sans enregistrement : la voix de Claude si elle existe ici, sinon celle du téléphone */
  async function dire(texte, v = 1) {
    if (!texte) return 'absent';
    if (tts) try { await tts.speak(texte, {language: 'fr-FR', rate: Math.max(.7, Math.min(1.5, v))}); return 'fini'; }
      catch (e) { if (e && e.code === 'not_granted') { tts = null; return 'refus'; } if (e && e.code === 'stopped') return 'arret'; }
    if (!voixFr) return 'absent';
    return new Promise(ok => {
      finir = ok; const u = new SpeechSynthesisUtterance(texte); u.lang = 'fr-FR'; u.voice = voixFr; u.rate = v;
      const fin = r => { if (finir === ok) { clearTimeout(minuteur); finir = null; ok(r); } };
      u.onend = () => fin('fini'); u.onerror = () => fin('absent'); minuteur = setTimeout(() => fin('fini'), 2500 + texte.length * 110);
      speechSynthesis.speak(u);
    });
  }
  function chercherVoix() { try { voixFr = speechSynthesis.getVoices().find(x => /^fr[-_]FR/i.test(x.lang)) || speechSynthesis.getVoices().find(x => /^fr/i.test(x.lang)) || null; } catch (e) { voixFr = null; } }
  if (window.speechSynthesis) { chercherVoix(); speechSynthesis.addEventListener?.('voiceschanged', chercherVoix); }
  window.claude?.use?.('tts').then(t => { tts = t; }).catch(() => {});

  /* Bruits du jeu : deux notes pour « juste », un coup sourd pour « faute » */
  function note(f, t, d, g, forme = 'sine') {
    const o = contexte.createOscillator(), a = contexte.createGain(), q = contexte.currentTime + t; o.type = forme; o.frequency.setValueAtTime(f, q);
    a.gain.setValueAtTime(0, q); a.gain.linearRampToValueAtTime(g, q + .012); a.gain.exponentialRampToValueAtTime(.0001, q + d); o.connect(a).connect(contexte.destination); o.start(q); o.stop(q + d + .02); return o;
  }
  function bruit(nom) {
    if (!Etat.reglages.effets || !contexte || contexte.state !== 'running') return;
    try {
      if (nom === 'juste') { note(587, 0, .16, .1); note(880, .09, .24, .1); }
      else if (nom === 'faute') note(196, 0, .28, .12, 'triangle').frequency.exponentialRampToValueAtTime(98, contexte.currentTime + .24);
      else if (nom === 'coup') note(140, 0, .14, .3, 'triangle').frequency.exponentialRampToValueAtTime(50, contexte.currentTime + .12);
      else if (nom === 'lampe') [523, 659, 784, 1047].forEach((f, i) => note(f, i * .1, .5, .08));
      else if (nom === 'cloche') { note(1200, 0, .9, .1); note(1810, 0, .6, .05); }
    } catch (e) { /* sans bruit */ }
  }
  return {jouer, dire, arreter, preparer, duree, connu, bruit, peutDire: () => !!(tts || voixFr), possible: id => connu(id) || !!(tts || voixFr)};
})();
