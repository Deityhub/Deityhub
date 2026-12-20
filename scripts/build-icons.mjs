import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(ROOT, "profile.config.json"), "utf8"));
const CDN = "https://cdn.jsdelivr.net/npm/simple-icons/icons/";
const slugs = [...new Set([...(config.cards?.stack?.icons ?? []), ...(config.cards?.links ?? []).map((l) => l.icon)])];
const lines = [];
for (const slug of slugs) {
  const file = join(ROOT, "assets", "icons", `${slug}.svg`);
  let text = existsSync(file) ? readFileSync(file, "utf8") : null;
  if (!text) {
    try {
      const res = await fetch(CDN + slug + ".svg");
      if (!res.ok) continue;
      text = await res.text();
      writeFileSync(file, text);
    } catch {
      continue;
    }
  }
  const m = text.match(/<path[^>]*\sd="([^"]+)"/);
  if (!m) {
    console.warn(`icon skipped: ${slug}`);
    continue;
  }
  lines.push(`  ${JSON.stringify(slug)}: ${JSON.stringify(m[1])}`);
}
writeFileSync(join(ROOT, "src", "icons.js"), `export const ICONS = {\n${lines.join(",\n")}\n};\n`);
console.log(`src/icons.js written (${lines.length} icons)`);