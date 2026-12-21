export const SANS = '-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif';
export const MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace';

export const THEMES = {
  light: {
    name: "light", bg: "#ffffff", ink: "#111827", muted: "#4b5563", tile: "#f3f4f6", accent: "#8b5cf6", rule: "#e5e7eb",
    accents: ["#ff4d8d", "#ffb020", "#22d3ee", "#8b5cf6", "#22c55e", "#ff6b35"]
  },
  dark: {
    name: "dark", bg: "#0d1117", ink: "#e6edf3", muted: "#9198a1", tile: "#161b22", accent: "#a78bfa", rule: "#21262d",
    accents: ["#ff7ab0", "#ffc95c", "#67e8f9", "#a78bfa", "#4ade80", "#ff9366"]
  }
};

const LANG_COLORS = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", Python: "#3572A5", CSS: "#563d7c",
  HTML: "#e34c26", Shell: "#89e051", JSON: "#292929", YAML: "#cb171e",
  Dockerfile: "#384d54", "Jupyter Notebook": "#DA5B0B", Vue: "#41b883", Svelte: "#ff3e00",
  Go: "#00ADD8", Rust: "#dea584", Java: "#b07219", PHP: "#4F5D95", Ruby: "#701516",
  C: "#555555", "C++": "#f34b7d", "C#": "#178600", Kotlin: "#A97BFF", Swift: "#F05138",
  Dart: "#00B4AB", Elixir: "#6e4a7e", Haskell: "#5e5086", Lua: "#000080",
  Makefile: "#427819", Nix: "#7e7eff", Scala: "#c22d40", Solidity: "#AA6746", Terraform: "#623CE4",
  SCSS: "#c6538c", MDX: "#fcb32b", Astro: "#ff5a03", Sass: "#c6538c"
};

const STARS_D = "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z";

const STAT_ICONS = {
  contributions: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  commits: '<circle cx="12" cy="12" r="3"/><path d="M3 12h6"/><path d="M15 12h6"/>',
  repos: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  stars: `<path d="${STARS_D}"/>`,
  forks: '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
  followers: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  gists: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
  since: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>'
};

const STAT_LABELS = {
  contributions: "Total Contributions",
  commits: "Contributions · year",
  repos: "Public Repos",
  stars: "Stars Earned",
  forks: "Forks",
  followers: "Followers",
  gists: "Gists",
  since: "Coding Since"
};

const CONTRIB_SCALES = {
  light: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
  dark: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"]
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmtInt = (n) => Number(n).toLocaleString("en-US");

function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sh) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t);
  return "#" + [ch(16), ch(8), ch(0)].map((v) => v.toString(16).padStart(2, "0")).join("");
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}

const onColor = (c) => (luminance(c) > 0.55 ? "#111827" : "#ffffff");

