// Generates downsized WebP copies of the site's photos at build time, so a
// thumbnail shown at ~250px doesn't download a 1-2 megapixel original.
//
// Exposed to templates as `responsiveImages["/images/foo.jpg"]` and rendered
// via the `srcset` filter (eleventy.config.js). The originals are still
// passthrough-copied unchanged: the lightbox opens them via `data-full`.
//
// Output goes to /img/ rather than /images/...: in `npm run dev`, Eleventy
// serves passthrough folders straight from src/, so generated files under
// /images/ would 404 locally while working in production.
const path = require("node:path");
const fs = require("node:fs");
// v7 is an ES module; from CommonJS its main function is the `default` export.
const Image = require("@11ty/eleventy-img").default;

const IMAGES_DIR = path.join(__dirname, "..", "images");
const WIDTHS = [400, 800, 1200];

module.exports = async function () {
  const files = fs
    .readdirSync(IMAGES_DIR)
    .filter((f) => /\.(jpe?g|png)$/i.test(f))
    // Favicons/app icons, the share image and the CSS header background are
    // never rendered via <img>, so they don't need responsive variants.
    .filter((f) => !/^(favicon|apple-touch-icon|icon-|og-image|header-bg)/.test(f));

  const entries = await Promise.all(
    files.map(async (file) => {
      const metadata = await Image(path.join(IMAGES_DIR, file), {
        widths: WIDTHS,
        formats: ["webp"],
        outputDir: path.join(__dirname, "..", "..", "_site", "img"),
        urlPath: "/img/",
      });
      // Smaller originals only produce widths up to their own size.
      const variants = metadata.webp.map((v) => ({ url: v.url, width: v.width }));
      return ["/images/" + file, variants];
    })
  );

  return Object.fromEntries(entries);
};
