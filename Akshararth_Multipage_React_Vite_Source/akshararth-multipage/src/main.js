import React from "react";
import { hydrateRoot } from "react-dom/client";
import { App } from "./app.jsx";
import { mountBrandCursor } from "./cursor.js";
import "./style.css";

const props = JSON.parse(document.getElementById("data").textContent);
hydrateRoot(document.getElementById("root"), React.createElement(App, props));

// Keep bookmarks from the original long page and the five-page preview.
const legacy = {
  services: "/#services",
  accounting: "/accounting-advisory/",
  financing: "/loans/",
  loans: "/loans/",
  finance: "/finance/",
  faq: "/faqs/",
  faqs: "/faqs/",
  process: "/process/",
  about: "/about/",
  clients: "/industries/",
  industries: "/industries/",
  "who-we-serve": "/industries/",
  why: "/about/",
  "why-us": "/about/",
  contact: "/contact/",
};
function followBookmark() {
  const id = location.hash.slice(1);
  const target = Object.hasOwn(legacy, id) && legacy[id];
  if (
    target &&
    (!document.getElementById(id) || id === "faq") &&
    target !== props.page.path
  )
    location.replace(target);
}
followBookmark();
window.addEventListener("hashchange", followBookmark);
mountBrandCursor();
const hero = document.querySelector(".hero-visual .photo img");
const progress = document.querySelector("header .progress");
const reduced = matchMedia("(prefers-reduced-motion:reduce)");
function scroll() {
  const total = document.documentElement.scrollHeight - innerHeight;
  const ratio = total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0;
  progress.style.transform = "scaleX(" + ratio + ")";
  if (hero && !reduced.matches)
    hero.style.transform =
      "scale(1.1) translateY(" + Math.min(scrollY * 0.04, 20) + "px)";
}
scroll();
window.addEventListener("scroll", scroll, { passive: true });
window.addEventListener("resize", scroll);
new ResizeObserver(scroll).observe(document.body);
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("seen");
        observer.unobserve(e.target);
      }
    }),
  { threshold: 0.03 },
);
requestAnimationFrame(() =>
  document
    .querySelectorAll(".reveal")
    .forEach((section) => observer.observe(section)),
);