function svgOpen(width, height, family = SANS) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family='${family}'>`;
}

function frame(s, w, h, theme, accent, rx = 10) {
  const sh = theme.name === "dark" ? accent : theme.ink;
  s += `<rect x="5" y="5" width="${w}" height="${h}" rx="${rx}" fill="${sh}"/>`;
  s += `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="${theme.bg}" stroke="${theme.ink}" stroke-width="2"/>`;
  return s;
}

function cardTitle(s, title, theme) {
  s += `<text x="20" y="34" font-size="14" font-weight="800" letter-spacing="1.5" fill="${theme.ink}">${esc(String(title).toUpperCase())}</text>`;
  return s;
}

function wrapText(text, maxChars, maxLines = 8) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].slice(0, maxChars - 1) + "…";
    return kept;
  }
  return lines;
}

export function renderHero(user, avatar, theme, cfg) {
  const w = 720;
  const a = theme.accents;
  const year = new Date(user.created_at).getUTCFullYear();
  const introLines = wrapText(cfg.intro ?? "", 96, 8);
  const topH = 160;
  const h = topH + (introLines.length ? introLines.length * 18 + 16 : 0);
  let s = svgOpen(w + 6, h + 6);
  s = frame(s, w, h, theme, a[0]);
  s += `<circle cx="${w - 28}" cy="${h - 34}" r="6" fill="${a[2]}" stroke="${theme.ink}" stroke-width="2"/>`;
  if (!introLines.length) {
    s += `<rect x="150" y="${h - 22}" width="10" height="10" fill="${a[1]}" stroke="${theme.ink}" stroke-width="2" transform="rotate(18 155 ${h - 17})"/>`;
  }
  const acx = 78;
  const acy = topH / 2;
  s += `<circle cx="${acx + 4}" cy="${acy + 4}" r="42" fill="${theme.name === "dark" ? a[3] : theme.ink}"/>`;
  s += `<circle cx="${acx}" cy="${acy}" r="42" fill="${theme.tile}" stroke="${theme.ink}" stroke-width="3"/>`;
  if (avatar) {
    s += `<defs><clipPath id="avclip"><circle cx="${acx}" cy="${acy}" r="40"/></clipPath></defs>`;
    s += `<image href="${avatar}" x="${acx - 40}" y="${acy - 40}" width="80" height="80" preserveAspectRatio="xMidYMid slice" clip-path="url(#avclip)"/>`;
  } else {
    const initials = String(user.name ?? user.login ?? "?").split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
    s += `<text x="${acx}" y="${acy + 11}" text-anchor="middle" font-size="30" font-weight="800" fill="${theme.ink}">${esc(initials)}</text>`;
  }
  s += `<text x="142" y="60" font-size="29" font-weight="800" letter-spacing="0.5" fill="${theme.ink}">${esc(String(user.name ?? user.login).toUpperCase())}</text>`;
  const role = String(user.bio ?? "Software Engineer").toUpperCase();
  const chipW = Math.ceil(role.length * 8.4) + 26;
  s += `<rect x="142" y="76" width="${chipW}" height="27" rx="13.5" fill="${a[0]}" stroke="${theme.ink}" stroke-width="2"/>`;
  s += `<text x="${142 + chipW / 2}" y="94" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="1.5" fill="${onColor(a[0])}">${esc(role)}</text>`;
  s += `<text x="142" y="132" font-size="12.5" fill="${theme.muted}" font-family='${MONO}'>${esc(cfg.tagline ?? "complex problems -> simple products")}</text>`;
  s += `<g transform="rotate(7 ${w - 72} 45)">`;
  s += `<rect x="${w - 118}" y="32" width="92" height="27" rx="13.5" fill="${a[1]}" stroke="${theme.ink}" stroke-width="2"/>`;
  s += `<text x="${w - 72}" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="${onColor(a[1])}" font-family='${MONO}'>EST. ${year}</text>`;
  s += `</g>`;
  s += `<text x="${w - 20}" y="80" text-anchor="end" font-size="11" fill="${theme.muted}" font-family='${MONO}'>@${esc(user.login)}</text>`;
  let y = topH + 12;
  for (const ln of introLines) {
    s += `<text x="36" y="${y}" font-size="12" fill="${theme.ink}">${esc(ln)}</text>`;
    y += 18;
  }
  return s + "</svg>";
}
export function renderStats(entries, user, streak, theme, cfg) {
  const w = cfg.width ?? 560;
  const a = theme.accents;
  const cols = Math.min(cfg.columns ?? 3, Math.max(entries.length, 1));
  const pad = 20;
  const gap = 10;
  const tileH = 72;
  const tileW = Math.floor((w - pad * 2 - gap * (cols - 1)) / cols);
  const rows = Math.ceil(entries.length / cols);
  const level = new Date().getUTCFullYear() - new Date(user.created_at).getUTCFullYear() + 1;
  const hasXp = Boolean(streak);
  const tilesY = hasXp ? 104 : 56;
  const h = tilesY + rows * (tileH + gap) - gap + 16;
  let s = svgOpen(w + 6, h + 6);
  s = frame(s, w, h, theme, a[3]);
  s = cardTitle(s, cfg.title ?? "PLAYER STATS", theme);
  const chipW = 76;
  s += `<rect x="${w - pad - chipW}" y="14" width="${chipW}" height="26" rx="13" fill="${a[1]}" stroke="${theme.ink}" stroke-width="2"/>`;
  s += `<text x="${w - pad - chipW / 2}" y="31.5" text-anchor="middle" font-size="11.5" font-weight="800" fill="${onColor(a[1])}" font-family='${MONO}'>LVL ${level}</text>`;
  if (hasXp) {
    const goal = Math.max(500, Math.ceil((streak.lastYear + 1) / 500) * 500);
    const pct = Math.min(1, streak.lastYear / goal);
    const segs = 20;
    const segGap = 3;
    const segW = Math.floor((w - pad * 2 - segGap * (segs - 1)) / segs);
    const filled = Math.round(pct * segs);
    s += `<text x="${pad}" y="66" font-size="10.5" fill="${theme.muted}" font-family='${MONO}'>XP ${fmtInt(streak.lastYear)} / ${fmtInt(goal)}</text>`;
    s += `<text x="${w - pad}" y="66" text-anchor="end" font-size="10.5" fill="${theme.muted}" font-family='${MONO}'>NEXT LVL AT ${fmtInt(goal)}</text>`;
    for (let i = 0; i < segs; i++) {
      s += `<rect x="${pad + i * (segW + segGap)}" y="74" width="${segW}" height="13" rx="2.5" fill="${i < filled ? a[0] : theme.tile}" stroke="${theme.ink}" stroke-width="1.2"/>`;
    }
  }
  entries.forEach((entry, i) => {
    const x = pad + (i % cols) * (tileW + gap);
    const y = tilesY + Math.floor(i / cols) * (tileH + gap);
    const cx = x + tileW / 2;
    s += `<rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="8" fill="${theme.tile}" stroke="${theme.ink}" stroke-width="2"/>`;
    s += `<g transform="translate(${cx - 9},${y + 12}) scale(0.75)" fill="none" stroke="${a[i % a.length]}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${STAT_ICONS[entry.key] ?? ""}</g>`;
    s += `<text x="${cx}" y="${y + 48}" text-anchor="middle" font-size="20" font-weight="800" fill="${theme.ink}" font-family='${MONO}'>${esc(entry.value)}</text>`;
    s += `<text x="${cx}" y="${y + 64}" text-anchor="middle" font-size="9.5" letter-spacing="0.8" fill="${theme.muted}">${esc(entry.label.toUpperCase())}</text>`;
  });
  return s + "</svg>";
}

