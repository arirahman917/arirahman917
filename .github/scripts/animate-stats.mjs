import fs from "node:fs";
import path from "node:path";

const username = process.env.GH_USERNAME || "arirahman917";
const outDir = process.env.STATS_OUT_DIR || "D:/Work/Portofolio/readme-my-github/assets/stats";
fs.mkdirSync(outDir, { recursive: true });

const CARDS = [
  { name: "profile-details", file: "profile-details" },
  { name: "repos-per-language", file: "repos-per-language" },
  { name: "stats", file: "stats" },
];
const THEMES = ["default", "nord_dark"];

function buildInjectedCss(cardName) {
  const base = `
      * {
        font-family: 'Segoe UI', Ubuntu, "Helvetica Neue", Sans-Serif;
      }
      @keyframes gpscRowIn {
        0%   { opacity: 0.25; transform: translate3d(0, 6px, 0); }
        100% { opacity: 1; transform: translate3d(0, 0, 0); }
      }
      .gpsc-item {
        animation: gpscRowIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) calc(var(--gpsc-i, 0) * 110ms + 120ms) both;
      }
  `;

  if (cardName === "profile-details") {
    return (
      base +
      `
      @keyframes gpscAreaReveal {
        0%   { width: 0px; }
        100% { width: var(--gpsc-w, 410px); }
      }
      .gpsc-reveal {
        animation: gpscAreaReveal 1.6s cubic-bezier(0.22, 1, 0.36, 1) 0.25s both;
      }
      `
    );
  }

  if (cardName === "repos-per-language") {
    return (
      base +
      `
      @keyframes gpscArcUnfold {
        0%   { opacity: 0.15; transform: rotate(-32deg) scale(0.84); }
        100% { opacity: 1; transform: rotate(0deg) scale(1); }
      }
      .arc {
        transform-origin: 0px 0px;
        animation: gpscArcUnfold 0.95s cubic-bezier(0.22, 1, 0.36, 1) calc(var(--gpsc-i, 0) * 110ms + 220ms) both;
      }
      `
    );
  }

  // stats card (preserve SVG transform="scale(6)" on the Octocat inner <g>)
  return (
    base +
    `
      @keyframes gpscBadgeIn {
        0%   { opacity: 0.2; }
        100% { opacity: 1; }
      }
      g[transform="translate(220,20)"] > g {
        animation: gpscBadgeIn 0.9s ease-out 0.3s both;
      }
    `
  );
}

for (const card of CARDS) {
  for (const theme of THEMES) {
    const url = `https://github-profile-summary-cards.vercel.app/api/cards/${card.name}?username=${username}&theme=${theme}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed fetching ${url}: HTTP ${res.status}`);
    }
    let svg = await res.text();
    const css = buildInjectedCss(card.name);
    svg = svg.replace(/<style>[\s\S]*?<\/style>/, `<style><![CDATA[${css}]]></style>`);
    const outPath = path.join(outDir, `${card.file}-${theme}.svg`);
    fs.writeFileSync(outPath, svg, "utf8");
    console.log(`Saved ${outPath} (${svg.length} bytes)`);
  }
}
