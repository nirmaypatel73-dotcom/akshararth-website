// Desktop custom cursor. Native pointer is retained on touch, text fields and reduced motion.
export function mountBrandCursor() {
  const media = window.matchMedia("(hover: hover) and (pointer: fine)"),
    reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement,
    cursor = document.createElement("div");
  cursor.className = "brand-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML =
    '<div class="brand-cursor-ring"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M7 17 17 7M7 7h10v10"/></svg></div><div class="brand-cursor-dot"></div>';
  document.body.appendChild(cursor);
  const ring = cursor.firstElementChild,
    dot = cursor.lastElementChild;
  let x = 0,
    y = 0,
    rx = 0,
    ry = 0,
    frame = 0,
    visible = false;
  const place = (node, a, b) => {
    node.style.translate = a + "px " + b + "px";
  };
  function hide() {
    visible = false;
    cursor.classList.remove("visible", "action", "pressed", "inverse");
    root.classList.remove("ak-custom-cursor");
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }
  function tick() {
    rx += (x - rx) * 0.23;
    ry += (y - ry) * 0.23;
    place(ring, rx, ry);
    if (visible && Math.abs(x - rx) + Math.abs(y - ry) > 0.15)
      frame = requestAnimationFrame(tick);
    else {
      place(ring, x, y);
      frame = 0;
    }
  }
  function move(e) {
    if (e.type === "pointerover" && !visible) return;
    const target = e.target instanceof Element ? e.target : null;
    if (
      !media.matches ||
      !("translate" in cursor.style) ||
      reduced.matches ||
      e.pointerType !== "mouse" ||
      !target ||
      target.closest(
        "input,textarea,select,[contenteditable=true],iframe,video,canvas,[data-native-cursor]",
      ) ||
      getComputedStyle(target).cursor === "text"
    ) {
      hide();
      return;
    }
    x = e.clientX;
    y = e.clientY;
    if (!visible) {
      visible = true;
      rx = x;
      ry = y;
      place(ring, x, y);
      cursor.classList.add("visible");
      root.classList.add("ak-custom-cursor");
    }
    cursor.classList.toggle(
      "action",
      !!target.closest(
        'a[href],button:not(:disabled, [aria-disabled="true"]),[role=button],summary',
      ),
    );
    cursor.classList.toggle(
      "inverse",
      (!!target.closest(".blue,.primary.showing,.btn:not(.outline),th") ||
        (window.innerWidth <= 1050 && !!target.closest(".step.selected"))) &&
        !target.closest(
          ".blue .btn,.primary.showing .contact-nav,.footer-logo",
        ),
    );
    place(dot, x, y);
    if (!frame) frame = requestAnimationFrame(tick);
  }
  const down = () => {
      if (visible) cursor.classList.add("pressed");
    },
    up = () => cursor.classList.remove("pressed"),
    focus = (e) => {
      if (
        e.target instanceof Element &&
        e.target.closest("input,textarea,select,[contenteditable=true]")
      )
        hide();
    },
    visibility = () => {
      if (document.hidden) hide();
    };
  document.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerover", move, { passive: true });
  document.addEventListener("pointerdown", down, { passive: true });
  window.addEventListener("pointerup", up, { passive: true });
  document.addEventListener("pointercancel", hide);
  root.addEventListener("pointerleave", hide);
  window.addEventListener("blur", hide);
  document.addEventListener("focusin", focus);
  document.addEventListener("visibilitychange", visibility);
  media.addEventListener("change", hide);
  reduced.addEventListener("change", hide);
  return () => {
    hide();
    cursor.remove();
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerover", move);
    document.removeEventListener("pointerdown", down);
    window.removeEventListener("pointerup", up);
    document.removeEventListener("pointercancel", hide);
    root.removeEventListener("pointerleave", hide);
    window.removeEventListener("blur", hide);
    document.removeEventListener("focusin", focus);
    document.removeEventListener("visibilitychange", visibility);
    media.removeEventListener("change", hide);
    reduced.removeEventListener("change", hide);
  };
}
