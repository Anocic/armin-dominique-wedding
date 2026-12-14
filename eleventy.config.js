import { readFileSync } from "node:fs";
import { HtmlBasePlugin } from "@11ty/eleventy";
import Image from "@11ty/eleventy-img";
import markdownIt from "markdown-it";

const site = JSON.parse(readFileSync(new URL("./src/_data/site.json", import.meta.url), "utf8"));
const md = markdownIt({ html: false, linkify: true, typographer: true });

// Turns "[TODO: something]" in any translated string into a visible yellow marker.
const markTodos = (html) =>
  html.replace(/\[TODO:?\s*([^\]]*)\]/g, (_, text) => `<mark class="todo">TODO${text ? `: ${text}` : ""}</mark>`);

async function optimizeImage(src) {
  return Image(src, {
    widths: [400, 640, 960],
    formats: ["avif", "webp", "jpeg"],
    outputDir: "_site/img/",
    urlPath: "/img/",
    sharpJpegOptions: { quality: 78, mozjpeg: true },
    sharpWebpOptions: { quality: 75 },
    sharpAvifOptions: { quality: 55 },
  });
}

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({ "src/fonts": "fonts", "src/css": "css", "src/js": "js", "src/favicon.svg": "favicon.svg" });
  eleventyConfig.addWatchTarget("./i18n/");
  eleventyConfig.addWatchTarget("./src/css/");
  eleventyConfig.addWatchTarget("./src/js/");

  // Inline markdown for translated strings: **bold**, _italic_, [links](https://...), plus TODO markers.
  eleventyConfig.addFilter("md", (text = "") => markTodos(md.renderInline(String(text))));
  // Block markdown (paragraphs) for longer texts.
  eleventyConfig.addFilter("mdBlock", (text = "") => markTodos(md.render(String(text))));

  // "Friday 14 May" in the page language. Optional `months` (12 names, from i18n "monthNames")
  // overrides the browser/ICU month names, e.g. Bosnian genitive "maja" instead of "maj".
  eleventyConfig.addFilter("localDate", (isoDate, locale, months) => {
    const date = new Date(`${isoDate}T00:00:00Z`);
    if (Array.isArray(months) && months.length === 12) {
      const weekday = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(date);
      return `${weekday}, ${date.getUTCDate()}. ${months[date.getUTCMonth()]}`;
    }
    return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(date);
  });
  // "14.05.2027"
  eleventyConfig.addFilter("numericDate", (isoDate) => isoDate.split("-").reverse().join("."));

  eleventyConfig.addFilter("json", (value) => JSON.stringify(value));

  // 1600 -> "1.600" (nl/hr/bs) or "1,600" (en)
  eleventyConfig.addFilter("num", (value, locale) => new Intl.NumberFormat(locale).format(value));

  // ["hr", "bs"] -> "Hrvatski / Bosanski" (names come from the i18n files)
  eleventyConfig.addFilter("langNames", (codes, languages) =>
    codes.map((code) => languages.find((l) => l.code === code)?.t.langName ?? code).join(" / ")
  );

  // Responsive <picture> with AVIF/WebP/JPEG. Use eager + fetchpriority for the hero.
  eleventyConfig.addAsyncShortcode("image", async (src, alt, sizes = "100vw", eager = false) => {
    const metadata = await optimizeImage(src);
    return Image.generateHTML(metadata, {
      alt,
      sizes,
      loading: eager ? "eager" : "lazy",
      decoding: "async",
      ...(eager ? { fetchpriority: "high" } : {}),
    });
  });

  // Absolute URL of a 640px JPEG for WhatsApp/social link previews (WhatsApp skips images over ~300 KB).
  eleventyConfig.addAsyncShortcode("ogImage", async (src) => {
    const metadata = await optimizeImage(src);
    const jpeg = metadata.jpeg.find((m) => m.width === 640) ?? metadata.jpeg[0];
    return `${site.origin}${site.pathPrefix.replace(/\/$/, "")}${jpeg.url}`;
  });

  return {
    pathPrefix: site.pathPrefix,
    dir: { input: "src", includes: "_includes", layouts: "_layouts", data: "_data", output: "_site" },
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
  };
}