export function renderTopLangs(langs, theme, cfg) {
  const w = cfg.width ?? 440;
  const pad = 20;
  const rowH = 40;
  const h = 52 + langs.length * rowH + 10;
  let s = svgOpen(w + 6, h + 6);
  s = frame(s, w, h, theme, theme.accents[2]);
  s = cardTitle(s, cfg.title ?? "LOADOUT", theme);
  langs.forEach((l, i) => {
    const y = 52 + i * rowH;
    const color = LANG_COLORS[l.name] ?? "#8b949e";
    s += `<rect x="${pad}" y="${y + 1}" width="9" height="9" rx="2" fill="${color}" stroke="${theme.ink}" stroke-width="1.2"/>`;
    s += `<text x="${pad + 17}" y="${y + 10}" font-size="12.5" font-weight="700" fill="${theme.ink}">${esc(l.name)}</text>`;
    s += `<text x="${w - pad}" y="${y + 10}" text-anchor="end" font-size="11" fill="${theme.muted}" font-family='${MONO}'>${l.pct.toFixed(1)}%</text>`;
    const segs = 24;
    const segGap = 2;
    const barW = w - pad * 2;
    const segW = (barW - segGap * (segs - 1)) / segs;
    const filled = Math.max(1, Math.round((l.pct / 100) * segs));
    for (let k = 0; k < segs; k++) {
      s += `<rect x="${pad + k * (segW + segGap)}" y="${y + 17}" width="${segW}" height="9" rx="2" fill="${k < filled ? color : theme.tile}" stroke="${theme.ink}" stroke-width="1"/>`;
    }
  });
  return s + "</svg>";
}

