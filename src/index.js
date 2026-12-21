import config from "../profile.config.json" with { type: "json" };
import { fetchCore, fetchLangTotals, fetchContribRange, fetchAchievementList, inlineImage, computeStreak } from "./data.mjs";
import { BRAND_COLORS } from "./brand-colors.mjs";
import { ICONS } from "./icons.js";
import {
  THEMES,
  statEntries,
  renderHero,
  renderStats,
  renderTopLangs,
  renderStreak,
  renderContributions,
  renderSkills,
  renderStack,
  renderProjects,
  renderBadge,
  renderAchievements,
  contributionsWidth,
  HAND_ICONS
} from "./render.mjs";

if (config.accent) {
  THEMES.light.accent = config.accent;
  THEMES.dark.accent = config.accent;
}

const TTL = Number(config.cache?.ttlSeconds ?? 300);
const RECENT_DAYS = 560;
const TOKEN_HINT = "Set GITHUB_TOKEN: npx wrangler secret put GITHUB_TOKEN (local dev: .dev.vars)";

const SEGMENTS = ["core", "langs", "recent", "total", "ach", "avatar"];
const SEG = {
  core: { key: "https://cache.deityhub.internal/core-v4", ttl: TTL },
  langs: { key: "https://cache.deityhub.internal/langs-v1", ttl: 86400 },
  recent: { key: "https://cache.deityhub.internal/contrib-recent-v4", ttl: TTL },
  total: { key: "https://cache.deityhub.internal/contrib-total-v1", ttl: 604800 },
  ach: { key: "https://cache.deityhub.internal/ach-list-v5", ttl: TTL },
  avatar: { key: "https://cache.deityhub.internal/avatar-v4", ttl: 604800 }
};

const ENDPOINTS = [
  "/hero.svg?theme=light|dark",
  "/stats.svg?theme=light|dark&cols=1",
  "/top-langs.svg?theme=light|dark",
  "/streak.svg?theme=light|dark",
  "/contributions.svg?theme=light|dark",
  "/projects.svg?theme=light|dark",
  "/achievements.svg?theme=light|dark",
  "/skills.svg",
  "/stack.svg?theme=light|dark",
  "/badge/{item}.svg",
  "/api/profile",
  "/warm?seg={core|langs|recent|total|ach|avatar} (WARM_TOKEN required)"
];

function json(body, status = 200) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=60",
      "access-control-allow-origin": "*"
    }
  });
}

function svg(body, maxAge = 60) {
  return new Response(body, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": `public, max-age=${maxAge}`,
      "access-control-allow-origin": "*"
    }
  });
}

async function seg(env, name, producer) {
  const { key, ttl } = SEG[name];
  const req = new Request(key);
  const cached = await caches.default.match(req);
  if (cached) return cached.json();
  const value = await producer();
  const res = Response.json(value);
  res.headers.set("cache-control", `max-age=${ttl}`);
  await caches.default.put(req, res.clone());
  return value;
}

async function achImage(env, src) {
  if (!src) return null;
  const req = new Request(`https://cache.deityhub.internal/ach-img/${encodeURIComponent(src)}`);
  const cached = await caches.default.match(req);
  if (cached) return cached.text();
  const dataUri = await inlineImage(src);
  if (dataUri) {
    const res = new Response(dataUri);
    res.headers.set("cache-control", "max-age=604800");
    await caches.default.put(req, res.clone());
  }
  return dataUri;
}

function recentFromISO() {
  return new Date(Date.now() - RECENT_DAYS * 86400000).toISOString();
}

async function getCore(env) {
  return seg(env, "core", () => fetchCore(config.username, env.GITHUB_TOKEN ?? null));
}

async function getLangs(env) {
  const core = await getCore(env);
  return seg(env, "langs", () => fetchLangTotals(core.repos, env.GITHUB_TOKEN ?? null));
}

async function getRecent(env) {
  const token = env.GITHUB_TOKEN ?? null;
  if (!token) return null;
  return seg(env, "recent", () => fetchContribRange(token, recentFromISO(), new Date().toISOString()));
}

async function getOlderTotal(env, createdISO) {
  const token = env.GITHUB_TOKEN ?? null;
  if (!token) return 0;
  const recentFrom = new Date(recentFromISO());
  if (recentFrom.getTime() <= new Date(createdISO).getTime()) return 0;
  return seg(env, "total", async () => (await fetchContribRange(token, createdISO, recentFrom.toISOString())).total);
}

async function getAchievements(env) {
  const list = await seg(env, "ach", () => fetchAchievementList(config.username));
  return Promise.all(list.map(async (a) => ({ name: a.name, count: a.count, image: await achImage(env, a.src) })));
}

