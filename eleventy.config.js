export default function (eleventyConfig) {
  // Copy CSS, fonts and images to the output unchanged.
  eleventyConfig.addPassthroughCopy("src/assets");

  // Dev server (`npm start`). 8080 is used by another local site.
  eleventyConfig.setServerOptions({
    port: 8090,
  });
}

export const config = {
  dir: {
    input: "src",
    output: "_site",
  },
  templateFormats: ["njk"],
  htmlTemplateEngine: "njk",
};
