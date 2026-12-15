import "./style.css";
import { carSVG } from "./car";
import { mountDescent } from "./descent";
import { PROJECTS, STATUS_LABEL, type Project } from "./projects";

const $ = <T extends Element>(sel: string) => document.querySelector<T>(sel);

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/* ---------- the grid: two staggered columns, P1 on pole ---------- */

function slot(p: Project, i: number): string {
  const n = i + 1;
  const side = n % 2 ? "left" : "right";
  const external = p.href && !p.href.startsWith("/");
  const target = external ? ' target="_blank" rel="noopener"' : "";
  const isPaper = p.href === "/Newsletter/";
  const cta = p.href
    ? `<a class="card__cta" href="${esc(p.href)}"${target}>${isPaper ? "Read today's paper" : "Open project"} <span aria-hidden="true">${external ? "↗" : "→"}</span></a>`
    : "";
  const repo = p.repo
    ? `<a class="card__repo mono" href="${esc(p.repo)}" target="_blank" rel="noopener">source ↗</a>`
    : "";
  const news = isPaper ? `<ol class="card__news" data-paper-list></ol>` : "";
  const l = p.livery;
  // Grid rows are half a slot tall, so each car starts one half-row behind the car ahead.
  return `
  <article class="pos pos--${side}${isPaper ? " pos--paper" : ""}" id="p${n}" aria-labelledby="p${n}-name"
    style="--row:${i + 2};--base:${l.base};--second:${l.second}">
    <div class="box">
      <span class="box__num mono" aria-hidden="true">${n}</span>
      ${p.href ? `<a class="box__car" href="${esc(p.href)}"${target} tabindex="-1" aria-hidden="true">` : '<div class="box__car">'}
        ${carSVG(l, String(n), p.name)}
      ${p.href ? "</a>" : "</div>"}
    </div>
    <div class="card">
      <header class="card__head">
        <span class="card__pos mono">P${n}</span>
        <h2 class="card__name" id="p${n}-name">${esc(p.name)}</h2>
        <span class="card__status mono"><i class="dot dot--${p.status}"></i>${STATUS_LABEL[p.status]}</span>
      </header>
      <p class="card__what">${esc(p.what)}</p>
      ${news}
      <p class="card__stack mono">${esc(p.stack)}</p>
      <div class="card__foot">${cta}${repo}</div>
    </div>
  </article>`;
}

function renderGrid() {
  const root = $<HTMLElement>("[data-grid]");
  if (!root) return;
  root.style.setProperty("--rows", String(PROJECTS.length + 3));
  root.innerHTML =
    `<div class="track" aria-hidden="true"><span class="track__line"></span></div>` + PROJECTS.map(slot).join("");
  const count = $("[data-count]");
  if (count) count.textContent = String(PROJECTS.length);
}

/* ---------- live paper on the P1 card ---------- */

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

/* ---------- lights out, clocks, footer ---------- */

function lightsOut() {
  const lights = [...document.querySelectorAll<HTMLElement>(".gantry span")];
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  lights.forEach((l, i) => setTimeout(() => l.classList.add("on"), 300 + i * 420));
  setTimeout(() => lights.forEach((l) => l.classList.remove("on")), 300 + lights.length * 420 + 700);
}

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

renderGrid();
loadPaper();
mountDescent();
tickClocks();
setInterval(tickClocks, 15_000);
details();
requestAnimationFrame(() => document.documentElement.classList.add("ready"));
