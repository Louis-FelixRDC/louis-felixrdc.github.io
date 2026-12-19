export default function(config) {
  config.addPassthroughCopy("src/media");
  config.addPassthroughCopy("src/style.css");
  config.addPassthroughCopy("src/site.js");
  config.addPassthroughCopy("src/landscape.js");
  config.addPassthroughCopy("src/.nojekyll");
  const fonts = {
    "@fontsource-variable/dm-sans/files/dm-sans-latin-standard-normal.woff2": "sans.woff2",
    "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2": "mono.woff2",
    "@fontsource-variable/dm-sans/LICENSE": "DM-Sans-license.txt",
    "@fontsource/ibm-plex-mono/LICENSE": "Plex-Mono-license.txt"
  };
  for (const [path, name] of Object.entries(fonts)) {
    config.addPassthroughCopy({ ["node_modules/" + path]: "fonts/" + name });
  }
  return { dir: { input: "src", output: "docs" } };
}
