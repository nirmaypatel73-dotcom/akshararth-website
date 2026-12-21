import { defineConfig } from "vite";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { resolve, dirname } from "node:path";
import React from "react";
import { renderToString } from "react-dom/server";
import { App } from "./src/app.jsx";
import { pages, shared, aliases } from "./content.js";

const domain = (
  process.env.CANONICAL_ORIGIN || "https://akshararth-website.netlify.app"
).replace(/\/$/, "");
const template = readFileSync("index.html", "utf8");
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const entries = [];
function emit(file, contents) {
  const full = resolve(".pages", file);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, contents);
  if (file.endsWith(".html")) entries.push(full);
}
// Pre-render a complete document for each direct URL, including the two old routes.
function render(page, path = page.path) {
  const props = { page, shared };
  const propsJSON = JSON.stringify(props).replaceAll("<", "\\u003c");
  const meta = [
    "<title>" + escape(page.title) + "</title>",
    '<meta name="description" content="' + escape(page.description) + '">',
    '<meta name="keywords" content="' + escape(page.keywords) + '">',
    page.id
      ? '<link rel="canonical" href="' + escape(domain + page.path) + '">'
      : "",
    '<meta property="og:title" content="' + escape(page.title) + '">',
    '<meta property="og:description" content="' +
      escape(page.description) +
      '">',
  ].join("\n  ");
  const content = renderToString(React.createElement(App, props));
  emit(
    page.id ? path.slice(1) + "index.html" : "404.html",
    template
      .replace("<!--meta-->", () => meta)
      .replace("<!--page-->", () => content)
      .replace("<!--props-->", () => propsJSON),
  );
}
rmSync(".pages", { recursive: true, force: true });
emit("main.js", "import '../src/main.js'");
pages.forEach((p) => render(p));
for (const [alias, id] of Object.entries(aliases))
  render(
    pages.find((p) => p.id === id),
    alias,
  );
render({
  id: 0,
  path: "/404.html",
  title: "Page not found | Akshararth",
  description: "Return to Akshararth.",
  keywords: "",
});
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  pages
    .map((p) => "  <url><loc>" + escape(domain + p.path) + "</loc></url>")
    .join("\n") +
  "\n</urlset>";
export default defineConfig({
  root: resolve(".pages"),
  publicDir: resolve("public"),
  appType: "mpa",
  server: { fs: { allow: [resolve(".")] } },
  build: {
    outDir: resolve("dist"),
    emptyOutDir: true,
    rollupOptions: { input: entries },
  },
  plugins: [
    {
      name: "sitemap",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: sitemap,
        });
      },
    },
  ],
});
