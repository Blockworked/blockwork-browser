// What the extension draws on a page: the picker's outline and label, and the
// notice that says what was copied. Styled property by property, so a page's
// own CSS and content policy can't touch it.
(() => {
  if (globalThis.BlockworkOverlay) return;

  // Blockwork's Theme colors (shared/theme.css has the full set).
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  const colors = dark
    ? { panel: "#242527", border: "#4a4b50", text: "#dedee0", dim: "#96979c", accent: "#1597ff", fill: "rgba(21,151,255,.1)" }
    : { panel: "#ffffff", border: "#aeb5c0", text: "#202631", dim: "#616b79", accent: "#006fc9", fill: "rgba(0,111,201,.1)" };
  const MONO = 'ui-monospace, "SF Mono", "Cascadia Code", "JetBrains Mono", Menlo, monospace';

  function make(tag, style, ...children) {
    const el = document.createElement(tag);
    Object.assign(el.style, style);
    el.append(...children);
    return el;
  }

  // A full-page layer that lets the mouse through.
  function layer() {
    const host = make("div", { all: "initial", position: "fixed", inset: "0", pointerEvents: "none", zIndex: "2147483647" });
    const shadow = host.attachShadow({ mode: "closed" });
    document.documentElement.append(host);
    return { host, shadow };
  }

  function panel(...children) {
    return make("div", {
      position: "fixed", boxSizing: "border-box", maxWidth: "min(480px, calc(100vw - 16px))", padding: "7px 10px",
      font: "13px/1.4 system-ui, sans-serif", color: colors.text, background: colors.panel,
      border: `1px solid ${colors.border}`, borderRadius: "6px", boxShadow: "0 4px 16px rgba(0,0,0,.2)",
    }, ...children);
  }

  const code = (text) => make("code", { font: `12px/1.5 ${MONO}`, color: colors.text, overflowWrap: "anywhere" }, text);
  const dim = (text) => make("span", { color: colors.dim }, text);

  // A panel in the middle of the top edge, or the bottom one.
  function banner(...children) {
    const el = panel(...children);
    Object.assign(el.style, { left: "50%", transform: "translateX(-50%)", width: "max-content" });
    el.atBottom = (yes) => Object.assign(el.style, yes ? { top: "auto", bottom: "16px" } : { top: "16px", bottom: "auto" });
    el.atBottom(false);
    return el;
  }

  function notice(...children) {
    const { host, shadow } = layer();
    const el = banner(...children);
    Object.assign(el.style, { pointerEvents: "auto", userSelect: "text" });
    shadow.append(el);
    setTimeout(() => host.remove(), 4000);
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = make("textarea", { position: "fixed", opacity: "0" });
      area.value = text;
      document.documentElement.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    }
  }

  // Copies the selector and says so.
  async function copySelector(selector) {
    const copied = await copy(selector);
    notice(copied ? "Copied " : "Couldn't copy, select it here: ", code(selector));
  }

  globalThis.BlockworkOverlay = { colors, make, layer, panel, banner, code, dim, notice, copySelector };
})();
