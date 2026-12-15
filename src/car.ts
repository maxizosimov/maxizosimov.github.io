// An original top-down drawing of a modern F1 car, nose up, with a generated livery.
// viewBox is 200 x 480.

export interface Livery {
  base: string; // main body colour
  second: string; // wings and livery shapes
  accent: string; // pinstripes, number, helmet
  pattern: "sweep" | "split" | "band" | "chevron";
  /** Tyre compound stripe colour. */
  tyre: string;
}

let uid = 0;

// Nose, chassis, sidepods (coke-bottle taper) and engine cover as one outline.
const BODY =
  "M92 40 L108 40 L114 120 L118 170 L134 206 L160 222 L164 300 L150 350 L124 382 L118 422 " +
  "L82 422 L76 382 L50 350 L36 300 L40 222 L66 206 L82 170 L86 120 Z";

function pattern(p: Livery["pattern"], second: string, accent: string): string {
  switch (p) {
    case "sweep":
      return `<path d="M0 300 L200 180 L200 250 L0 370 Z" fill="${second}"/>
              <path d="M0 380 L200 260 L200 272 L0 392 Z" fill="${accent}"/>`;
    case "split":
      return `<rect x="100" y="0" width="100" height="480" fill="${second}"/>
              <rect x="97" y="0" width="6" height="480" fill="${accent}"/>`;
    case "band":
      return `<rect x="88" y="0" width="24" height="480" fill="${second}"/>
              <rect x="84" y="0" width="3" height="480" fill="${accent}"/>
              <rect x="113" y="0" width="3" height="480" fill="${accent}"/>`;
    case "chevron":
      return `<path d="M0 330 L100 250 L200 330 L200 380 L100 300 L0 380 Z" fill="${second}"/>
              <path d="M0 386 L100 306 L200 386 L200 396 L100 316 L0 396 Z" fill="${accent}"/>
              <path d="M86 40 L114 40 L116 130 L84 130 Z" fill="${second}"/>`;
  }
}

function tyre(x: number, y: number, w: number, h: number, stripe: string): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#0d0d0f"/>
    <rect x="${x + 2}" y="${y + 3}" width="${w - 4}" height="${h - 6}" rx="5" fill="none" stroke="#1f2024" stroke-width="2"/>
    <rect x="${x < 100 ? x + 2 : x + w - 5}" y="${y + 10}" width="3" height="${h - 20}" rx="1.5" fill="${stripe}"/>`;
}

export function carSVG(l: Livery, number: string, label: string): string {
  const id = `c${uid++}`;
  const carbon = "#15161a";
  return `
<svg class="car" viewBox="0 0 200 480" role="img" aria-label="${label} car, number ${number}">
  <defs>
    <clipPath id="${id}b"><path d="${BODY}"/></clipPath>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".35"/>
      <stop offset=".3" stop-color="#fff" stop-opacity=".06"/>
      <stop offset=".5" stop-color="#fff" stop-opacity=".22"/>
      <stop offset=".7" stop-color="#fff" stop-opacity=".06"/>
      <stop offset="1" stop-color="#000" stop-opacity=".35"/>
    </linearGradient>
  </defs>

  <!-- suspension -->
  <g stroke="${carbon}" stroke-width="4" stroke-linecap="round">
    <line x1="88" y1="104" x2="30" y2="98"/><line x1="88" y1="128" x2="30" y2="118"/>
    <line x1="112" y1="104" x2="170" y2="98"/><line x1="112" y1="128" x2="170" y2="118"/>
    <line x1="80" y1="360" x2="30" y2="368"/><line x1="120" y1="360" x2="170" y2="368"/>
  </g>

  ${tyre(10, 72, 34, 72, l.tyre)}
  ${tyre(156, 72, 34, 72, l.tyre)}
  ${tyre(6, 330, 40, 80, l.tyre)}
  ${tyre(154, 330, 40, 80, l.tyre)}

  <!-- floor -->
  <path d="M60 200 L140 200 L172 240 L172 340 L150 400 L50 400 L28 340 L28 240 Z" fill="${carbon}"/>

  <!-- body + livery -->
  <path d="${BODY}" fill="${l.base}"/>
  <g clip-path="url(#${id}b)">${pattern(l.pattern, l.second, l.accent)}</g>
  <path d="${BODY}" fill="url(#${id}g)"/>

  <!-- sidepod inlets, engine cover spine, airbox -->
  <path d="M60 214 L76 210 L74 226 L52 230 Z M140 214 L124 210 L126 226 L148 230 Z" fill="#0a0a0c"/>
  <path d="M100 262 L100 420" stroke="#000" stroke-opacity=".25" stroke-width="3"/>
  <ellipse cx="100" cy="262" rx="9" ry="7" fill="#0a0a0c"/>

  <!-- cockpit, helmet, halo, mirrors -->
  <path d="M86 186 L114 186 L118 246 L82 246 Z" fill="#0a0a0c"/>
  <circle cx="100" cy="226" r="13" fill="${l.accent}"/>
  <path d="M91 222 Q100 212 109 222" stroke="#111" stroke-width="4" fill="none"/>
  <path d="M82 238 L80 196 Q100 170 120 196 L118 238" fill="none" stroke="${carbon}" stroke-width="6" stroke-linecap="round"/>
  <path d="M100 172 L100 190" stroke="${carbon}" stroke-width="5"/>
  <rect x="58" y="186" width="16" height="7" rx="2" fill="${carbon}"/>
  <rect x="126" y="186" width="16" height="7" rx="2" fill="${carbon}"/>

  <!-- front wing -->
  <path d="M18 18 L182 18 L186 44 L14 44 Z" fill="${l.second}"/>
  <path d="M18 18 L182 18 L186 44 L14 44 Z" fill="url(#${id}g)"/>
  <path d="M20 30 L180 30" stroke="${carbon}" stroke-width="2" opacity=".6"/>
  <rect x="10" y="14" width="8" height="34" rx="2" fill="${carbon}"/>
  <rect x="182" y="14" width="8" height="34" rx="2" fill="${carbon}"/>
  <path d="M92 40 L108 40 L108 48 L92 48 Z" fill="${l.base}"/>

  <!-- rear wing -->
  <rect x="34" y="434" width="132" height="30" rx="3" fill="${l.second}"/>
  <rect x="34" y="434" width="132" height="30" rx="3" fill="url(#${id}g)"/>
  <path d="M38 446 L162 446" stroke="${carbon}" stroke-width="2" opacity=".6"/>
  <rect x="28" y="428" width="8" height="42" rx="2" fill="${carbon}"/>
  <rect x="164" y="428" width="8" height="42" rx="2" fill="${carbon}"/>
  <rect x="96" y="420" width="8" height="16" fill="${carbon}"/>

  <!-- numbers: nose and engine cover -->
  <text x="100" y="114" class="car__num car__num--nose" fill="${l.accent}" text-anchor="middle">${number}</text>
  <text x="100" y="330" class="car__num" fill="${l.accent}" text-anchor="middle">${number}</text>
</svg>`;
}
