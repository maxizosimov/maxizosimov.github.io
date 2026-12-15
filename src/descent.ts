// The opening: a freestyle run down a night mountain that ends on a floodlit F1 start line.
// Everything is driven by scroll position, so it plays forwards and backwards with the reader.

import { carSideSVG } from "./carSide";
import { PROJECTS } from "./projects";

const NS = "http://www.w3.org/2000/svg";

/* ---------- the world (side view, in world units) ---------- */

const W = 4600;
const H = 1900;
const TOP = 300; // summit height
const BASE = 1420; // valley floor / track level
const SLOPE_END = 2860; // where snow meets the circuit
const FENCE = 2890;

const KICKERS = [
  { lip: 900, air: 300, height: 150, trick: "360", label: "360" },
  { lip: 1540, air: 330, height: 180, trick: "flip", label: "Backflip" },
  { lip: 2180, air: 360, height: 200, trick: "cork", label: "Cork 720" },
] as const;
const RAMP = 80;
const LIFT = 42;

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

/** The snow surface without kickers. */
function slope(x: number): number {
  if (x <= 220) return TOP;
  if (x >= SLOPE_END) return BASE;
  const t = (x - 220) / (SLOPE_END - 220);
  const moguls = Math.sin(x / 38) * 4 * Math.sin(Math.PI * t);
  return TOP + (BASE - TOP) * smooth(t) + moguls;
}

/** The snow surface including the kicker ramps. */
function ground(x: number): number {
  let y = slope(x);
  for (const k of KICKERS) {
    if (x > k.lip - RAMP && x <= k.lip) y -= LIFT * ((x - (k.lip - RAMP)) / RAMP) ** 2;
  }
  return y;
}

interface Pose {
  x: number;
  y: number;
  rot: number; // degrees
  flipX: number; // -1..1, for spins seen side-on
  air: boolean;
  trick?: string;
}

function pose(x: number): Pose {
  for (const k of KICKERS) {
    if (x > k.lip && x < k.lip + k.air) {
      const u = (x - k.lip) / k.air;
      const y0 = ground(k.lip);
      const y1 = ground(k.lip + k.air);
      const y = lerp(y0, y1, u) - k.height * 4 * u * (1 - u);
      const base = lerp(-24, (Math.atan2(slope(k.lip + k.air + 2) - y1, 2) * 180) / Math.PI, u);
      const e = smooth(clamp((u - 0.08) / 0.8));
      let rot = base;
      let flipX = 1;
      if (k.trick === "360") flipX = Math.cos(e * Math.PI * 2);
      if (k.trick === "flip") rot = base - 360 * e;
      if (k.trick === "cork") {
        rot = base - 360 * e;
        flipX = Math.cos(e * Math.PI * 4);
      }
      return { x, y, rot, flipX, air: true, trick: u > 0.1 && u < 0.85 ? k.label : undefined };
    }
  }
  const y = ground(x);
  const rot = (Math.atan2(ground(x + 3) - ground(x - 3), 6) * 180) / Math.PI;
  return { x, y, rot, flipX: 1, air: false };
}

/* ---------- drawing helpers ---------- */

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, html = "") {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (html) e.innerHTML = html;
  return e;
}

// A seeded random so the trees and stars land in the same place on every visit.
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** The snow line itself, left to right. */
function ridgeLine(): string {
  let d = `M -2400 ${TOP} `;
  for (let x = 0; x <= SLOPE_END; x += 6) {
    const kick = KICKERS.find((k) => x > k.lip && x < k.lip + 6);
    d += `L ${x} ${ground(x).toFixed(1)} `;
    if (kick) d += `L ${kick.lip} ${slope(kick.lip).toFixed(1)} `;
  }
  return d + `L ${SLOPE_END + 40} ${BASE + 6} `;
}

/** The snow as a filled shape under the ridge line. */
function surfacePath(): string {
  return ridgeLine() + `L ${SLOPE_END + 40} ${H + 400} L -2400 ${H + 400} Z`;
}

function mountains(): string {
  const r = rng(7);
  const ridge = (y0: number, amp: number, step: number) => {
    let d = `M -800 ${H} L -800 ${y0} `;
    for (let x = -800; x <= W + 1600; x += step) d += `L ${x} ${(y0 - r() * amp).toFixed(0)} `;
    return d + `L ${W + 1600} ${H} Z`;
  };
  return `
    <path d="${ridge(760, 420, 260)}" fill="#1a2238"/>
    <path d="${ridge(980, 300, 190)}" fill="#151c2e"/>`;
}

