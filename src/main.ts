import "./style.css";
import { PROJECTS, STATUS_LABEL } from "./projects";

const $ = <T extends Element>(sel: string) => document.querySelector<T>(sel);

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/* ---------- starting grid ---------- */

function renderGrid() {
  const tower = $("[data-tower]");
  if (!tower) return;
  tower.innerHTML = PROJECTS.map((p, i) => {
    const pos = `P${i + 1}`;
    const external = p.href && !p.href.startsWith("/");
    const target = external ? ' target="_blank" rel="noopener"' : "";
    const name = p.href
      ? `<a class="tower__link" href="${esc(p.href)}"${target}>${esc(p.name)}</a>`
      : esc(p.name);
    const repo = p.repo
      ? ` <a class="tower__repo mono" href="${esc(p.repo)}" target="_blank" rel="noopener">source</a>`
      : "";
    return `
      <div class="tower__row${i === 0 ? " tower__row--lead" : ""}" role="row" style="--i:${i}">
        <span class="tower__pos mono" role="cell">${pos}</span>
        <span class="tower__name" role="cell">${name}${repo}</span>
        <span class="tower__what col-what" role="cell">${esc(p.what)}</span>
        <span class="tower__stack col-stack mono" role="cell">${esc(p.stack)}</span>
        <span class="tower__status mono" role="cell"><i class="dot dot--${p.status}"></i>${STATUS_LABEL[p.status]}</span>
      </div>`;
  }).join("");

  const meta = $("[data-grid-meta]");
  if (meta) meta.textContent = `${PROJECTS.length} entries · ${PROJECTS.filter((p) => p.status !== "build").length} on track`;
}

/* ---------- live paper panel ---------- */

interface PaperStory {
  headline: string;
  essence?: string;
  when?: string;
  url?: string | null;
}
interface PaperFeed {
  updated?: string;
  edition?: string;
  stories?: PaperStory[];
}

function ago(iso?: string): string {
  if (!iso) return "";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (!Number.isFinite(mins) || mins < 0) return "";
  if (mins < 60) return `+${mins}m`;
  const h = Math.round(mins / 60);
  return h < 48 ? `+${h}h` : `+${Math.round(h / 24)}d`;
}

async function loadPaper() {
  const list = $("[data-paper-list]");
  const stamp = $("[data-paper-stamp]");
  if (!list) return;
  try {
    const res = await fetch("/Newsletter/latest.json", { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const feed = (await res.json()) as PaperFeed;
    const stories = (feed.stories ?? []).slice(0, 4);
    if (!stories.length) throw new Error("empty");
    if (stamp) stamp.textContent = feed.updated ? `Updated ${ago(feed.updated).replace("+", "")} ago` : feed.edition ?? "Today";
    list.innerHTML = stories
      .map((s) => {
        const href = s.url ? new URL(s.url, location.origin + "/Newsletter/").href : "/Newsletter/";
        return `<li><a href="${esc(href)}"><span class="paper__h">${esc(s.headline)}</span><span class="paper__age mono">${ago(s.when)}</span></a></li>`;
      })
      .join("");
  } catch {
    // No feed yet (or offline): keep the panel honest and point at the paper itself.
    list.innerHTML = `<li class="paper__empty">Storylines, model releases, trending repos and explainers. Updated every hour.</li>`;
  }
}

/* ---------- clocks + small details ---------- */

function tickClocks() {
  document.querySelectorAll<HTMLTimeElement>("time[data-tz]").forEach((el) => {
    el.textContent = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: el.dataset.tz,
    }).format(new Date());
  });
}

function details() {
  const now = new Date();
  const year = $("[data-year]");
  if (year) year.textContent = String(now.getFullYear());
  const start = Date.UTC(now.getFullYear(), 0, 0);
  const day = Math.floor((now.getTime() - start) / 86400000);
  const lap = $("[data-lap]");
  if (lap) lap.textContent = `Lap ${day} / ${new Date(now.getFullYear(), 1, 29).getDate() === 29 ? 366 : 365}`;
}

renderGrid();
loadPaper();
tickClocks();
setInterval(tickClocks, 15_000);
details();
requestAnimationFrame(() => document.documentElement.classList.add("ready"));
