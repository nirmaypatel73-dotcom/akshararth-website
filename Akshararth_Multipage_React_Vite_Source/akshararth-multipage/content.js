// Parse the editorial file once, at build time. Markdown is never executed.
import { readFileSync } from "node:fs";
import { marked } from "marked";
import assert from "node:assert/strict";

const source = readFileSync("content.md", "utf8").replace(/\r/g, "");
const parts = source
  .trim()
  .split(/^## Page /m)
  .slice(1);
const directory = parts.map((part) => {
  const [, num, menu, group, label, path] = part.match(
    /^(\d+)\s+\*\*(.+?) \/ (.+?) \/ (.+?)\*\* · `(\/[a-z\d/-]*)`/,
  );
  return { id: Number(num), menu, group, label, path };
});
assert.equal(new Set(directory.map((p) => p.id)).size, 42);
assert.equal(new Set(directory.map((p) => p.path)).size, 42);

function inline(tokens) {
  return tokens.map((t) => {
    if (t.type === "text" || t.type === "escape") return t.text;
    if (t.type === "strong") return { strong: inline(t.tokens) };
    if (t.type === "link") {
      const ref = t.href.match(/^#page-(\d+)$/);
      if (ref) {
        const target = directory.find((p) => p.id === Number(ref[1]));
        assert(target, "Missing page " + t.href);
        return { href: target.path, label: t.text, id: target.id };
      }
      assert(/^(https:\/\/|tel:|mailto:)/.test(t.href), t.href);
      return { href: t.href, label: t.text };
    }
    throw Error("Unsupported inline content " + t.type);
  });
}
function parseBody(raw) {
  return marked
    .lexer(raw.trim())
    .filter((t) => t.type !== "space")
    .map((t) => {
      if (t.type === "paragraph") {
        const items = inline(t.tokens);
        if (
          items.every(
            (x) => x.href || (typeof x === "string" && /^[ ·]+$/.test(x)),
          )
        )
          return { links: items.filter((x) => x.href) };
        return { text: items };
      }
      if (t.type === "list")
        return {
          list: t.items.map((item) =>
            inline(marked.Lexer.lexInline(item.text)),
          ),
        };
      if (t.type === "table")
        return {
          table: [t.header, ...t.rows].map((row) =>
            row.map((cell) => inline(cell.tokens)),
          ),
        };
      throw Error("Unsupported block " + t.type);
    });
}
function section(raw) {
  const [start, ...groups] = raw.split(/^#### /m);
  const [title, ...lines] = start.trim().split("\n");
  return {
    title: title.trim(),
    blocks: parseBody(lines.join("\n")),
    groups: groups.map(section),
  };
}
export const pages = parts.map((part, i) => {
  const info = directory[i];
  const [body, metadata] = part.split("#### SEO settings");
  const [title, description, keywords] = metadata
    .trim()
    .split("\n")
    .slice(0, 3)
    .map((x) => x.split("** — ")[1].trim());
  assert(title && description && keywords);
  const pieces = body.split(/^### \d+\.\d+ · /m).slice(1);
  const form = info.id === 42 ? pieces.pop() : null;
  // The last contact link becomes the main action for each page.
  let action;
  if (!form) {
    const last = pieces.length - 1;
    pieces[last] = pieces[last]
      .trim()
      .replace(
        /(?: · )?(?:\*\*)?\[([^\]]+)\]\(#page-42\)(?:\*\*)?$/,
        (_, label) => {
          action = label;
          return "";
        },
      );
    assert(action, "Missing contact action " + info.path);
  }
  const sections = pieces.map(section);
  const page = { ...info, sections, title, description, keywords, action };
  if (form) {
    const label = (name) =>
      form.match(new RegExp("\\*\\*" + name + "\\*\\* — (.+)"))[1].trim();
    page.form = {
      title: form.split("\n")[0],
      fields: [...form.matchAll(/^- \*\*(.+?)\*\*(.*)$/gm)].map((m) => [
        m[1],
        m[2].trim(),
      ]),
      consent: label("Checkbox"),
      button: label("Button"),
      failure: label("If delivery fails"),
    };
  }
  return page;
});
const contact = pages.find((p) => p.id === 42);
export const shared = {
  directory,
  address: contact.sections[2].blocks[0].text[0],
  contacts: contact.sections[1].blocks[0].links,
  disclaimer:
    "Akshararth provides advisory and coordination services. Lenders independently determine eligibility, rates, security, sanction and release. Examples are illustrative. Confirm current scheme conditions and professional scope for individual cases.",
};
export const aliases = { "/services/": 2, "/who-we-serve/": 35 };