function trees(): string {
  const r = rng(42);
  let out = "";
  for (let x = 260; x < SLOPE_END - 60; x += 26 + r() * 70) {
    if (KICKERS.some((k) => x > k.lip - RAMP - 60 && x < k.lip + k.air + 40)) continue;
    const s = 26 + r() * 44;
    const y = ground(x) + 8 + r() * 26;
    const shade = r() > 0.5 ? "#0f1a1c" : "#132124";
    out += `<path d="M ${x} ${y - s * 1.9} L ${x - s * 0.5} ${y - s * 0.6} L ${x - s * 0.28} ${y - s * 0.6} L ${x - s * 0.62} ${y} L ${x + s * 0.62} ${y} L ${x + s * 0.28} ${y - s * 0.6} L ${x + s * 0.5} ${y - s * 0.6} Z" fill="${shade}"/>
            <path d="M ${x} ${y - s * 1.9} L ${x - s * 0.22} ${y - s * 1.35} L ${x + s * 0.22} ${y - s * 1.35} Z" fill="#dfe7ef" opacity=".55"/>`;
  }
  return out;
}

function stars(): string {
  const r = rng(3);
  let out = "";
  for (let i = 0; i < 90; i++) {
    out += `<circle cx="${(r() * 1600).toFixed(0)}" cy="${(r() * 520).toFixed(0)}" r="${(0.6 + r() * 1.3).toFixed(1)}" fill="#fff" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`;
  }
  return out;
}

// A freestyle skier, side-on, facing right; feet at the origin.
const SKIER = `
  <g class="skier__body">
    <path d="M -38 2 L 40 2 Q 50 2 52 -6" stroke="#e10600" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M -34 -1 L -40 -10" stroke="#e10600" stroke-width="5" stroke-linecap="round"/>
    <path d="M -6 -2 L 4 -24 L -8 -40" stroke="#1d2433" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 8 -2 L 14 -22 L 2 -38" stroke="#262f42" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="-10" y="-6" width="16" height="8" rx="2" fill="#0d0f14"/>
    <rect x="4" y="-6" width="16" height="8" rx="2" fill="#0d0f14"/>
    <path d="M -10 -40 L 10 -70" stroke="#f3f1ec" stroke-width="16" stroke-linecap="round"/>
    <path d="M -6 -46 L 8 -66" stroke="#e10600" stroke-width="3" stroke-linecap="round"/>
    <path d="M 6 -62 L 26 -48 L 34 -30" stroke="#f3f1ec" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 34 -30 L 14 6" stroke="#9aa3b5" stroke-width="2.5"/>
    <circle cx="14" cy="-80" r="10" fill="#e10600"/>
    <path d="M 16 -82 L 26 -80 L 24 -74 L 15 -75 Z" fill="#f5c400"/>
  </g>`;

/* ---------- build + run ---------- */

