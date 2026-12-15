// An original side-profile drawing of a modern F1 car, facing right, with a generated livery.
// viewBox is 1000 x 220; the ground line is y = 200.

interface Livery {
  base: string; // main body colour
  second: string; // wings, endplates, livery shapes
  accent: string; // pinstripe, number, small details
  pattern: "sweep" | "split" | "band" | "chevron";
  /** Tyre compound stripe colour. */
  tyre: string;
}

let uid = 0;
export type { Livery };

const BODY =
  "M120 176 L122 146 C170 132 262 100 336 72 L364 58 L404 58 L412 90 L448 96 L560 98 " +
  "C650 104 770 126 880 145 L948 153 L948 161 L880 164 C790 166 700 166 636 166 " +
  "C600 167 584 160 552 154 C480 150 340 168 250 177 Z";

function patternShapes(p: Livery["pattern"], second: string, accent: string): string {
  switch (p) {
    case "sweep":
      return `<path d="M300 40 L420 40 L250 200 L130 200 Z" fill="${second}"/>
              <path d="M430 40 L452 40 L282 200 L260 200 Z" fill="${accent}"/>
              <path d="M700 90 C780 120 860 140 960 150 L960 170 L700 170 Z" fill="${second}"/>`;
    case "split":
      return `<path d="M100 132 C300 128 600 132 960 150 L960 200 L100 200 Z" fill="${second}"/>
              <path d="M100 126 C300 122 600 126 960 144 L960 150 C600 132 300 128 100 132 Z" fill="${accent}"/>`;
    case "band":
      return `<rect x="100" y="120" width="880" height="22" fill="${second}" transform="rotate(3 500 130)"/>
              <rect x="100" y="146" width="880" height="5" fill="${accent}" transform="rotate(3 500 130)"/>
              <path d="M760 100 L960 100 L960 200 L700 200 Z" fill="${second}" opacity=".9"/>`;
    case "chevron":
      return `<path d="M200 40 L330 40 L440 120 L330 200 L200 200 L310 120 Z" fill="${second}"/>
              <path d="M340 40 L366 40 L476 120 L366 200 L340 200 L450 120 Z" fill="${accent}"/>
              <path d="M820 120 L960 120 L960 200 L760 200 Z" fill="${second}"/>`;
  }
}

function wheel(cx: number, cy: number, r: number, tyre: string): string {
  const rim = r * 0.58;
  const spokes = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5;
    return `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * rim * 0.92).toFixed(1)}" y2="${(cy + Math.sin(a) * rim * 0.92).toFixed(1)}"/>`;
  }).join("");
  return `
    <g class="wheel">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0d0d0f"/>
      <circle cx="${cx}" cy="${cy}" r="${r - 3}" fill="none" stroke="#1d1e22" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.78}" fill="none" stroke="${tyre}" stroke-width="3"/>
      <circle cx="${cx}" cy="${cy}" r="${rim}" fill="#26272c"/>
      <g stroke="#3a3c43" stroke-width="3">${spokes}</g>
      <circle cx="${cx}" cy="${cy}" r="${rim * 0.3}" fill="#111"/>
      <circle cx="${cx}" cy="${cy}" r="${rim * 0.12}" fill="${tyre}"/>
    </g>`;
}