export function renderStreak(streak, theme, cfg) {
  const w = cfg.width ?? 440;
  const h = 160;
  const a = theme.accents;
  let s = svgOpen(w + 6, h + 6);
  s = frame(s, w, h, theme, a[5]);
  s = cardTitle(s, cfg.title ?? "STREAK COMBO", theme);
  s += `<circle cx="48" cy="94" r="30" fill="${theme.tile}" stroke="${theme.ink}" stroke-width="2"/>`;
  s += `<g transform="translate(32.4,78.4) scale(1.3)" fill="none" stroke="${theme.name === "dark" ? a[5] : "#ff6b35"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></g>`;
  s += `<text x="96" y="96" font-size="40" font-weight="800" fill="${theme.ink}" font-family='${MONO}'>×${streak.current}</text>`;
  s += `<text x="98" y="120" font-size="10" letter-spacing="1.5" fill="${theme.muted}" font-family='${MONO}'>CURRENT COMBO</text>`;
  s += `<line x1="250" y1="52" x2="250" y2="140" stroke="${theme.ink}" stroke-width="2"/>`;
  s += `<text x="272" y="70" font-size="9.5" letter-spacing="1" fill="${theme.muted}">BEST COMBO</text>`;
  s += `<text x="272" y="92" font-size="19" font-weight="800" fill="${theme.ink}" font-family='${MONO}'>×${streak.longest}</text>`;
  s += `<text x="272" y="118" font-size="9.5" letter-spacing="1" fill="${theme.muted}">XP · LAST YEAR</text>`;
  s += `<text x="272" y="140" font-size="19" font-weight="800" fill="${theme.ink}" font-family='${MONO}'>${fmtInt(streak.lastYear)}</text>`;
  return s + "</svg>";
}

export function contributionsWidth(cfg = {}) {
  const weeks = cfg.weeks ?? 53;
  const cell = 10;
  const gap = 3;
  const pitch = cell + gap;
  const left = 32;
  const gridW = weeks * pitch - gap;
  return left + gridW + 16;
}

export function renderContributions(days, themeName, theme, cfg) {
  const weeks = cfg.weeks ?? 53;
  const cell = 10;
  const gap = 3;
  const pitch = cell + gap;
  const left = 32;
  const gridTop = 50;
  const w = contributionsWidth(cfg);
  const h = gridTop + 7 * pitch - gap + 30;
  const counts = new Map(days.map((d) => [d.date, d.contributionCount]));
  let scale;
  if (cfg.scale === "github") {
    scale = CONTRIB_SCALES[themeName];
  } else {
    const accent = cfg.accent ?? theme.accent;
    scale = [
      mixHex(theme.bg, theme.ink, 0.08),
      mixHex(theme.bg, accent, 0.3),
      mixHex(theme.bg, accent, 0.55),
      mixHex(theme.bg, accent, 0.8),
      accent
    ];
  }
  const level = (n) => (n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 9 ? 3 : 4);
  const today = new Date();
  const todayKey = today.toISOString().slice(0, 10);
  const thisSunday = new Date(today);
  thisSunday.setUTCDate(thisSunday.getUTCDate() - thisSunday.getUTCDay());
  let s = svgOpen(w + 6, h + 6);
  s = frame(s, w, h, theme, theme.accents[3]);
  s = cardTitle(s, cfg.title ?? "CONTRIBUTIONS", theme);
  s += `<text x="${w - 20}" y="34" text-anchor="end" font-size="10.5" fill="${theme.muted}" font-family='${MONO}'>last 12 months</text>`;
  for (const [label, row] of [["Mon", 1], ["Wed", 3], ["Fri", 5]]) {
    s += `<text x="26" y="${gridTop + row * pitch + 8}" font-size="9.5" text-anchor="end" fill="${theme.muted}">${label}</text>`;
  }
  let lastMonth = -1;
  for (let wk = 0; wk < weeks; wk++) {
    const colDate = new Date(thisSunday);
    colDate.setUTCDate(colDate.getUTCDate() - (weeks - 1 - wk) * 7);
    const m = colDate.getUTCMonth();
    if (wk > 0 && m !== lastMonth) {
      s += `<text x="${left + wk * pitch}" y="46" font-size="9.5" fill="${theme.muted}">${MONTHS[m]}</text>`;
    }
    lastMonth = m;
    for (let d = 0; d < 7; d++) {
      const dt = new Date(colDate);
      dt.setUTCDate(dt.getUTCDate() + d);
      const k = dt.toISOString().slice(0, 10);
      if (k > todayKey) continue;
      const n = counts.get(k) ?? 0;
      s += `<rect x="${left + wk * pitch}" y="${gridTop + d * pitch}" width="${cell}" height="${cell}" rx="2" fill="${scale[level(n)]}"/>`;
    }
  }
  s += `<text x="16" y="${h - 12}" font-size="9.5" fill="${theme.muted}">Low</text>`;
  for (let i = 0; i < 5; i++) {
    s += `<rect x="${44 + i * 12}" y="${h - 21}" width="10" height="10" rx="2" fill="${scale[i]}"/>`;
  }
  s += `<text x="110" y="${h - 12}" font-size="9.5" fill="${theme.muted}">High</text>`;
  return s + "</svg>";
}

