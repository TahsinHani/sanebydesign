export default function (eleventyConfig) {
  // Copy CSS, fonts and images to the output unchanged.
  eleventyConfig.addPassthroughCopy("src/assets");

  // Animation libraries, self-hosted from npm.
  eleventyConfig.addPassthroughCopy({
    "node_modules/gsap/dist/gsap.min.js": "assets/vendor/gsap.min.js",
    "node_modules/gsap/dist/ScrollTrigger.min.js": "assets/vendor/ScrollTrigger.min.js",
    "node_modules/gsap/dist/SplitText.min.js": "assets/vendor/SplitText.min.js",
    "node_modules/lenis/dist/lenis.min.js": "assets/vendor/lenis.min.js",
    "node_modules/lenis/dist/lenis.css": "assets/vendor/lenis.css",
    "node_modules/lenis/LICENSE": "assets/vendor/LICENSE-lenis.txt",
    // Three.js, for the lightbox; loaded only when the lightbox needs it.
    // three.module.js imports three.core.js from the same folder.
    "node_modules/three/build/three.module.js": "assets/vendor/three.module.js",
    "node_modules/three/build/three.core.js": "assets/vendor/three.core.js",
    "node_modules/three/LICENSE": "assets/vendor/LICENSE-three.txt",
  });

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
