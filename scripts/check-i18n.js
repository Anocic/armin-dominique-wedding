// npm run check
// Lists, per language: keys missing compared to nl.json (they fall back to English),
// empty strings, and remaining [TODO] markers.
import { readFileSync } from "node:fs";

const read = (f) => JSON.parse(readFileSync(new URL(`../i18n/${f}`, import.meta.url), "utf8"));
const isObject = (v) => v && typeof v === "object" && !Array.isArray(v);

function flatten(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith("_")) continue; // _note etc.
    const key = prefix ? `${prefix}.${k}` : k;
    if (isObject(v)) flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}

const nl = flatten(read("nl.json"));
const { bs: bsOverrides = {}, ...hr } = read("hr-bs.json");
const files = { nl, en: flatten(read("en.json")), hr: flatten(hr), "bs (overrides)": flatten(bsOverrides) };

// Plural forms differ per language (Croatian has "few"), so don't require them to match.
const languageSpecific = /\.countdown\.(zero|one|two|few|many|other)$/;

let problems = 0;
for (const [lang, data] of Object.entries(files)) {
  const issues = [];
  if (lang !== "nl" && !lang.startsWith("bs")) {
    for (const key of Object.keys(nl)) {
      if (!(key in data) && !languageSpecific.test(key)) issues.push(`missing   ${key}`);
    }
  }
  for (const [key, value] of Object.entries(data)) {
    if (value === "") issues.push(`empty     ${key}`);
    if (typeof value === "string" && /\[TODO/.test(value)) issues.push(`TODO      ${key}: ${value.match(/\[TODO[^\]]*\]/)[0]}`);
  }
  console.log(`\n${lang}: ${issues.length ? issues.length + " item(s)" : "OK"}`);
  issues.forEach((i) => console.log("  " + i));
  problems += issues.length;
}
console.log(problems ? `\n${problems} item(s) to look at.` : "\nAll translations complete.");
