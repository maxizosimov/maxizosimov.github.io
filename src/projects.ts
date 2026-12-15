export type Status = "live" | "run" | "build";

export interface Project {
  name: string;
  what: string;
  stack: string;
  status: Status;
  /** Where the project itself lives (a running page or the repo). */
  href?: string;
  /** Source code, when it's different from href. */
  repo?: string;
}

const gh = (repo: string) => `https://github.com/maxizosimov/${repo}`;

// Order is the grid order: P1 first.
export const PROJECTS: Project[] = [
  {
    name: "The Paper",
    what: "A calm AI news briefing. Reads dozens of sources, groups coverage into storylines and lets a local model decide what's worth your time.",
    stack: "Python · Ollama · embeddings",
    status: "live",
    href: "/Newsletter/",
    repo: gh("Newsletter"),
  },
  {
    name: "Warden",
    what: "Lets AI agents shop for you without handing over your card. Checks every purchase against your rules, then gives the checkout back.",
    stack: "Python · MCP · local models",
    status: "build",
    href: gh("local-warden"),
  },
  {
    name: "Jitterbug",
    what: "A desktop resource copilot. See what your apps and agents are doing, find slowdowns, make room for the work that matters.",
    stack: "Tauri · Rust · Svelte",
    status: "build",
    href: "https://github.com/asboyer/jitterbug",
  },
  {
    name: "F1 Predictor",
    what: "Predicts every Formula 1 race, locks the prediction in before the start and scores itself against the result.",
    stack: "Python · backtested since 2023",
    status: "run",
    href: gh("F1"),
  },
  {
    name: "Hockey Predictor",
    what: "Picks NHL and SHL games before puck drop and grades each pick against the final score.",
    stack: "Python · no dependencies",
    status: "build",
    href: gh("NHL-SHL"),
  },
  {
    name: "Learno",
    what: "A practice studio for coding interviews. Python runs in the browser; an optional coach runs on a local model.",
    stack: "Pyodide · Ollama",
    status: "run",
    href: gh("Learno"),
  },
  {
    name: "Claw Copy",
    what: "A tiny macOS menu bar app: select text anywhere and it's already on your clipboard.",
    stack: "Swift · macOS",
    status: "run",
    href: gh("claw-copy"),
  },
  {
    name: "FastPod",
    what: "Search any podcast, transcribe an episode and find the ad breaks, with timestamps.",
    stack: "Python · speech-to-text",
    status: "run",
    href: gh("FastPod"),
  },
  {
    name: "Transfer Values",
    what: "Forecasts a footballer's form, then their future transfer value, for forwards and midfielders.",
    stack: "LSTM · Bayesian regression",
    status: "run",
    href: gh("Transfer-Value-Predictions"),
  },
];

export const STATUS_LABEL: Record<Status, string> = {
  live: "Live",
  run: "Running",
  build: "In the garage",
};
