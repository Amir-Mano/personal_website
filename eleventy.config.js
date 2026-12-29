module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/fonts");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/videos");
  eleventyConfig.addPassthroughCopy("src/CV_AmirMano.pdf");

  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  // Turns a `responsiveImages` entry (see src/_data/responsiveImages.js)
  // into a srcset string. Each URL goes through the `url` filter so the
  // GitHub Pages path prefix is applied, same as any other internal link.
  eleventyConfig.addFilter("srcset", function (variants) {
    const url = eleventyConfig.getFilter("url");
    return (variants || []).map((v) => `${url(v.url)} ${v.width}w`).join(", ");
  });

  // Middle-sized variant, used as the <img src> fallback.
  eleventyConfig.addFilter("fallbackSrc", function (variants) {
    const url = eleventyConfig.getFilter("url");
    if (!variants || !variants.length) return "";
    return url(variants[Math.min(1, variants.length - 1)].url);
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
    },
  };
};