export function renderSkills(cfg, theme) {
  const items = cfg.items ?? [];
  const perRow = cfg.perRow ?? 3;
  const charW = 7.05;
  const padX = 12;
  const pillH = 27;
  const rowGap = 14;
  const pad = 18;
  const pillGap = 14;
  const angles = [-2.4, 1.8, -1.2, 2.4, -1.8, 1.2, -2.1, 1.6, -1.4];
  const rows = [];
  for (let i = 0; i < items.length; i += perRow) rows.push(items.slice(i, i + perRow));
  const pillW = (it) => padX * 2 + (it.name.length + 1 + it.message.length) * charW;
  const widths = rows.map((row) => row.reduce((acc, it) => acc + pillW(it), 0) + (row.length - 1) * pillGap);
  const svgW = Math.max(...widths) + pad * 2 + 8;
  const svgH = pad * 2 + rows.length * pillH + (rows.length - 1) * rowGap + 8;
  let s = svgOpen(svgW, svgH, MONO);
  let index = 0;
  rows.forEach((row) => {
    let x = pad;
    const y = pad + rows.indexOf(row) * (pillH + rowGap);
    row.forEach((it) => {
      const pw = pillW(it);
      const angle = angles[index % angles.length];
      index++;
      const cx = x + pw / 2;
      const cy = y + pillH / 2;
      const sh = theme.name === "dark" ? "#000000" : theme.ink;
      s += `<g transform="rotate(${angle} ${cx} ${cy})">`;
      s += `<rect x="${x + 3}" y="${y + 3}" width="${pw}" height="${pillH}" rx="7" fill="${sh}"/>`;
      s += `<rect x="${x}" y="${y}" width="${pw}" height="${pillH}" rx="7" fill="${it.color}" stroke="${theme.ink}" stroke-width="2"/>`;
      s += `<text x="${x + padX}" y="${y + pillH / 2 + 4}" font-size="11.5" fill="${onColor(it.color)}"><tspan font-weight="700">${esc(it.name)}</tspan><tspan font-weight="400" opacity="0.92"> ${esc(it.message)}</tspan></text>`;
      s += `</g>`;
      x += pw + pillGap;
    });
  });
  return s + "</svg>";
}

export function renderStack(icons, themeName, theme, cfg) {
  const perRow = cfg.perRow ?? 8;
  const tile = 44;
  const gapX = 18;
  const pad = 18;
  const rowH = 62;
  const rows = Math.ceil(icons.length / perRow);
  const w = pad * 2 + perRow * (tile + gapX) - gapX;
  const h = pad * 2 + rows * rowH - (rowH - tile);
  let s = svgOpen(w + 6, h + 6);
  icons.forEach((ic, i) => {
    const x = pad + (i % perRow) * (tile + gapX);
    const y = pad + Math.floor(i / perRow) * rowH;
    const sh = theme.name === "dark" ? "#000000" : theme.ink;
    s += `<rect x="${x + 3}" y="${y + 3}" width="${tile}" height="${tile}" rx="9" fill="${sh}"/>`;
    s += `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="9" fill="${theme.tile}" stroke="${theme.ink}" stroke-width="2"/>`;
    let color = ic.color ?? theme.ink;
    if (themeName === "dark" && luminance(color) < 0.3) color = "#e6edf3";
    s += `<g transform="translate(${x + 9},${y + 9}) scale(${26 / 24})"><path d="${ic.path}" fill="${color}"/></g>`;
  });
  return s + "</svg>";
}

