// Builds the list of site languages from /i18n/*.json.
// - hr and bs share i18n/hr-bs.json; its "bs" block overrides only the parts that differ.
// - Any key missing in a language falls back to English (run `npm run check` to find gaps).
import { readFileSync } from "node:fs";

const read = (file) =>
  JSON.parse(readFileSync(new URL(`../../i18n/${file}`, import.meta.url), "utf8"));

const isObject = (v) => v && typeof v === "object" && !Array.isArray(v);

function deepMerge(base, override) {
  const out = { ...base };
  for (const [key, value] of Object.entries(override ?? {})) {
    out[key] = isObject(value) && isObject(base?.[key]) ? deepMerge(base[key], value) : value;
  }
  return out;
}

export default function loadLanguages() {
  const en = read("en.json");
  const nl = read("nl.json");
  const { bs: bsOverrides, ...hr } = read("hr-bs.json");
  const bs = deepMerge(hr, bsOverrides);

  // Order = order in the language switcher.
  return [
    { code: "nl", t: deepMerge(en, nl) },
    { code: "hr", t: deepMerge(en, hr) },
    { code: "bs", t: deepMerge(en, bs) },
    { code: "en", t: en },
  ];
}

