const api = globalThis.browser ?? globalThis.chrome;
const $ = (id) => document.getElementById(id);
const STATES = {
  starting: "Starting", unpaired: "Not paired", connecting: "Connecting…",
  waiting: "Offline", connected: "Connected", denied: "Key refused",
};
let paired = false;
let currentState = "starting";
let initialized = false;
let asked = false;
let targetTab;

const OFFLINE = "Can't reach Blockwork: open it and check that Browser extension is on in Settings > Integrations.";
const REFUSED = "Blockwork refused this key: copy the current one from Settings > Integrations and paste it here.";

function problem(message, retry = false) {
  $("detail").textContent = message;
  $("problem").hidden = !message;
  $("retry").hidden = !retry;
}

function render(status) {
  // Background retries go offline > connecting > offline; only show one the user asked for.
  if (status.state === "connecting" && !asked && (currentState === "waiting" || currentState === "denied")) return;
  if (status.state !== "connecting") asked = false;
  currentState = status.state;
  document.body.dataset.state = status.state;
  $("dot").className = "dot " + status.state;
  $("state").textContent = STATES[status.state] || status.state;
  const offline = status.state === "waiting";
  problem(offline ? OFFLINE : status.state === "denied" ? REFUSED : "", offline);
  const connected = status.state === "connected";
  $("connection-note").textContent = connected ? status.detail : "";
  $("steps").hidden = status.state !== "unpaired";
  if (status.state === "unpaired" || status.state === "denied") $("pairing").open = true;
  if (connected) $("pairing").open = false;
  // One primary button at a time: pairing first, then picking.
  const pairFirst = status.state === "unpaired" || status.state === "denied";
  $("save").classList.toggle("primary", pairFirst);
  $("pick").classList.toggle("primary", !pairFirst);
  updateSave();
}

function updateSave() {
  const changed = $("key").value.trim() || $("port").value !== $("port").dataset.saved;
  $("save").textContent = currentState === "connected" ? "Save changes" : paired ? "Reconnect" : "Connect";
  $("save").disabled = currentState === "connected" && !changed;
}

async function refresh() {
  const info = await api.runtime.sendMessage({ type: "getStatus" });
  paired = info.paired;
  if (!initialized) {
    $("port").value = info.port;
    $("port").dataset.saved = String(info.port);
    $("key").placeholder = paired ? "Leave blank to keep it" : "Paste the key";
    if (!paired) $("pairing").open = true;
    initialized = true;
  }
  render(info.status);
}

async function connect(key, port) {
  asked = true;
  $("save").disabled = true;
  try {
    const result = await api.runtime.sendMessage({ type: "saveSettings", key, port });
    if (result?.error) throw new Error(result.error);
    $("key").value = "";
    initialized = false;
    await refresh();
  } catch (error) { problem(error.message); }
  finally { updateSave(); }
}
$("connection-form").addEventListener("submit", (event) => {
  event.preventDefault();
  connect($("key").value, $("port").value);
});
$("retry").addEventListener("click", () => connect("", $("port").dataset.saved));
$("key").addEventListener("input", updateSave);
$("port").addEventListener("input", updateSave);

$("pick").addEventListener("click", async () => {
  try {
    const res = await api.runtime.sendMessage({ type: "pick", tabId: targetTab });
    if (res?.error) throw new Error(res.error);
    window.close();
  } catch (error) { problem(error.message); }
});

function matches(text, kind = "") {
  $("matches").textContent = text;
  $("matches").className = kind || "dim";
}

function selectorChanged() {
  matches("");
  $("copy").hidden = !$("selector").value.trim();
}

$("check-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const selector = $("selector").value.trim();
  if (!selector) return $("selector").focus();
  $("check").disabled = true;
  matches("Checking…");
  try {
    const res = await api.runtime.sendMessage({ type: "checkSelector", selector, tabId: targetTab });
    if (res?.error) throw new Error(res.error);
    if (res.count === 0) matches("No matches on this page", "none");
    else matches(`${res.count} ${res.count === 1 ? "match" : "matches"} on this page`, "found");
  } catch (error) { matches(error.message, "none"); }
  finally { $("check").disabled = false; }
});
$("selector").addEventListener("input", selectorChanged);
// A selector is one line, so Enter checks it.
$("selector").addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.isComposing) return;
  event.preventDefault();
  $("check-form").requestSubmit($("check"));
});

$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("selector").value.trim());
    $("copy-label").textContent = "Copied";
    setTimeout(() => { $("copy-label").textContent = "Copy"; }, 1500);
  } catch {
    $("selector").select();
    matches("Couldn't copy: press Ctrl+C to copy the selected text", "none");
  }
});

async function loadPage() {
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  targetTab = tab?.id;
  const allowed = /^https?:/.test(tab?.url || "");
  $("pick").disabled = !allowed;
  $("check").disabled = !allowed;
  if (!allowed) $("page-hint").textContent = "The browser keeps extensions out of this page: open a website to pick from it.";
  const { lastPicked } = await api.storage.local.get("lastPicked");
  // Private picks aren't kept, so the last one is from another window.
  if (lastPicked?.selector && !tab?.incognito && !$("selector").value) $("selector").value = lastPicked.selector;
  selectorChanged();
}
api.runtime.onMessage.addListener((msg) => { if (msg.type === "status") render(msg.status); });
refresh().catch((error) => problem(error.message));
loadPage().catch((error) => problem(error.message));

// Firefox's build runs only the scripts the user allowed; list them here.
async function renderScripts() {
  if (!globalThis.BlockworkTarget?.approveScripts) return;
  $("scriptsRow").hidden = false;
  const { scripts = [] } = await api.storage.local.get("scripts");
  $("scriptsNone").hidden = scripts.length > 0;
  $("scripts").replaceChildren(...scripts.map((script) => {
    const item = document.createElement("li");
    const code = document.createElement("code");
    code.textContent = script.code.replace(/\s+/g, " ").trim();
    code.title = script.code;
    const remove = document.createElement("button");
    remove.className = "small";
    remove.textContent = "Remove";
    remove.addEventListener("click", async () => {
      const { scripts: now = [] } = await api.storage.local.get("scripts");
      await api.storage.local.set({ scripts: now.filter((s) => s.hash !== script.hash) });
      renderScripts();
    });
    item.append(code, remove);
    return item;
  }));
}
renderScripts();