export function statValue(key, data, streak) {
  switch (key) {
    case "contributions": return data.contributions ? fmtInt(data.contributions.total) : null;
    case "commits": return streak ? fmtInt(streak.lastYear) : null;
    case "repos": return String(data.repos.length);
    case "stars": return fmtInt(data.repos.reduce((s, r) => s + r.stargazers_count, 0));
    case "forks": return fmtInt(data.repos.reduce((s, r) => s + r.forks_count, 0));
    case "followers": return fmtInt(data.user.followers);
    case "gists": return String(data.user.public_gists);
    case "since": return data.user.created_at.slice(0, 4);
    default: return null;
  }
}

export function statEntries(cfg, data, streak) {
  const entries = [];
  for (const key of cfg.items ?? ["contributions", "repos", "stars", "forks", "followers", "gists"]) {
    const value = statValue(key, data, streak);
    if (value != null) entries.push({ key, label: STAT_LABELS[key] ?? key, value });
  }
  return entries;
}

export const HAND_ICONS = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c-2.2 2.6-3.4 5.6-3.4 9s1.2 6.4 3.4 9c2.2-2.6 3.4-5.6 3.4-9s-1.2-6.4-3.4-9z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7.5l9 6 9-6"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/>'
};

function charWidthFactor(ch) {
  if (ch === " ") return 0.3;
  if (ch === "…") return 1.0;
  if ("iljtfrI.,:;'|!()[]{}".includes(ch)) return 0.34;
  if ("mwMW@".includes(ch)) return 0.86;
  if (ch >= "A" && ch <= "Z") return 0.65;
  if (ch >= "0" && ch <= "9") return 0.57;
  return 0.54;
}

function measureText(str, fontSize) {
  let width = 0;
  for (const ch of str) width += charWidthFactor(ch);
  return width * fontSize;
}

