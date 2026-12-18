import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const catalogPath = join(root, "data", "affiliate-links.json");
const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
const products = catalog.products || {};

function walk(dir, found = []) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules" || name === "_site" || name === "scripts") continue;
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, found);
    else if (name.endsWith(".html")) found.push(path);
  }
  return found;
}

const used = new Set();
let changes = 0;
const errors = [];

for (const file of walk(root)) {
  let html = readFileSync(file, "utf8");
  const next = html.replace(
    /<a\b([^>]*?\s)data-product="([^"]+)"([^>]*)>/g,
    (full, before, id, after) => {
      const product = products[id];
      if (!product || !product.url) {
        errors.push(`${relative(root, file)}: unknown product "${id}"`);
        return full;
      }
      used.add(id);
      const attrs = `${before}data-product="${id}"${after}`;
      if (!/\srel="[^"]*\bsponsored\b/.test(attrs)) {
        errors.push(`${relative(root, file)}: ${id} is missing rel=sponsored`);
      }
      const hrefMatch = attrs.match(/\shref="([^"]*)"/);
      if (!hrefMatch) {
        errors.push(`${relative(root, file)}: ${id} has no href`);
        return full;
      }
      if (hrefMatch[1] === product.url) return full;
      changes += 1;
      return `<a${attrs.replace(/\shref="[^"]*"/, ` href="${product.url}"`)}>`;
    }
  );
  if (next !== html) writeFileSync(file, next);
}

for (const id of Object.keys(products)) {
  if (id.startsWith("_")) continue;
  if (!used.has(id)) errors.push(`product "${id}" is not used in any HTML file`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Affiliate hrefs checked. Updated ${changes} link(s). ${used.size} products in use.`);
