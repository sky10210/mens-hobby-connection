import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const catalog = JSON.parse(readFileSync(join(root, "data", "affiliate-links.json"), "utf8"));
const products = catalog.products || {};

const BANDS = {
  "under-50": { rank: 1, label: "Under $50" },
  "50-150": { rank: 2, label: "$50–$150" },
  "150-500": { rank: 3, label: "$150–$500" },
  "500-plus": { rank: 4, label: "$500+" },
};

const MANUAL = {
  "A glove, tees, and a durable ball": "under-50",
  "A mat, if the floor is hard": "50-150",
  "Hooks, sinkers, bobbers, pliers": "under-50",
  "Tongs, gloves, and a grate tool that does not shed": "under-50",
  "Primer, cutters, and a handle you can improvise": "under-50",
  "The same glasses as the shop": "under-50",
};

function walk(dir, found = []) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules" || name === "_site" || name === "scripts") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, found);
    else if (name.endsWith(".html")) found.push(path);
  }
  return found;
}

const errors = [];
for (const id of Object.keys(products)) {
  if (!BANDS[products[id].budget]) errors.push(`${id} needs a budget band`);
}

let files = 0;
for (const file of walk(root)) {
  const html = readFileSync(file, "utf8");
  const next = html.replace(/<ol class="gear">([\s\S]*?)<\/ol>/g, (full, inner) => {
    const updated = inner.replace(/<li(\s[^>]*)?>([\s\S]*?)<\/li>/g, (li, attrs = "", body) => {
      const ids = [...body.matchAll(/data-product="([^"]+)"/g)].map((m) => m[1]);
      const heading = (body.match(/<h3>([^<]+)<\/h3>/) || [])[1] || "";
      let band = null;
      if (ids.length) {
        for (const id of ids) {
          const product = products[id];
          if (!product) {
            errors.push(`${relative(root, file)}: unknown product ${id}`);
            continue;
          }
          const nextBand = product.budget;
          if (!band || BANDS[nextBand].rank > BANDS[band].rank) band = nextBand;
        }
      } else if (MANUAL[heading]) {
        band = MANUAL[heading];
      } else {
        errors.push(`${relative(root, file)}: gear item “${heading}” has no budget`);
        return li;
      }
      let newAttrs = attrs || "";
      if (/data-band=/.test(newAttrs)) {
        newAttrs = newAttrs.replace(/data-band="[^"]*"/, `data-band="${band}"`);
      } else {
        newAttrs += ` data-band="${band}"`;
      }
      const label = `<p class="band-label">Estimated band: ${BANDS[band].label}</p>`;
      const newBody = /class="band-label"/.test(body)
        ? body.replace(/<p class="band-label">[\s\S]*?<\/p>/, label)
        : body.replace("</h3>", `</h3>\n            ${label}`);
      return `<li${newAttrs}>${newBody}</li>`;
    });
    return `<ol class="gear">${updated}</ol>`;
  });
  if (next !== html) {
    writeFileSync(file, next);
    files += 1;
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Budget bands applied in ${files} file(s).`);
