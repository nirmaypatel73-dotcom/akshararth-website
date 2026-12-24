import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { pages, shared, aliases } from "./content.js";
const read = (path) => readFileSync("dist" + path + "index.html", "utf8");
const sitemap = readFileSync("dist/sitemap.xml", "utf8");
const paths = new Set(pages.map((p) => p.path));
let links = 0;
assert.equal(paths.size, 42);
assert.equal((sitemap.match(/<loc>/g) || []).length, paths.size);
const decode = (s) =>
  s
    .replaceAll("&amp;", "&")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
for (const p of pages) {
  const html = read(p.path);
  assert.equal((html.match(/<h1>/g) || []).length, 1);
  assert.equal(
    decode(html.match(/<h1>(.*?)<\/h1>/s)[1].replace(/<[^>]*>/g, "")),
    p.sections[0].title,
  );
  assert.equal(decode(html.match(/<title>(.+?)<\/title>/)[1]), p.title);
  for (const [name, value] of [
    ["description", p.description],
    ["keywords", p.keywords],
  ]) {
    const m = html.match(
      new RegExp('<meta name="' + name + '" content="([^"]*)"'),
    );
    assert.equal(decode(m[1]), value);
  }
  assert(html.includes('name="robots" content="noindex'));
  const canonical = html.match(/rel="canonical" href="([^"]*)"/)[1];
  assert.equal(new URL(canonical).pathname, p.path);
  assert(sitemap.includes("<loc>" + canonical + "</loc>"));
  assert(html.includes(shared.disclaimer));
  assert(!html.includes("#page-") && !html.includes("SEO settings"));
  const nav = html.match(/<nav id="navigation".*?<\/nav>/s)[0];
  assert.equal((nav.match(/aria-current="page"/g) || []).length, 1);
  const destinations = Array.from(
    nav.matchAll(/<a [^>]*href="([^"]+)"/g),
    ([, href]) => {
      const { pathname } = new URL(decode(href), canonical);
      return pathname;
    },
  );
  assert.equal(destinations.length, paths.size);
  assert.deepEqual(
    new Set(destinations),
    paths,
    "Missing navigation link at " + p.path,
  );
  // The rendered HTML must also provide a way in before React loads.
  assert(html.includes('<details class="basic-toggle">'));
  assert.equal((nav.match(/<details class="menu-group"/g) || []).length, 5);
  assert(!nav.includes('hidden=""'));
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "Duplicate ID at " + p.path);
  for (const [, id] of html.matchAll(/aria-controls="([^"]+)"/g))
    assert(ids.includes(id), "Missing control target " + id + " at " + p.path);
  for (const [, href] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
    if (href.startsWith("#"))
      assert(html.includes('id="' + href.slice(1) + '"'), href);
    else if (href.startsWith("/")) {
      const { pathname, hash } = new URL(decode(href), canonical);
      assert(paths.has(pathname), href);
      if (hash)
        assert(read(pathname).includes('id="' + hash.slice(1) + '"'), href);
    } else assert(/^(mailto:|https:\/\/|tel:)/.test(href), href);
    links++;
  }
  for (const [, file] of html.matchAll(
    /(?:src|href)="(\/(?:photos|assets)\/[^"]+)"/g,
  ))
    assert(existsSync("dist" + file), file);
  const main = html.match(/<main .*?<\/main>/s)[0];
  if (p.id !== 42) assert(main.includes("/contact/"));
  if (["Accounting", "Loans", "Finance"].includes(p.menu))
    assert(
      main.includes("?service=" + p.menu + "&amp;from=" + p.id + "#enquiry"),
    );
  if (p.id === 2)
    assert.equal((main.match(/<a class="service-tab" href=/g) || []).length, 6);
  if (p.id === 42) {
    assert(nav.includes('href="#enquiry"'));
    assert(
      main
        .match(/<form .*?<\/form>/s)[0]
        .includes('href="' + shared.contacts[1].href + '"'),
    );
  }
}
assert.equal((read("/faqs/").match(/<summary>/g) || []).length, 22);
for (const [alias, id] of Object.entries(aliases))
  assert.equal(read(alias), read(pages.find((p) => p.id === id).path));
assert(existsSync("dist/404.html"));
console.log(
  "Passed all 42 pages, metadata, navigation, " +
    links +
    " links, assets, FAQ count, legacy routes and 404.",
);
