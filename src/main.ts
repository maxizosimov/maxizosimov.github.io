import "./style.css";
import { carSVG } from "./car";
import { PROJECTS, STATUS_LABEL, type Project } from "./projects";

const $ = <T extends Element>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/* ---------- garages ---------- */

function garage(p: Project, i: number): string {
  const n = i + 1;
  const external = p.href && !p.href.startsWith("/");
  const target = external ? ' target="_blank" rel="noopener"' : "";
  const isPaper = p.href === "/Newsletter/";
  const cta = p.href
    ? `<a class="screen__cta" href="${esc(p.href)}"${target}>${isPaper ? "Read today's paper" : "Open the garage"} <span aria-hidden="true">${external ? "↗" : "→"}</span></a>`
    : "";
  const repo = p.repo
    ? `<a class="screen__repo mono" href="${esc(p.repo)}" target="_blank" rel="noopener">source ↗</a>`
    : "";
  const paper = isPaper
    ? `<ol class="screen__news" data-paper-list><li class="screen__empty">Loading the front page…</li></ol>`
    : "";
  const l = p.livery;
  return `
  <article class="garage${isPaper ? " garage--paper" : ""}" id="g${n}" data-garage="${n}"
    style="--base:${l.base};--second:${l.second};--accent:${l.accent}" aria-labelledby="g${n}-name">
    <div class="garage__upper" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <header class="board">
      <span class="board__pos mono">P${n}</span>
      <h2 class="board__name" id="g${n}-name">${esc(p.name)}</h2>
      <span class="board__stripe" aria-hidden="true"></span>
    </header>
    <div class="bay">
      <div class="bay__lights" aria-hidden="true"></div>
      <div class="screen">
        <p class="screen__status mono"><i class="dot dot--${p.status}"></i>${STATUS_LABEL[p.status]}</p>
        <p class="screen__what">${esc(p.what)}</p>
        ${paper}
        <p class="screen__stack mono">${esc(p.stack)}</p>
        <div class="screen__foot">${cta}${repo}</div>
      </div>
      <div class="bay__floor" aria-hidden="true"></div>
      <div class="bay__kit" aria-hidden="true">
        <span class="trolley"></span>
        <span class="tyres"><i></i><i></i><i></i><i></i></span>
        <span class="tyres"><i></i><i></i><i></i><i></i></span>
      </div>
    </div>
    <div class="apron">
      <span class="apron__box" aria-hidden="true"></span>
      ${p.href ? `<a class="car-link" href="${esc(p.href)}"${target} tabindex="-1" aria-hidden="true">` : "<div class=\"car-link\">"}
        ${carSVG(l, String(n), p.name)}
      ${p.href ? "</a>" : "</div>"}
    </div>
  </article>`;
}

function renderGarages() {
  const root = $("[data-garages]");
  if (!root) return;
  root.innerHTML = PROJECTS.map(garage).join("");
  const count = $("[data-count]");
  if (count) count.textContent = String(PROJECTS.length);

  const map = $("[data-map]");
  if (map) {
    map.innerHTML =
      `<span class="map__track" aria-hidden="true"><span class="map__car" data-map-car></span></span>` +
      PROJECTS.map(
        (p, i) =>
          `<a href="#g${i + 1}" class="map__stop" data-stop="${i + 1}" style="--c:${p.livery.base}" title="${esc(p.name)}"><span class="mono">P${i + 1}</span></a>`,
      ).join("");
  }
}

/* ---------- horizontal pit lane: wheel, keys, minimap ---------- */

