import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const API = process.env.PREVIEW_API ?? "http://localhost:3000";

const LINKS = [
  ["Portfolio", "https://judeojini.com", "portfolio"],
  ["LinkedIn", "https://www.linkedin.com/in/chizoba-jude-ojini", "linkedin"],
  ["npm", "https://www.npmjs.com/~deityhub", "npm"],
  ["Email", "mailto:contact@judeojini.com", "email"],
  ["Resume", "https://drive.google.com/file/d/19DDVBIr_yhV4gLxK32tblpcSomr-Z_kj/view?usp=sharing", "resume"]
];

function readme(theme) {
  const img = (name) => `<img src="${API}/${name}.svg?theme=${theme}" alt="${name}">`;
  const badges = LINKS.map(([label, href, item]) =>
    `<a href="${href}"><img class="badge" src="${API}/badge/${item}.svg" alt="${label}"></a>`
  ).join("");
  return `
    ${img("hero")}
    <img src="${API}/skills.svg" alt="skills">
    ${img("stack")}
    <div class="two-col">
      <div class="col">${img("top-langs")}</div>
      <div class="col stack-col">
        ${img("stats")}
        ${img("streak")}
      </div>
    </div>
    ${img("projects")}
    ${img("contributions")}
    ${img("achievements")}
    <div class="links">${badges}</div>
  `;
}

const page = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Profile README preview</title>
<style>
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #24292f; }
  .label { max-width: 820px; margin: 0 auto; padding: 28px 20px 10px; color: #8b949e; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; }
  .gh { max-width: 820px; margin: 0 auto 28px; border-radius: 12px; padding: 36px 40px; }
  .gh.light { background: #ffffff; color: #1f2328; }
  .gh.dark { background: #0d1111; color: #e6edf3; }
  .gh p { line-height: 1.6; margin: 12px 0; }
  .gh a { color: #0969da; text-decoration: none; }
  .gh.dark a { color: #4493f8; }
  .gh img { max-width: 100%; display: block; margin: 10px 0; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; max-width: 740px; margin: 10px 0; }
  .two-col .col { min-width: 0; }
  .two-col .stack-col { display: flex; flex-direction: column; gap: 16px; }
  .two-col img { width: 100%; height: auto; margin: 0; }
  @media (max-width: 600px) { .two-col { grid-template-columns: 1fr; } }
  .links { display: flex; gap: 10px; flex-wrap: wrap; margin: 18px 0 4px; }
  .badge { display: inline-block; margin: 0; }
</style>
</head>
<body>
  <div class="label">Live API — ${API} · light theme</div>
  <div class="gh light">${readme("light")}</div>
  <div class="label">Dark theme</div>
  <div class="gh dark">${readme("dark")}</div>
</body>
</html>`;

writeFileSync(join(ROOT, "preview.html"), page);
console.log("preview.html written");