export function carSideSVG(l: Livery, number: string, label: string): string {
  const id = `s${uid++}`;
  const carbon = "#15161a";
  return `
<svg class="car" viewBox="0 0 1000 220" role="img" aria-label="${label} car, number ${number}">
  <defs>
    <clipPath id="${id}b"><path d="${BODY}"/></clipPath>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".28"/>
      <stop offset=".35" stop-color="#fff" stop-opacity=".04"/>
      <stop offset=".75" stop-color="#000" stop-opacity=".1"/>
      <stop offset="1" stop-color="#000" stop-opacity=".45"/>
    </linearGradient>
    <radialGradient id="${id}s" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#000" stop-opacity=".7"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <ellipse cx="520" cy="203" rx="500" ry="14" fill="url(#${id}s)"/>

  <!-- rear wing + beam wing + diffuser -->
  <path d="M88 150 L150 138" stroke="${carbon}" stroke-width="8"/>
  <path d="M66 186 L134 160 L134 188 L56 188 Z" fill="${carbon}"/>
  <rect x="44" y="132" width="78" height="8" rx="2" fill="${carbon}"/>
  <path d="M42 38 L112 38 L118 122 C112 142 94 152 70 156 L44 120 Z" fill="${l.second}"/>
  <path d="M42 38 L112 38 L118 122 C112 142 94 152 70 156 L44 120 Z" fill="url(#${id}g)"/>
  <rect x="30" y="38" width="96" height="11" rx="3" fill="${carbon}"/>
  <rect x="36" y="54" width="86" height="8" rx="3" fill="${carbon}"/>
  <path d="M44 70 L110 70" stroke="${l.accent}" stroke-width="4"/>

  <!-- shark fin -->
  <path d="M364 60 L138 128 L148 134 L372 72 Z" fill="${l.base}"/>
  <path d="M364 60 L138 128 L148 134 L372 72 Z" fill="#000" opacity=".18"/>

  <!-- floor -->
  <path d="M118 176 L760 172 L760 184 L118 190 Z" fill="${carbon}"/>
  <path d="M300 188 L740 182" stroke="${l.accent}" stroke-width="2" opacity=".8"/>

  <!-- suspension -->
  <g stroke="${carbon}" stroke-width="5" stroke-linecap="round">
    <line x1="600" y1="132" x2="800" y2="140"/>
    <line x1="610" y1="160" x2="800" y2="158"/>
    <line x1="120" y1="150" x2="180" y2="142"/>
  </g>

  <path d="M240 150 L640 150 L640 176 L240 182 Z" fill="${carbon}"/>

  <!-- body + livery -->
  <path d="${BODY}" fill="${l.base}"/>
  <g clip-path="url(#${id}b)">${patternShapes(l.pattern, l.second, l.accent)}</g>
  <path d="${BODY}" fill="url(#${id}g)"/>

  <!-- sidepod line, inlet, engine cover vents -->
  <path d="M566 114 C520 108 380 110 300 126 C276 132 262 144 256 160" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2.5"/>
  <path d="M566 112 L584 114 L580 134 L568 132 Z" fill="#0a0a0c"/>
  <path d="M250 112 L300 98 M256 120 L306 106 M262 128 L312 114" stroke="#000" stroke-opacity=".3" stroke-width="2"/>

  ${wheel(180, 144, 56, l.tyre)}

  <!-- airbox intake -->
  <ellipse cx="404" cy="72" rx="7" ry="12" fill="#0a0a0c"/>

  <!-- cockpit, helmet, halo, mirror -->
  <path d="M446 98 C470 92 530 92 560 100 L560 104 L446 102 Z" fill="#0a0a0c"/>
  <circle cx="482" cy="86" r="19" fill="${l.accent}"/>
  <path d="M488 76 C498 78 502 86 500 92 L480 92 C480 84 482 78 488 76 Z" fill="#111" opacity=".9"/>
  <path d="M468 80 C474 72 486 70 494 72" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>
  <path d="M432 98 C462 58 548 58 594 98" fill="none" stroke="${carbon}" stroke-width="8" stroke-linecap="round"/>
  <path d="M584 86 L588 102" stroke="${carbon}" stroke-width="6"/>
  <path d="M600 98 L616 88 L630 90 L628 98" fill="${carbon}"/>

  <!-- number + name -->
  <text x="250" y="132" class="car__num" fill="${l.accent}">${number}</text>
  <text x="560" y="150" text-anchor="end" class="car__name" fill="${l.accent}">${label.toUpperCase()}</text>
  <text x="790" y="146" class="car__num car__num--nose" fill="${l.accent}" transform="rotate(9 790 146)">${number}</text>

  ${wheel(800, 149, 51, l.tyre)}

  <!-- front wing -->
  <path d="M842 186 L978 184 L980 194 L840 196 Z" fill="${carbon}"/>
  <path d="M850 176 L968 174 L970 182 L848 184 Z" fill="${l.second}"/>
  <path d="M866 158 L922 156 L976 192 L862 196 Z" fill="${l.second}"/>
  <path d="M866 158 L922 156 L976 192 L862 196 Z" fill="url(#${id}g)"/>
  <path d="M872 166 L926 164" stroke="${l.accent}" stroke-width="3"/>
</svg>`;
}