function wrapTextToWidth(str, maxWidth, fontSize) {
  const words = String(str).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (measureText(next, fontSize) <= maxWidth) {
      line = next;
    } else {
      if (line) lines.push(line);
      if (measureText(word, fontSize) > maxWidth) {
        let chunk = "";
        for (const ch of word) {
          if (chunk && measureText(chunk + ch, fontSize) > maxWidth) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        line = chunk;
      } else {
        line = word;
      }
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function renderProjects(rows, theme, cfg) {
  const w = cfg.width ?? 640;
  const pad = 20;
  const descFontSize = 11.5;
  const descLineH = 15;
  const baseRowH = 52;
  const descMaxWidth = w - pad * 2;
  const descLines = rows.map((row) => (row.desc ? wrapTextToWidth(row.desc, descMaxWidth, descFontSize) : []));
  const rowHeights = descLines.map((lines) => (lines.length ? baseRowH + (lines.length - 1) * descLineH : 34));
  const h = 52 + rowHeights.reduce((a, b) => a + b, 0) + 8;
  let s = svgOpen(w + 6, h + 6);
  s = frame(s, w, h, theme, theme.accents[4]);
  s = cardTitle(s, cfg.title ?? "SELECTED WORK", theme);
  let y = 52;
  rows.forEach((row, i) => {
    const lines = descLines[i];
    s += `<text x="${pad}" y="${y + 19}" font-size="13.5" font-weight="700" fill="${theme.ink}">${esc(row.name)}</text>`;
    const count = String(row.stars);
    const cw = count.length * 7.6;
    s += `<g transform="translate(${w - pad - cw - 22},${y + 6}) scale(0.55)" fill="#ffb020" stroke="${theme.ink}" stroke-width="2.5" stroke-linejoin="round"><path d="${STARS_D}"/></g>`;
    s += `<text x="${w - pad}" y="${y + 19}" text-anchor="end" font-size="12.5" font-weight="700" fill="${theme.ink}" font-family='${MONO}'>${esc(count)}</text>`;
    lines.forEach((ln, li) => {
      s += `<text x="${pad}" y="${y + 40 + li * descLineH}" font-size="${descFontSize}" fill="${theme.muted}">${esc(ln)}</text>`;
    });
    if (i < rows.length - 1) {
      const divY = lines.length ? y + 40 + (lines.length - 1) * descLineH + 6 : y + 28;
      s += `<line x1="${pad}" y1="${divY}" x2="${w - pad}" y2="${divY}" stroke="${theme.rule}" stroke-width="1.5"/>`;
    }
    y += rowHeights[i];
  });
  return s + "</svg>";
}

export function renderBadge(link, icon) {
  const charW = 7.6;
  const padX = 12;
  const iconSize = 16;
  const gap = 8;
  const h = 36;
  const label = String(link.label ?? link.item);
  const w = padX * 2 + iconSize + gap + Math.ceil(label.length * charW) + 4;
  let s = svgOpen(w + 6, h + 6);
  s += `<rect x="5" y="5" width="${w}" height="${h}" rx="9" fill="#111827"/>`;
  s += `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="9" fill="${link.color}" stroke="#111827" stroke-width="2"/>`;
  const fg = onColor(link.color);
  const ix = 13;
  const iy = (h - iconSize) / 2;
  if (icon.type === "fill") {
    s += `<g transform="translate(${ix},${iy}) scale(${iconSize / 24})"><path d="${icon.d}" fill="${fg}"/></g>`;
  } else {
    s += `<g transform="translate(${ix},${iy}) scale(${iconSize / 24})" fill="none" stroke="${fg}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon.d}</g>`;
  }
  s += `<text x="${ix + iconSize + gap}" y="${h / 2 + 4}" font-size="12.5" font-weight="700" fill="${fg}">${esc(label)}</text>`;
  return s + "</svg>";
}

export function renderAchievements(items, theme, cfg) {
  const title = cfg.title ?? "ACHIEVEMENTS";
  if (!items.length) {
    const w = cfg.width ?? 440;
    const h = 96;
    let s = svgOpen(w + 6, h + 6);
    s = frame(s, w, h, theme, theme.accents[1]);
    s = cardTitle(s, title, theme);
    s += `<text x="20" y="68" font-size="12" fill="${theme.muted}">Nothing here yet — keep shipping.</text>`;
    return s + "</svg>";
  }
  const perRow = cfg.perRow ?? 5;
  const pad = 20;
  const gap = 10;
  const naturalW = pad * 2 + perRow * 112 + (perRow - 1) * gap;
  const w = cfg.width ?? naturalW;
  const tileW = (w - pad * 2 - gap * (perRow - 1)) / perRow;
  const tileH = 118;
  const rows = Math.ceil(items.length / perRow);
  const h = 52 + rows * (tileH + gap) - gap + 8;
  let s = svgOpen(w + 6, h + 6);
  s = frame(s, w, h, theme, theme.accents[1]);
  s = cardTitle(s, title, theme);
  items.forEach((ach, i) => {
    const x = pad + (i % perRow) * (tileW + gap);
    const y = 52 + Math.floor(i / perRow) * (tileH + gap);
    const cx = x + tileW / 2;
    const cy = y + tileH / 2;
    s += `<rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="8" fill="${theme.tile}" stroke="${theme.ink}" stroke-width="2"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="27" fill="${theme.bg}" stroke="${theme.ink}" stroke-width="1.5"/>`;
    if (ach.image) {
      s += `<image href="${ach.image}" x="${cx - 22}" y="${cy - 22}" width="44" height="44"/>`;
    }
    const nameLines = wrapText(ach.name, 20, 2);
    const ny = nameLines.length > 1 ? tileH - 20 : tileH - 12;
    nameLines.forEach((ln, li) => {
      s += `<text x="${cx}" y="${y + ny + li * 11}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${theme.ink}">${esc(ln)}</text>`;
    });
    if (ach.count > 1) {
      const chip = `×${ach.count}`;
      const cw = chip.length * 6.6 + 12;
      s += `<rect x="${x + tileW - cw - 5}" y="${y + 5}" width="${cw}" height="17" rx="8.5" fill="${theme.accents[1]}" stroke="${theme.ink}" stroke-width="1.5"/>`;
      s += `<text x="${x + tileW - cw / 2 - 5}" y="${y + 17.5}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${onColor(theme.accents[1])}" font-family='${MONO}'>${chip}</text>`;
    }
  });
  return s + "</svg>";
}
