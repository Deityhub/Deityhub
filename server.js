import http from "node:http";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(join(ROOT, "profile.config.json"), "utf8"));

// Minimal in-memory Cache API polyfill for Node.js (replaces Cloudflare Workers caches.default)
const cacheStore = new Map();

function getMaxAgeMs(headers) {
  const cc = headers.get("cache-control") ?? "";
  const match = cc.match(/max-age=(\d+)/i);
  return match ? Number(match[1]) * 1000 : 0;
}

if (!globalThis.caches) {
  globalThis.caches = {
    default: {
      async match(request) {
        const key = typeof request === "string" ? request : request.url;
        const entry = cacheStore.get(key);
        if (!entry) return undefined;
        if (entry.expiresAt && Date.now() > entry.expiresAt) {
          cacheStore.delete(key);
          return undefined;
        }
        return new Response(entry.body, {
          status: entry.status,
          statusText: entry.statusText,
          headers: new Headers(entry.headers)
        });
      },
      async put(request, response) {
        const key = typeof request === "string" ? request : request.url;
        const maxAgeMs = getMaxAgeMs(response.headers);
        const body = await response.arrayBuffer();
        cacheStore.set(key, {
          body,
          status: response.status,
          statusText: response.statusText,
          headers: [...response.headers.entries()],
          expiresAt: maxAgeMs > 0 ? Date.now() + maxAgeMs : 0
        });
      },
      async delete(request) {
        const key = typeof request === "string" ? request : request.url;
        return cacheStore.delete(key);
      }
    }
  };
}

const { default: worker } = await import("./src/index.js");

function buildPreviewHtml() {
  const links = config.cards?.links ?? [];
  const esc = (s) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const readme = (theme) => {
    const img = (name) => `<img src="/${name}.svg?theme=${theme}" alt="${name}">`;
    const badges = links
      .map(
        (l) =>
          `<a href="${esc(l.url)}"><img class="badge" src="/badge/${esc(l.item)}.svg" alt="${esc(l.label ?? l.item)}"></a>`
      )
      .join("");
    return `
      ${img("hero")}
      <img src="/skills.svg" alt="skills">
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
  };

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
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
  <div class="label">${esc(config.username)} — light theme</div>
  <div class="gh light">${readme("light")}</div>
  <div class="label">Dark theme</div>
  <div class="gh dark">${readme("dark")}</div>
</body>
</html>`;
}

const PREVIEW_HTML = buildPreviewHtml();

const env = {
  GITHUB_TOKEN: process.env.GITHUB_TOKEN || undefined,
  WARM_TOKEN: process.env.WARM_TOKEN || undefined,
  WORKER_URL: process.env.WORKER_URL || "http://localhost:3000"
};

const PORT = Number(process.env.PORT || 3000);
const HOST = "0.0.0.0";

const server = http.createServer(async (req, res) => {
  try {
    const protocol = req.headers["x-forwarded-proto"] || "http";
    const host = req.headers.host || `localhost:${PORT}`;
    const fullUrl = new URL(req.url || "/", `${protocol}://${host}`);
    const accept = req.headers.accept || "";

    // Serve the repo's README preview page for browser visits to /
    if (fullUrl.pathname === "/" && accept.includes("text/html")) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(PREVIEW_HTML);
      return;
    }

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (v === undefined) continue;
      if (Array.isArray(v)) {
        for (const item of v) headers.append(k, item);
      } else {
        headers.set(k, v);
      }
    }

    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    const webReq = new Request(fullUrl.toString(), {
      method: req.method,
      headers,
      ...(hasBody ? { body: req, duplex: "half" } : {})
    });

    const webRes = await worker.fetch(webReq, env);

    const outHeaders = {};
    webRes.headers.forEach((value, key) => {
      outHeaders[key] = value;
    });
    res.writeHead(webRes.status, webRes.statusText, outHeaders);

    if (req.method === "HEAD") {
      res.end();
      return;
    }

    const body = Buffer.from(await webRes.arrayBuffer());
    res.end(body);
  } catch (err) {
    console.error("[server] request error:", err);
    res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: String(err?.message ?? err) }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`deityhub-profile listening on http://${HOST}:${PORT}`);
});