export function mountDescent() {
  const root = document.querySelector<HTMLElement>("[data-descent]");
  const svg = root?.querySelector<SVGSVGElement>("svg");
  if (!root || !svg) return;

  const grid = PROJECTS.slice(0, 2);
  const carAt = (i: number, x: number, y: number, s: number) => {
    const l = grid[i].livery;
    const car = carSideSVG(l, String(i + 1), grid[i].name).replace('<svg class="car"', '<svg class="car" width="1000" height="220"');
    return `<g class="race-car" data-car="${i}" transform="translate(${x} ${y}) scale(${s})">${car}</g>`;
  };

  svg.innerHTML = `
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#070a14"/>
        <stop offset=".55" stop-color="#121a30"/>
        <stop offset="1" stop-color="#2a2f4a"/>
      </linearGradient>
      <linearGradient id="snow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#eef3f8"/>
        <stop offset=".5" stop-color="#cdd8e4"/>
        <stop offset="1" stop-color="#8f9fb4"/>
      </linearGradient>
      <radialGradient id="flood" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#fff6dc" stop-opacity=".5"/>
        <stop offset="1" stop-color="#fff6dc" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="moonGlow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#dfe7ff" stop-opacity=".25"/>
        <stop offset="1" stop-color="#dfe7ff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect class="sky" x="0" y="0" width="100%" height="100%" fill="url(#sky)"/>
    <g class="stars">${stars()}</g>
    <g class="moon"><circle cx="0" cy="0" r="120" fill="url(#moonGlow)"/><circle cx="0" cy="0" r="34" fill="#eef1f7"/></g>
    <g class="far">${mountains()}</g>
    <g class="world">
      <!-- circuit, behind the snow line -->
      <rect x="${FENCE}" y="${BASE - 150}" width="${W}" height="150" fill="#0d1018"/>
      <g class="stand">
        ${Array.from({ length: 14 }, (_, i) => `<rect x="${3080 + i * 90}" y="${BASE - 120 - (i % 3) * 6}" width="70" height="${70 + (i % 3) * 6}" fill="#151a26"/>`).join("")}
        ${Array.from({ length: 70 }, (_, i) => `<circle cx="${3090 + (i * 18.3) % 1250}" cy="${BASE - 100 + ((i * 7) % 40)}" r="1.6" fill="#ffd9a0" opacity=".5"/>`).join("")}
      </g>
      ${[3150, 3900].map((x) => `<g><rect x="${x}" y="${BASE - 420}" width="6" height="420" fill="#2a2f3c"/><rect x="${x - 30}" y="${BASE - 432}" width="66" height="16" fill="#3a404f"/><ellipse cx="${x + 3}" cy="${BASE - 200}" rx="320" ry="260" fill="url(#flood)"/></g>`).join("")}
      <rect x="${FENCE}" y="${BASE}" width="${W}" height="${H}" fill="#14161b"/>
      <rect x="${FENCE}" y="${BASE}" width="${W}" height="54" fill="#22242a"/>
      <rect x="${FENCE}" y="${BASE + 4}" width="${W}" height="3" fill="#e9e9e9" opacity=".8"/>
      <rect x="${FENCE}" y="${BASE + 54}" width="${W}" height="12" fill="url(#kerb)"/>
      <pattern id="kerb" width="60" height="12" patternUnits="userSpaceOnUse"><rect width="30" height="12" fill="#e10600"/><rect x="30" width="30" height="12" fill="#e9e9e9"/></pattern>
      <rect x="3520" y="${BASE}" width="14" height="54" fill="url(#chk)"/>
      <pattern id="chk" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#eee"/><rect x="7" y="7" width="7" height="7" fill="#eee"/><rect x="7" width="7" height="7" fill="#111"/><rect y="7" width="7" height="7" fill="#111"/></pattern>

      <!-- start gantry -->
      <g class="gantry-scene">
        <rect x="3600" y="${BASE - 300}" width="10" height="300" fill="#2a2f3c"/>
        <rect x="3420" y="${BASE - 318}" width="200" height="52" rx="4" fill="#0d0f13" stroke="#2c303a"/>
        ${Array.from({ length: 5 }, (_, i) => `<g class="light" data-light="${i}"><circle cx="${3444 + i * 38}" cy="${BASE - 302}" r="10"/><circle cx="${3444 + i * 38}" cy="${BASE - 280}" r="10"/></g>`).join("")}
      </g>

      <!-- the grid on the start straight -->
      ${carAt(1, 2950, BASE - 34, 0.32)}
      ${carAt(0, 3170, BASE - 12, 0.4)}

      <!-- trees, then the snow over their roots -->
      <g class="trees">${trees()}</g>
      <path d="${surfacePath()}" fill="url(#snow)"/>
      <path d="${ridgeLine()}" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>
      ${KICKERS.map((k) => `<path d="M ${k.lip - RAMP} ${slope(k.lip - RAMP)} Q ${k.lip - 20} ${slope(k.lip) - 6} ${k.lip} ${ground(k.lip)} L ${k.lip} ${slope(k.lip) + 4} Z" fill="#dfe6ee"/><rect x="${k.lip - 2}" y="${ground(k.lip) - 2}" width="5" height="${LIFT + 6}" fill="#e10600" opacity=".8"/>`).join("")}

      <!-- the catch fence between snow and circuit -->
      ${Array.from({ length: 6 }, (_, i) => `<rect x="${FENCE - 4 + i * 0}" y="${BASE - 90 + i * 15}" width="6" height="${90 - i * 15}" fill="#3b4150"/>`).join("")}
      <path d="M ${FENCE - 60} ${BASE - 70} L ${FENCE + 4} ${BASE - 90}" stroke="#e10600" stroke-width="5"/>

      <g class="spray"></g>
      <g class="skier">${SKIER}</g>
      <text class="trick" text-anchor="middle"></text>
    </g>`;

  const world = svg.querySelector<SVGGElement>(".world")!;
  const far = svg.querySelector<SVGGElement>(".far")!;
  const moon = svg.querySelector<SVGGElement>(".moon")!;
  const skier = svg.querySelector<SVGGElement>(".skier")!;
  const body = svg.querySelector<SVGGElement>(".skier__body")!;
  const trick = svg.querySelector<SVGTextElement>(".trick")!;
  const sprayG = svg.querySelector<SVGGElement>(".spray")!;
  const lights = [...svg.querySelectorAll<SVGGElement>(".light")];
  const cars = [...svg.querySelectorAll<SVGGElement>(".race-car")];
  const carBase = cars.map((c) => c.getAttribute("transform")!);
  const captions = [...root.querySelectorAll<HTMLElement>("[data-show]")];

  // snow spray: a short trail of particles behind the skis
  const spray = Array.from({ length: 16 }, () => sprayG.appendChild(el("circle", { r: 3, fill: "#fff" })));
  const trail: Pose[] = [];

  let vw = 1600;
  let vh = 900;
  const resize = () => {
    const aspect = innerHeight / innerWidth;
    if (aspect > 1) {
      vw = 820;
      vh = Math.round(820 * aspect);
    } else {
      vw = 1600;
      vh = Math.round(1600 * aspect);
    }
    svg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
    render();
  };

  function progress(): number {
    const r = root!.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight));
  }

  // scroll timeline
  const RUN_END = 0.8; // skier reaches the fence
  const LIGHTS = [0.84, 0.86, 0.88, 0.9, 0.92];
  const OUT = 0.95;

  function render() {
    const p = progress();

    // skier x along the run; eases into a stop at the fence
    const s = span(p, 0.02, RUN_END);
    const x = s < 0.92 ? lerp(140, SLOPE_END - 90, s / 0.92) : lerp(SLOPE_END - 90, SLOPE_END - 20, 1 - (1 - (s - 0.92) / 0.08) ** 2);
    const ps = pose(x);
    skier.setAttribute("transform", `translate(${ps.x.toFixed(1)} ${ps.y.toFixed(1)}) rotate(${ps.rot.toFixed(1)})`);
    body.setAttribute("transform", `translate(0 0) scale(${ps.flipX.toFixed(3)} 1)`);
    trick.textContent = ps.trick ?? "";
    trick.setAttribute("x", ps.x.toFixed(0));
    trick.setAttribute("y", (ps.y - 130).toFixed(0));

    // spray only while on snow and moving
    trail.unshift(ps);
    trail.length = Math.min(trail.length, spray.length);
    spray.forEach((c, i) => {
      const t = trail[i];
      const show = t && !t.air && s > 0 && s < 1 && i > 0;
      c.setAttribute("opacity", show ? String((0.5 * (1 - i / spray.length)).toFixed(2)) : "0");
      if (t) {
        c.setAttribute("cx", (t.x - 30 - i * 3).toFixed(1));
        c.setAttribute("cy", (t.y - 4 - i * 1.6).toFixed(1));
        c.setAttribute("r", (2 + i * 0.5).toFixed(1));
      }
    });

    // camera follows the skier, then settles on the start straight
    const settle = smooth(span(p, RUN_END - 0.06, 0.86));
    const camX = lerp(ps.x + vw * 0.08, 3260, settle);
    const camY = lerp(ps.y - vh * 0.08, BASE - vh * 0.18, settle);
    const tx = vw / 2 - camX;
    const ty = vh / 2 - camY;
    world.setAttribute("transform", `translate(${tx.toFixed(1)} ${ty.toFixed(1)})`);
    far.setAttribute("transform", `translate(${(tx * 0.18).toFixed(1)} ${(ty * 0.35 + vh * 0.1).toFixed(1)})`);
    moon.setAttribute("transform", `translate(${(vw * 0.78 + tx * 0.04).toFixed(1)} ${(vh * 0.2 + ty * 0.04).toFixed(1)})`);

    // lights on one by one, then out
    const out = p >= OUT;
    lights.forEach((l, i) => l.classList.toggle("on", p >= LIGHTS[i] && !out));

    // away they go
    const go = span(p, OUT, 1);
    cars.forEach((c, i) => {
      const dx = 2600 * go * go * (1 - i * 0.06);
      c.setAttribute("transform", `translate(${dx.toFixed(1)} 0) ${carBase[i]}`);
    });

    // captions
    captions.forEach((c) => {
      const [a, b] = c.dataset.show!.split(",").map(Number);
      const vis = p >= a && p <= b;
      c.classList.toggle("is-on", vis);
    });
  }

  let ticking = false;
  addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        render();
      });
    },
    { passive: true },
  );
  addEventListener("resize", resize);
  resize();
}