async function getAvatar(env) {
  const core = await getCore(env);
  const u = core.user.avatar_url;
  return seg(env, "avatar", () => inlineImage(`${u}${u.includes("?") ? "&" : "?"}s=160`));
}

function topLanguages(langTotals, cfg) {
  const hide = new Set(cfg.hide ?? []);
  const total = Object.values(langTotals).reduce((a, b) => a + b, 0);
  if (!total) return [];
  return Object.entries(langTotals)
    .filter(([name]) => !hide.has(name))
    .sort((a, b) => b[1] - a[1])
    .slice(0, cfg.count ?? 6)
    .map(([name, bytes]) => ({ name, pct: (bytes / total) * 100 }));
}

function buildStackIcons() {
  const cfg = config.cards?.stack ?? {};
  const out = [];
  for (const slug of cfg.icons ?? []) {
    const d = ICONS[slug];
    if (!d) continue;
    out.push({ slug, path: d, color: cfg.colors?.[slug] ?? BRAND_COLORS[slug] ?? null });
  }
  return out;
}

function truncate(s, n) {
  if (!s || s.length <= n) return s ?? "";
  const cut = s.slice(0, n);
  const last = cut.lastIndexOf(" ");
  return (last > n * 0.6 ? cut.slice(0, last) : cut) + "…";
}

function buildProjectRows(items, repos, maxDesc) {
  const rows = [];
  for (const name of items) {
    const repo = repos.find((r) => r.name === name);
    rows.push({ name, stars: repo?.stargazers_count ?? 0, desc: truncate(repo?.description ?? "", maxDesc) });
  }
  return rows;
}

function badgeIcon(link) {
  if (ICONS[link.icon]) return { type: "fill", d: ICONS[link.icon] };
  if (HAND_ICONS[link.icon]) return { type: "stroke", d: HAND_ICONS[link.icon] };
  return { type: "stroke", d: HAND_ICONS.globe };
}

async function warmSegment(env, name) {
  switch (name) {
    case "core": await getCore(env); break;
    case "langs": await getLangs(env); break;
    case "recent": await getRecent(env); break;
    case "total": { const core = await getCore(env); await getOlderTotal(env, core.user.created_at); break; }
    case "ach": await getAchievements(env); break;
    case "avatar": await getAvatar(env); break;
  }
}

