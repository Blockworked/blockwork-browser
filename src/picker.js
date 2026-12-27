// Point at an element, click it, and its Blockwork selector is copied.
// Injected by the popup's Pick button (and Blockwork's "pick" command) after
// engine.js and overlay.js. Escape cancels.
(() => {
  if (globalThis.__blockworkPicker) {
    globalThis.__blockworkPicker.stop();
    return;
  }
  const engine = globalThis.BlockworkEngine;
  const { colors, make, layer, panel, banner, code, dim, copySelector } = globalThis.BlockworkOverlay;
  const GAP = 6;

  const { host, shadow } = layer();
  const box = make("div", { position: "fixed", boxSizing: "border-box", border: `2px solid ${colors.accent}`, background: colors.fill, borderRadius: "3px", display: "none" });
  const label = code("");
  const tip = panel(label);
  tip.style.display = "none";
  const help = banner("Click an element to copy its selector. ", dim("Esc cancels."));
  shadow.append(box, tip, help);

  let current = null;
  let currentSelector = "";

  function targetOf(e) {
    return e.composedPath().find((n) => n instanceof Element && n !== host) || null;
  }

  // Outlines the element just outside its edge, with the label beside it.
  function place() {
    if (!current) return;
    const r = current.getBoundingClientRect();
    Object.assign(box.style, { display: "block", left: `${r.left - 2}px`, top: `${r.top - 2}px`, width: `${r.width + 4}px`, height: `${r.height + 4}px` });
    tip.style.display = "block";
    const t = tip.getBoundingClientRect();
    const clamp = (v, max) => Math.max(8, Math.min(v, max));
    const below = r.bottom + GAP + t.height + 8 <= innerHeight;
    tip.style.left = `${clamp(r.left - 2, innerWidth - t.width - 8)}px`;
    tip.style.top = `${clamp(below ? r.bottom + GAP : r.top - GAP - t.height, innerHeight - t.height - 8)}px`;
  }

  function show(el) {
    if (el === current) return;
    current = el;
    currentSelector = engine.selectorFor(el);
    label.textContent = currentSelector;
    // Measured from the left edge, so its width isn't squeezed by where it was.
    tip.style.left = "0";
    place();
  }

  function onMove(e) {
    // Keep the help out of the way of what is being picked.
    help.atBottom(e.clientY < 100);
    const el = targetOf(e);
    if (el) show(el);
  }

  function swallow(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }

  async function onClick(e) {
    swallow(e);
    const el = targetOf(e);
    if (!el) return;
    show(el);
    const selector = currentSelector;
    stop(false);
    await copySelector(selector);
    try {
      chrome.runtime.sendMessage({ type: "picked", selector, url: location.href });
    } catch {}
  }

  function onKey(e) {
    if (e.key === "Escape") {
      swallow(e);
      stop(true);
    }
  }

  const events = [
    ["mousemove", onMove],
    ["scroll", place],
    ["resize", place],
    ["pointerdown", swallow],
    ["mousedown", swallow],
    ["pointerup", swallow],
    ["mouseup", swallow],
    ["click", onClick],
    ["keydown", onKey],
  ];
  for (const [type, handler] of events) addEventListener(type, handler, true);

  function stop(cancelled) {
    for (const [type, handler] of events) removeEventListener(type, handler, true);
    host.remove();
    delete globalThis.__blockworkPicker;
    if (cancelled) {
      try {
        chrome.runtime.sendMessage({ type: "picked", selector: "", cancelled: true });
      } catch {}
    }
  }

  globalThis.__blockworkPicker = { stop: () => stop(true) };
})();
