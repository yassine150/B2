'use strict';
/* Tous les dessins : le pont, l'adversaire du round, les icônes. */

const trait = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONE = {
  lampe: trait('<path d="M12 22V11M8.5 22h7M9 11h6l1.2-6H7.8zM12 5V2.5"/>'),
  gant: trait('<path d="M7 20h9v-3.2c2.4-1.3 4-3.7 4-6.6C20 6.2 17.300 3.500 13.500 3.500c-3 0-5.300 1.500-6.300 4C5 7.500 3.500 9 3.500 11s1.500 3.200 3.500 3.200zM7 17h9M7.200 7.500c.3 2.200 1.600 3.300 4 3.300"/>'),
  bulle: trait('<path d="M4 5.500h16v11H11l-4.500 3.700v-3.700H4zM8.500 9.500h7M8.500 12.800h4.500"/>'),
  carnet: trait('<path d="M6 3h12v18H6zM6 3v18M9.500 8l3 3M12.500 8l-3 3M10 16l1.700 1.700L15 14"/>'),
  pont: trait('<path d="M2 9h20M4 9v10M20 9v10M12 9v10M4 19v-2.500a4 4 0 0 1 8 0V19M12 19v-2.500a4 4 0 0 1 8 0V19M8 9V5M16 9V5"/>'),
  son: trait('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.300a8 8 0 0 1 0 11.400"/>'),
  fermer: trait('<path d="M6 6l12 12M18 6L6 18"/>'), coche: trait('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), suite: trait('<path d="M9 5l7 7-7 7"/>'),
  micro: trait('<path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7"/>'),
  lecture: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.500v15l12.500-7.500z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/></svg>',
  avant: trait('<path d="M17 5.500L8.500 12l8.500 6.500zM6 5.500v13"/>'), apres: trait('<path d="M7 5.500l8.500 6.500L7 18.500zM18 5.500v13"/>'),
  aide: trait('<circle cx="12" cy="12" r="9"/><path d="M9.300 9.500a2.700 2.700 0 1 1 3.900 2.400c-.8.4-1.200.9-1.200 1.900M12 16.800v.1"/>')
};
const AMPOULE = allumee => `<svg class="ampoule" viewBox="0 0 30 30" aria-hidden="true">${allumee ? '<circle cx="15" cy="13" r="14" fill="#FFE3A1" opacity=".22"/>' : ''}
  <path d="M10 8h10l-1.600 10h-6.800z" fill="${allumee ? '#FFE3A1' : 'none'}" stroke="${allumee ? '#FFE3A1' : '#8A7E82'}" stroke-width="2" stroke-linejoin="round"/><path d="M12 4.500h6M15 18v8M11 26h8" stroke="${allumee ? '#FFE3A1' : '#8A7E82'}" stroke-width="2" stroke-linecap="round"/></svg>`;

/* ---------- le pont de pierre, la nuit : 17 arches, 17 lampes ---------- */
function lune(x, y, r, d = new Date()) {
  const p = ((d / 864e5 - 10962.76) / 29.530588853 % 1 + 1) % 1, k = Math.cos(2 * Math.PI * p), croit = p < .5;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#241D20"/><path d="M${x},${y - r}A${r},${r} 0 0 ${croit ? 1 : 0} ${x},${y + r}A${Math.abs(k) * r},${r} 0 0 ${(k > 0) === croit ? 0 : 1} ${x},${y - r}Z" fill="#FBEBD3"/>`;
}
function dessinerPont(svg, o) {
  const W = svg.clientWidth || 390, H = svg.clientHeight || 320, N = 17, f = n => n.toFixed(1);
  let g = 7; const h = () => (g = g * 16807 % 2147483647) / 2147483647; // hasard toujours pareil : les étoiles ne bougent pas
  const mini = o.mini, haut = o.haut || 0, hz = H * .62, eau = H * .77, m = W < 600 ? 6 : 36, aw = (W - 2 * m) / N, pile = Math.max(3, aw * .2), rx = (aw - pile) / 2, ry = Math.min(rx, H * .1), bas = H * .035, dk = eau - bas - ry - H * .05, mat = H * .085;
  const s = [];
  s.push(`<defs>
    <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".6" stop-color="#090406"/><stop offset=".85" stop-color="#451924"/><stop offset="1" stop-color="#DC7C5C"/></linearGradient>
    <linearGradient id="fleuve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C4F41"/><stop offset=".28" stop-color="#34151B"/><stop offset=".72" stop-color="#0A0507"/><stop offset="1" stop-color="#000"/></linearGradient>
    <linearGradient id="eclairee" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F9D8A4"/><stop offset="1" stop-color="#C0705A"/></linearGradient>
    <linearGradient id="sous" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD98F" stop-opacity=".3"/><stop offset="1" stop-color="#FFD98F" stop-opacity="0"/></linearGradient>
    <linearGradient id="reflet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3A1" stop-opacity=".95"/><stop offset="1" stop-color="#FFE3A1" stop-opacity="0"/></linearGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".9"/><stop offset=".3" stop-color="#FFE3A1" stop-opacity=".42"/><stop offset="1" stop-color="#FFE3A1" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${hz + 1}" fill="url(#ciel)"/>`);
  for (let i = 0; i < W / 9; i++) { const x = h() * W, y = h() * hz * .7, r = .5 + h() * .9; if (!mini && y < haut + (H - haut) * .32 && x < Math.min(W * .84, 420)) continue; s.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#FBEBD3" opacity="${f(.25 + h() * .6)}"/>`); }
  /* une étoile de plus pour chaque exercice après le programme */
  for (let i = 0; i < Math.min(60, o.etoiles || 0); i++) { const x = W * (.05 + .9 * h()), y = haut + (hz - haut) * (mini ? .08 + .55 * h() : x > W * .82 ? .36 + .36 * h() : .62 + .14 * h()), r = 4 + 2.4 * h(); s.push(`<path d="M${f(x)},${f(y - r)}Q${f(x)},${f(y)} ${f(x + r)},${f(y)}Q${f(x)},${f(y)} ${f(x)},${f(y + r)}Q${f(x)},${f(y)} ${f(x - r)},${f(y)}Q${f(x)},${f(y)} ${f(x)},${f(y - r)}Z" fill="#FFE3A1"/>`); }
  /* la lune avance avec la journée */
  const t = Math.max(0, Math.min(1, (((o.heure ?? 20) + 20) % 24 - 2) / 18)); s.push(lune(Math.round(W * (mini ? .2 + .7 * t : .64 + .29 * t)), Math.round(haut + (H - haut) * (.5 - .22 * Math.sin(Math.PI * (.06 + .8 * t)))), mini ? 9 : 14));
  /* rive gauche : la ville ; rive droite : les arbres */
  const q = W < 900 ? 1 : 1.4, dec = !mini && W > 640 ? 330 : 0, X = x => f(dec + x * q), Y = y => f(hz - y * q); // à côté du texte sur grand écran
  if (dec) s.push(`<path fill="#21151A" d="M0,${hz + 1}V${f(hz - 9)}H70V${f(hz - 15)}H150V${f(hz - 8)}H215V${f(hz - 13)}H300V${f(hz - 18)}H331V${hz + 1}Z"/>`);
  s.push(`<path fill="#21151A" d="M${X(0)},${hz + 1}V${Y(26)}L${X(8)},${Y(33)} ${X(26)},${Y(33)} ${X(34)},${Y(26)}V${Y(24)}H${X(40)}V${Y(52)}L${X(46)},${Y(92)} ${X(52)},${Y(52)}V${Y(28)}L${X(60)},${Y(35)} ${X(82)},${Y(35)} ${X(90)},${Y(28)}V${Y(20)}L${X(97)},${Y(27)} ${X(118)},${Y(27)} ${X(125)},${Y(20)}V${Y(12)}H${X(150)}V${Y(7)}H${X(176)}V${hz + 1}Z"/>`);
  for (let i = 0; i < 15; i++) if (h() > .25) s.push(`<rect x="${X(5 + i * 9.300)}" y="${Y(13 + (i * 7) % 12)}" width="2.4" height="3.6" fill="#FFCF8A" opacity=".75"/>`);
  let arbres = `M${W},${hz + 1}H${f(W - 170 * q)}`; for (let i = 0; i < 9; i++) arbres += `q${f(3 * q)},${f(-(9 + i * 1.900 + h() * 5) * q * (i ? .35 : 1))} ${f(18.800 * q)},${f(i < 5 ? -2.400 * q : .6 * q)}`; s.push(`<path d="${arbres}V${hz + 1}Z" fill="#1C1116"/>`);
  /* le fleuve */
  s.push(`<rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#fleuve)"/>`);
  for (let i = 0; i < 34; i++) { const y = hz + 3 + (H - hz) * .8 * h() ** 1.600, l = 10 + 46 * h(); s.push(`<path d="M${f(h() * W)},${f(y)}h${f(l)}" stroke="#F2A07C" stroke-width="1.2" opacity="${f(.34 * (1 - (y - hz) / (H - hz)))}"/>`); }
  /* reflet sombre du pont, puis le pont arche par arche */
  s.push(`<rect y="${f(eau)}" width="${W}" height="${f((eau - dk) * .75)}" fill="#000" opacity=".42"/>`);
  const segment = (i, plein) => { const a = m + i * aw, g1 = i ? a : 0, d1 = i === N - 1 ? W : a + aw, x0 = a + pile / 2, x1 = a + aw - pile / 2, y = eau - bas; return `<path fill="${plein}" fill-rule="evenodd" d="M${f(g1 - .4)},${f(dk)}H${f(d1 + .4)}V${f(eau)}H${f(g1 - .4)}ZM${f(x0)},${f(eau)}V${f(y)}A${f(rx)},${f(ry)} 0 0 1 ${f(x1)},${f(y)}V${f(eau)}Z"/>`; };
  const cx = i => m + (i + .5) * aw;
  for (let i = 0; i < N; i++) {
    const on = i < o.lampes, a = m + i * aw; if (on) s.push(`<rect x="${f(a + pile / 2)}" y="${f(eau - bas - ry)}" width="${f(2 * rx)}" height="${f(bas + ry)}" fill="url(#sous)"/>`);
    s.push(segment(i, on ? 'url(#eclairee)' : '#2E2327'));
    if (i) s.push(`<circle cx="${f(a)}" cy="${f(eau - bas - ry * .72)}" r="${f(Math.max(1.3, pile * .27))}" fill="${on ? '#FFF3D6' : '#7D6A70'}"/>`);
    s.push(`<path d="M${f(a - pile * .62)},${f(eau + 2.500)}v${f(-bas * .9)}h${f(pile * 1.240)}v${f(bas * .9)}z" fill="${on ? '#B4634F' : '#1B1316'}"/>`);
  }
  s.push(`<rect y="${f(dk - 3)}" width="${W}" height="4" fill="#5C4A50"/>`);
  for (let i = 0; i < N; i++) if (i < o.lampes) s.push(`<rect x="${f(i ? m + i * aw : 0)}" y="${f(dk - 3)}" width="${f(i === N - 1 || !i ? aw + m : aw)}" height="4" fill="#FFE9C2"/>`);
  /* le tram : le chemin parcouru entre B1 et B2 */
  const tl = Math.min(92, Math.max(44, W * .13)), th = tl * .25, tx = m + (W - 2 * m) * o.niveau / 100 - tl / 2;
  let tram = `<rect width="${f(tl)}" height="${f(th)}" rx="${f(th * .42)}" fill="#F3EBE2"/><rect y="${f(th * .74)}" width="${f(tl)}" height="${f(th * .26)}" rx="2" fill="#A9B7BD"/>`;
  for (let i = 0; i < 6; i++) tram += `<rect x="${f(tl * (.07 + i * .147))}" y="${f(th * .2)}" width="${f(tl * .112)}" height="${f(th * .42)}" rx="1.200" fill="${i % 5 ? '#FFD98F' : '#2B2024'}"/>`;
  s.push(`<g class="tram" style="transform:translate(${f(tx)}px,${f(dk - 3 - th)}px)">${tram}</g>`);
  /* les lampadaires et leurs reflets */
  for (let i = 0; i < N; i++) {
    const on = i < o.lampes, x = cx(i), y = dk - 3 - mat, neuve = i === o.neuve, L = Math.max(2.4, Math.min(4.500, aw * .1));
    s.push(`<path d="M${f(x)},${f(dk - 3)}V${f(y)}" stroke="${on ? '#4F3F43' : '#6B5B60'}" stroke-width="1.600"/>`);
    if (!on || neuve) s.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(L)}" fill="#2B2024" stroke="#8A787E" stroke-width="1"/>`);
    if (on) s.push(`<g ${neuve ? `class="lampe-neuve" style="transform-origin:${f(x)}px ${f(y)}px"` : ''}><circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.min(34, Math.max(15, aw * .85)))}" fill="url(#halo)"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(L)}" fill="#FFF8E2"/><rect x="${f(x - L * .45)}" y="${f(eau + 5)}" width="${f(L * .9)}" height="${f(H * .15)}" fill="url(#reflet)"/><path d="M${f(x - L * 1.700)},${f(eau + H * .05)}h${f(L * 3.400)}M${f(x - L * 1.100)},${f(eau + H * .085)}h${f(L * 2.600)}" stroke="#FFE3A1" stroke-width="1.100" opacity=".55"/></g>`);
  }
  if (!mini) {
    const mot = (x, a, t) => `<text x="${f(x)}" y="${f(H - 14)}" text-anchor="${a}" font-family="Young Serif, Georgia, serif" font-size="19" fill="#F7EBDD">${t}</text>`, c = Math.max(76, Math.min(W - 76, tx + tl / 2));
    s.push(mot(Math.max(20, m), 'start', 'B1') + mot(c, 'middle', `${Math.round(o.niveau)}\u202f%`) + mot(W - Math.max(20, m), 'end', 'B2'));
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = s.join('');
}

/* ---------- l'adversaire du round : une tache d'encre têtue ---------- */
const ADVERSAIRES = [{nom: 'Petite Faute', vie: 6, gants: '#F0785F', fond: '#8A2F47'}, {nom: 'Faute Têtue', vie: 8, gants: '#7FB4DB', fond: '#7A3A2E'}, {nom: 'Grosse Faute', vie: 10, gants: '#8FE0BC', fond: '#5B2A66'}];
const dessinerRing = a => `<svg viewBox="0 0 340 210" role="img" aria-label="${esc(a.nom)}">
  <circle cx="170" cy="106" r="98" fill="${a.fond}"/><path d="M0 62H340M0 98H340M0 134H340" stroke="#F7EBDD" stroke-width="3" opacity=".28"/><ellipse cx="170" cy="194" rx="132" ry="13" fill="#1D181A"/>
  <g class="blot"><path d="M170 38c26-10 52 2 59 24 19 4 27 26 17 42 12 18 2 42-18 44-2 18-22 28-36 18-6 16-32 18-40 2-16 10-38 0-40-18-20-4-28-26-17-44-11-18-3-40 17-44 6-20 34-32 58-24z" fill="#13050C"/>
    <path d="M124 62c8-14 26-22 42-18" fill="none" stroke="#6A3049" stroke-width="6" stroke-linecap="round"/><circle cx="262" cy="62" r="5" fill="#13050C"/><circle cx="78" cy="146" r="6" fill="#13050C"/><circle cx="96" cy="38" r="4" fill="#13050C"/>
    <g class="oeil"><ellipse cx="149" cy="94" rx="14" ry="17" fill="#F7EBDD"/><ellipse cx="193" cy="94" rx="14" ry="17" fill="#F7EBDD"/><circle cx="154" cy="99" r="6.500" fill="#13050C"/><circle cx="188" cy="99" r="6.500" fill="#13050C"/></g>
    <path class="aie" d="M140 85l17 17m0-17l-17 17M185 85l17 17m0-17l-17 17" stroke="#F7EBDD" stroke-width="6" stroke-linecap="round"/>
    <path d="M129 76l31 9M213 76l-31 9" stroke="${a.gants}" stroke-width="8" stroke-linecap="round"/><path d="M147 133q24-14 48 0l-5 9q-19-10-38 0z" fill="#F7EBDD"/>
    <g fill="${a.gants}"><path d="M86 122a25 25 0 1 1 42 20l2 14H96l-2-12c-5-5-8-13-8-22z"/><path d="M254 122a25 25 0 1 0-42 20l-2 14h34l2-12c5-5 8-13 8-22z"/></g><path d="M95 156h36v11H95zM209 156h36v11h-36z" fill="#F7EBDD"/><path d="M104 104c6-5 14-5 19 0M236 104c-6-5-14-5-19 0" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/></g>
  <g class="poing"><path d="M40 118a32 32 0 0 1 62-10c8 20 2 38-10 48l4 40H48l-4-44c-4-10-6-22-4-34z" fill="#FFE3A1"/><path d="M46 170h50v14H46z" fill="#F0937A"/><path d="M50 108c4-12 16-18 28-16" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/></g></svg>`;

/* ---------- les dessins des arches ---------- */
const vue = d => `<svg viewBox="0 0 96 96" aria-hidden="true">${d}</svg>`, mot = (x, y, t, c, s = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Young Serif, Georgia, serif" font-size="${s}" fill="${c}">${t}</text>`;
const IMAGE = {
  sansfin: `<svg viewBox="0 0 104 52" aria-hidden="true"><path d="M52 26C42 8 12 4 8 26s34 18 44 0 40-22 44 0-34 18-44 0z" fill="none" stroke="#171214" stroke-width="9" stroke-linecap="round"/><circle cx="17" cy="16" r="6" fill="#F0785F"/></svg>`,
  round: vue('<path d="M20 46a27 27 0 0 1 52-10c7 17 2 32-8 41l2 13H30l-2-15c-6-7-9-18-8-29z" fill="#F0785F"/><path d="M27 78h40v13H27z" fill="#F7EBDD"/><path d="M20 48c-8 1-11 8-8 15 3 6 10 8 18 5" fill="#D95C46"/><path d="M34 34c5-9 15-12 24-8" stroke="#FFD0C2" stroke-width="5" stroke-linecap="round" fill="none"/>'),
  genre: vue(`<path d="M4 90V48a21 21 0 0 1 42 0v42z" fill="#AED2F0"/><path d="M50 90V48a21 21 0 0 1 42 0v42z" fill="#FFBE9E"/>${mot(25, 72, 'un', '#12283A', 22)}${mot(71, 72, 'une', '#43170A', 19)}`),
  souvenirs: vue('<g transform="rotate(-7 48 48)"><rect x="12" y="10" width="72" height="78" rx="4" fill="#F7EBDD"/><rect x="19" y="17" width="58" height="50" fill="#F0937A"/><circle cx="58" cy="35" r="9" fill="#FFE3A1"/><path d="M19 48h58v19H19z" fill="#5B8FA8"/><path d="M19 58q14-7 29 0t29 0v9H19z" fill="#EBCB9A"/><path d="M30 55l8-18 9 18z" fill="#A9364C"/></g>'),
  mots: vue(`<rect x="4" y="54" width="26" height="24" rx="5" fill="#F7EBDD"/><rect x="66" y="54" width="26" height="24" rx="5" fill="#F7EBDD"/><path d="M35 78h26" stroke="#FFE3A1" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/><g transform="rotate(14 48 27)"><rect x="33" y="13" width="30" height="27" rx="6" fill="#FFE3A1"/>${mot(48, 33, 'en', '#171214', 19)}</g>`),
  oreille: vue('<path d="M30 48c-6-22 8-38 25-38s28 14 25 32c-2 14-14 17-17 28-3 12-13 19-23 15" fill="#FFBE9E"/><path d="M42 44c-2-13 5-20 14-20 9 0 14 8 11 17-3 8-12 8-12 17" fill="none" stroke="#A9544B" stroke-width="6" stroke-linecap="round"/><path d="M18 34c-5 8-5 18 0 26M8 27c-8 13-8 27 0 40" fill="none" stroke="#FFE3A1" stroke-width="5" stroke-linecap="round"/>'),
  si: vue(`<path d="M22 66C8 66 4 46 18 42 16 22 42 12 52 26c14-8 30 4 26 18 14 4 12 22-2 22z" fill="#F7EBDD"/><circle cx="26" cy="78" r="6" fill="#F7EBDD"/><circle cx="14" cy="89" r="3.500" fill="#F7EBDD"/>${mot(49, 58, 'si', '#8A2F47', 32)}`),
  echo: vue('<path d="M14 40v20h14l18 15V25L28 40z" fill="#FFE3A1"/><path d="M56 38c5 6 5 18 0 24M67 28c10 12 10 32 0 44M78 18c15 18 15 46 0 64" fill="none" stroke="#F0937A" stroke-width="6" stroke-linecap="round"/>'),
  scenes: vue('<path d="M8 14h50v32H30L18 58V46H8z" fill="#F0937A"/><path d="M88 40H46v30h22l12 12V70h8z" fill="#FFE3A1"/><path d="M18 26h30M18 35h18" stroke="#43170A" stroke-width="4" stroke-linecap="round"/><path d="M56 51h22M56 60h14" stroke="#171214" stroke-width="4" stroke-linecap="round"/>'),
  etre: vue(`<path d="M45 14h6v78h-6z" fill="#A9B7BD"/><path d="M48 18h30l12 13-12 13H48z" fill="#FFE3A1"/><path d="M48 48H18L6 60l12 12h30z" fill="#F0937A"/>${mot(65, 38, 'est', '#171214', 19)}${mot(30, 67, 'a', '#43170A', 21)}`),
  subj: vue('<path d="M48 12c17 0 25 12 25 29 0 16 9 20 9 28H14c0-8 9-12 9-28 0-17 8-29 25-29z" fill="#FFE3A1"/><path d="M38 75a10 10 0 0 0 20 0z" fill="#F0785F"/><circle cx="48" cy="9" r="5" fill="#F0785F"/><path d="M35 40c0-9 3-15 9-17" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>'),
  retour: vue('<path d="M16 22c26-6 48 6 58 32 3 8 5 17 5 27 0 5-9 6-11 0-7-26-22-38-50-45-8-2-9-12-2-14z" fill="#FFE3A1"/><path d="M27 21l-3 16M76 62l-15 5" stroke="#F0785F" stroke-width="6"/><path d="M18 62c4 12 14 20 26 21M44 83l-9 5M44 83l-6-9" fill="none" stroke="#F7EBDD" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'),
  creer: vue('<path d="M22 74l6-21 38-39 15 15-38 39z" fill="#FFE3A1"/><path d="M22 74l6-21 15 15z" fill="#F7EBDD"/><path d="M22 74l3-9 6 6z" fill="#171214"/><path d="M58 22l15 15" stroke="#F0785F" stroke-width="5"/><path d="M12 88h70" stroke="#F0937A" stroke-width="5" stroke-linecap="round"/>')
};
