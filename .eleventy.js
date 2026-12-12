const { DateTime } = require("luxon");

module.exports = function(eleventyConfig) {
  eleventyConfig.addPassthroughCopy("images");
  eleventyConfig.addPassthroughCopy("admin");
  eleventyConfig.addPassthroughCopy("css");
  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addPassthroughCopy("*.ico");
  eleventyConfig.addPassthroughCopy("*.png");
  eleventyConfig.addPassthroughCopy("favicon.svg");
  eleventyConfig.addPassthroughCopy("*.txt");
  eleventyConfig.addPassthroughCopy("_headers");
  eleventyConfig.addPassthroughCopy("*.xml");
  eleventyConfig.addPassthroughCopy("*.html");

  const md = require("markdown-it")({ html: true });
  eleventyConfig.setLibrary("md", md);

  eleventyConfig.addCollection("posts", function(collectionApi) {
    return collectionApi.getFilteredByGlob("_posts/*.md");
  });

  eleventyConfig.addFilter("fechaEs", function(date) {
    return DateTime.fromJSDate(new Date(date), { zone: "UTC" })
      .setLocale("es")
      .toFormat("d 'de' LLLL 'de' yyyy");
  });

  // Ancho y alto reales de una imagen (JPG o PNG), para que el texto no "salte" al cargar.
  const fs = require("fs");
  eleventyConfig.addFilter("medidas", function(src) {
    try {
      const b = fs.readFileSync("." + decodeURI(String(src).split("?")[0]));
      if (b[0] === 0x89 && b.toString("ascii", 1, 4) === "PNG") {
        return ` width="${b.readUInt32BE(16)}" height="${b.readUInt32BE(20)}"`;
      }
      let i = 2;
      while (i < b.length) {
        const m = b[i + 1], len = b.readUInt16BE(i + 2);
        if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
          return ` width="${b.readUInt16BE(i + 7)}" height="${b.readUInt16BE(i + 5)}"`;
        }
        i += 2 + len;
      }
    } catch (e) {}
    return "";
  });

  return {
    dir: {
      input: ".",
      output: "_site",
      includes: "_includes",
      data: "_data"
    },
    htmlTemplateEngine: false,
    markdownTemplateEngine: "njk",
    templateFormats: ["md", "njk"]
  };
};