function wireLane() {
  const lane = $<HTMLElement>("#lane");
  if (!lane) return;
  const wide = () => matchMedia("(min-width: 700px)").matches;

  lane.addEventListener(
    "wheel",
    (e) => {
      if (!wide() || e.ctrlKey) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        lane.scrollBy({ left: e.deltaY * 1.1 });
      }
    },
    { passive: false },
  );

  const garages = [...document.querySelectorAll<HTMLElement>("[data-garage]")];
  const step = (dir: 1 | -1) => {
    const mid = lane.scrollLeft + lane.clientWidth / 2;
    const all = [lane.querySelector<HTMLElement>(".entry")!, ...garages, lane.querySelector<HTMLElement>(".exit")!];
    const centers = all.map((el) => el.offsetLeft + el.offsetWidth / 2);
    let cur = 0;
    centers.forEach((c, i) => {
      if (Math.abs(c - mid) < Math.abs(centers[cur] - mid)) cur = i;
    });
    const target = Math.max(0, Math.min(all.length - 1, cur + dir));
    const el = all[target];
    lane.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - lane.clientWidth / 2, behavior: "smooth" });
  };
  addEventListener("keydown", (e) => {
    if (!wide() || (e.target as HTMLElement).closest("input,textarea")) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") (e.preventDefault(), step(1));
    if (e.key === "ArrowLeft" || e.key === "PageUp") (e.preventDefault(), step(-1));
  });

  // Anchor links scroll the lane sideways instead of jumping.
  document.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || !wide()) return;
    const el = document.querySelector<HTMLElement>(a.getAttribute("href")!);
    if (!el || !lane.contains(el)) return;
    e.preventDefault();
    const target = el.id === "garages" ? garages[0] : el;
    lane.scrollTo({ left: target.offsetLeft + target.offsetWidth / 2 - lane.clientWidth / 2, behavior: "smooth" });
  });

  const car = $<HTMLElement>("[data-map-car]");
  const stops = [...document.querySelectorAll<HTMLElement>("[data-stop]")];
  const onScroll = () => {
    const max = lane.scrollWidth - lane.clientWidth;
    const t = max > 0 ? lane.scrollLeft / max : 0;
    if (car) car.style.setProperty("--t", t.toFixed(4));
    const mid = lane.scrollLeft + lane.clientWidth / 2;
    let active = 0;
    garages.forEach((g, i) => {
      if (mid >= g.offsetLeft && mid < g.offsetLeft + g.offsetWidth) active = i + 1;
    });
    stops.forEach((s) => s.classList.toggle("is-active", Number(s.dataset.stop) === active));
    garages.forEach((g, i) => g.classList.toggle("is-active", i + 1 === active));
  };
  lane.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ---------- live paper on the P1 screen ---------- */

interface PaperStory {
  headline: string;
  when?: string;
  url?: string | null;
}

function ago(iso?: string): string {
  if (!iso) return "";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (!Number.isFinite(mins) || mins < 0) return "";
  if (mins < 60) return `${mins}m`;
  const h = Math.round(mins / 60);
  return h < 48 ? `${h}h` : `${Math.round(h / 24)}d`;
}

async function loadPaper() {
  const list = $("[data-paper-list]");
  if (!list) return;
  try {
    const res = await fetch("/Newsletter/latest.json", { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const feed = (await res.json()) as { stories?: PaperStory[] };
    const stories = (feed.stories ?? []).slice(0, 3);
    if (!stories.length) throw new Error("empty");
    list.innerHTML = stories
      .map((s) => {
        const href = s.url ? new URL(s.url, location.origin + "/Newsletter/").href : "/Newsletter/";
        return `<li><a href="${esc(href)}">${esc(s.headline)}</a><span class="mono">${ago(s.when)}</span></li>`;
      })
      .join("");
  } catch {
    list.remove();
  }
}

/* ---------- clocks + footer ---------- */

function tickClocks() {
  document.querySelectorAll<HTMLTimeElement>("time[data-tz]").forEach((el) => {
    el.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: el.dataset.tz }).format(
      new Date(),
    );
  });
}

function details() {
  const now = new Date();
  const year = $("[data-year]");
  if (year) year.textContent = `${now.getFullYear()} Max Izosimov`;
  const day = Math.floor((now.getTime() - Date.UTC(now.getFullYear(), 0, 0)) / 86400000);
  const lap = $("[data-lap]");
  if (lap) lap.textContent = `Lap ${day}`;
}

renderGarages();
wireLane();
loadPaper();
tickClocks();
setInterval(tickClocks, 15_000);
details();
requestAnimationFrame(() => document.documentElement.classList.add("ready"));