async function warmAll(env) {
  const core = await getCore(env);
  await getRecent(env);
  await getOlderTotal(env, core.user.created_at);
  await getAchievements(env);
  await getAvatar(env);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
    const theme = url.searchParams.get("theme") === "dark" ? "dark" : "light";
    const t = THEMES[theme];
    const cards = config.cards ?? {};
    try {
      if (path === "/") {
        return json({ name: "deityhub stats api", username: config.username, endpoints: ENDPOINTS });
      }
      if (path === "/warm") {
        const token = url.searchParams.get("token") ?? request.headers.get("x-warm-token");
        if (!env.WARM_TOKEN || token !== env.WARM_TOKEN) return json({ error: "unauthorized" }, 401);
        const segName = url.searchParams.get("seg");
        if (segName) {
          if (!SEGMENTS.includes(segName)) return json({ error: "unknown segment", segments: SEGMENTS }, 404);
          await warmSegment(env, segName);
          return json({ warmed: segName });
        }
        await warmAll(env);
        return json({ warmed: "all", segments: SEGMENTS });
      }
      if (path === "/api/profile") {
        const core = await getCore(env);
        const langTotals = await getLangs(env);
        const recent = await getRecent(env);
        const olderTotal = await getOlderTotal(env, core.user.created_at);
        const contributions = recent ? { total: recent.total + olderTotal, days: recent.days } : null;
        const streak = contributions ? computeStreak(contributions.days) : null;
        const achievements = await getAchievements(env);
        await getAvatar(env);
        return json({
          username: config.username,
          name: core.user.name,
          bio: core.user.bio,
          blog: core.user.blog,
          avatar_url: core.user.avatar_url,
          followers: core.user.followers,
          following: core.user.following,
          public_repos: core.user.public_repos,
          public_gists: core.user.public_gists,
          created_at: core.user.created_at,
          stars_earned: core.repos.reduce((s, r) => s + r.stargazers_count, 0),
          forks_total: core.repos.reduce((s, r) => s + r.forks_count, 0),
          languages: topLanguages(langTotals, cards.topLanguages ?? {}),
          contributions: contributions && streak
            ? {
                total: contributions.total,
                current_streak: streak.current,
                longest_streak: streak.longest,
                last_year: streak.lastYear
              }
            : null,
          achievements: achievements.map((a) => ({ name: a.name, count: a.count })),
          generated_at: new Date().toISOString()
        });
      }
      if (path.startsWith("/badge/")) {
        const item = path.slice("/badge/".length).replace(/\.svg$/, "");
        const link = (cards.links ?? []).find((l) => l.item === item);
        if (!link) return json({ error: "unknown badge", items: (cards.links ?? []).map((l) => l.item) }, 404);
        return svg(renderBadge(link, badgeIcon(link)), 3600);
      }
      if (path === "/skills.svg") {
        const cfg = cards.skills ?? {};
        if (cfg.enabled === false) return json({ error: "skills card disabled" }, 404);
        return svg(renderSkills(cfg, t), 3600);
      }
      if (path === "/stack.svg") {
        const cfg = cards.stack ?? {};
        if (cfg.enabled === false) return json({ error: "stack card disabled" }, 404);
        const icons = buildStackIcons();
        if (!icons.length) return json({ error: "no icons available - run npm run build:icons" }, 500);
        return svg(renderStack(icons, theme, t, cfg), 3600);
      }
      const match = path.match(/^\/([a-z-]+)\.svg$/);
      if (match) {
        const name = match[1];
        if (name === "hero") {
          const cfg = cards.hero ?? {};
          if (cfg.enabled === false) return json({ error: "hero card disabled" }, 404);
          const core = await getCore(env);
          const avatar = await getAvatar(env);
          return svg(renderHero(core.user, avatar, t, cfg), 3600);
        }
        if (name === "projects") {
          const cfg = cards.projects ?? {};
          if (cfg.enabled === false) return json({ error: "projects card disabled" }, 404);
          const core = await getCore(env);
          const rows = buildProjectRows(cfg.items ?? [], core.repos, cfg.maxDesc ?? 92);
          if (!rows.length) return json({ error: "no projects configured" }, 404);
          return svg(renderProjects(rows, t, cfg));
        }
        if (name === "achievements") {
          const cfg = cards.achievements ?? {};
          if (cfg.enabled === false) return json({ error: "achievements card disabled" }, 404);
          const achievements = await getAchievements(env);
          const achCfg = { ...cfg, width: cfg.width ?? contributionsWidth(cards.contributions ?? {}) };
          return svg(renderAchievements(achievements, t, achCfg));
        }
        if (name === "stats") {
          const cfg = url.searchParams.get("cols") === "1" ? { ...(cards.stats ?? {}), columns: 1 } : (cards.stats ?? {});
          if (cfg.enabled === false) return json({ error: "stats card disabled" }, 404);
          const core = await getCore(env);
          const recent = await getRecent(env);
          const olderTotal = await getOlderTotal(env, core.user.created_at);
          const contributions = recent ? { total: recent.total + olderTotal, days: recent.days } : null;
          const streak = contributions ? computeStreak(contributions.days) : null;
          const data = { user: core.user, repos: core.repos, contributions };
          const entries = statEntries(cfg, data, streak);
          if (!entries.length) return json({ error: "no stats available" }, 503);
          return svg(renderStats(entries, core.user, streak, t, cfg));
        }
        if (name === "top-langs") {
          const cfg = cards.topLanguages ?? {};
          if (cfg.enabled === false) return json({ error: "top languages card disabled" }, 404);
          const langTotals = await getLangs(env);
          const langs = topLanguages(langTotals, cfg);
          if (!langs.length) return json({ error: "no language data" }, 503);
          return svg(renderTopLangs(langs, t, cfg));
        }
        if (name === "streak") {
          const cfg = cards.streak ?? {};
          if (cfg.enabled === false) return json({ error: "streak card disabled" }, 404);
          const recent = await getRecent(env);
          const streak = recent ? computeStreak(recent.days) : null;
          if (!streak) return json({ error: "streak requires contribution data", hint: TOKEN_HINT }, 503);
          return svg(renderStreak(streak, t, cfg));
        }
        if (name === "contributions") {
          const cfg = cards.contributions ?? {};
          if (cfg.enabled === false) return json({ error: "contributions card disabled" }, 404);
          const recent = await getRecent(env);
          if (!recent?.days.length) return json({ error: "contribution graph requires contribution data", hint: TOKEN_HINT }, 503);
          return svg(renderContributions(recent.days, theme, t, cfg));
        }
      }
      return json({ error: "not found", endpoints: ENDPOINTS }, 404);
    } catch (err) {
      return json({ error: String(err?.message ?? err), hint: "check GITHUB_TOKEN is set and valid" }, 500);
    }
  },

  async scheduled(controller, env) {
    try {
      await warmAll(env);
    } catch {}
  }
};