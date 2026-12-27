// Store screenshots and promo images, into store/images/. Run after
// `node build.mjs`: `node store/shots.mjs`. The page in them is the live
// Blockworked Community site. CHROMIUM=/usr/bin/chromium uses that browser
// instead of Playwright's. The editor screenshot comes from store/editor.sh.
import { chromium } from "playwright";
import http from "node:http";
import { mkdirSync, readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { fakeBlockwork } from "../test/fake-blockwork.mjs";

// Official packs only, so the page shows Blockworked's own.
const SITE = "https://community.blockworked.com/?official=1";
const FIELD = 'input[name="q"]';
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const ext = here("../dist/chrome");
const out = here("images/");
mkdirSync(out, { recursive: true });

const files = {
  "/promo": ["promo.html", "text/html; charset=utf-8"],
  "/blocks.png": ["blocks.png", "image/png"],
  "/logo.png": ["logo.png", "image/png"],
  "/font.woff2": ["../src/fonts/atkinson-hyperlegible-next-normal-latin.woff2", "font/woff2"],
};
const server = http.createServer((req, res) => {
  const [file, type] = files[req.url] ?? [];
  if (!file) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": type }).end(readFileSync(here(file)));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));

const profile = mkdtempSync(join(tmpdir(), "bw-store-"));
const browser = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: "chromium" };
const context = await chromium.launchPersistentContext(profile, {
  ...browser,
  headless: true,
  bypassCSP: true, // for the popup image drawn over the page
  viewport: { width: 1280, height: 800 },
  args: ["--headless=new", `--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
});
let [worker] = context.serviceWorkers();
worker ??= await context.waitForEvent("serviceworker");
const id = new URL(worker.url()).host;

const page = await context.newPage();
async function open(scheme) {
  await page.emulateMedia({ colorScheme: scheme });
  await page.goto(SITE, { waitUntil: "networkidle" });
  // The hidden scrollbar's empty gutter would show as a stripe.
  await page.addStyleTag({ content: "html { scrollbar-gutter: auto !important; }" });
  await page.bringToFront();
}

// The element picker over the search field.
await open("light");
await worker.evaluate(async () => startPicker(await activeTab()));
await page.locator(FIELD).hover({ force: true });
await page.waitForTimeout(300);
await page.screenshot({ path: out + "screenshot-picker.png" });
await page.keyboard.press("Escape");

// The popup open over the same page, paired, with that selector checked. It is
// drawn as an image where the browser puts it, since headless has no toolbar.
const blockwork = fakeBlockwork({ key: "store-key", version: "0.6.5" });
const port = await blockwork.listen();
await worker.evaluate(async ([port, selector, url]) => {
  await chrome.storage.local.set({ port, key: "store-key", lastPicked: { selector, url } });
  await connect();
}, [port, FIELD, SITE]);
const tabId = await worker.evaluate(async () => (await activeTab()).id);
for (const scheme of ["light", "dark"]) {
  await open(scheme);
  const popup = await context.newPage();
  await popup.emulateMedia({ colorScheme: scheme });
  await popup.setViewportSize({ width: 340, height: 700 });
  // The popup asks for the current tab; that is the Community page.
  await popup.addInitScript((tabId) => {
    const query = chrome.tabs.query.bind(chrome.tabs);
    chrome.tabs.query = async (q) => (q.active ? [await chrome.tabs.get(tabId)] : query(q));
  }, tabId);
  await popup.goto(`chrome-extension://${id}/popup/popup.html`);
  await popup.waitForFunction(() => document.getElementById("state").textContent === "Connected");
  await popup.click("#check");
  await popup.waitForFunction(() => /match/.test(document.getElementById("matches").textContent));
  await popup.mouse.move(0, 699);
  await popup.waitForTimeout(200);
  const height = await popup.evaluate(() => Math.ceil(document.body.getBoundingClientRect().height));
  const shot = await popup.screenshot({ clip: { x: 0, y: 0, width: 340, height } });
  await popup.close();

  await page.bringToFront();
  await page.evaluate(([src, edge]) => {
    const img = document.createElement("img");
    img.src = src;
    img.style.cssText = `all:initial;position:fixed;top:6px;right:12px;width:340px;border:1px solid ${edge};border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.28);z-index:2147483647`;
    document.body.append(img);
    return img.decode();
  }, ["data:image/png;base64," + shot.toString("base64"), scheme === "dark" ? "#4a4b50" : "#d7dce3"]);
  await page.screenshot({ path: out + `screenshot-popup-${scheme}.png` });
}
await blockwork.close();

const promo = await context.newPage();
for (const [name, width, height] of [["promo-440x280", 440, 280], ["marquee-1400x560", 1400, 560]]) {
  await promo.setViewportSize({ width, height });
  await promo.goto(`http://127.0.0.1:${server.address().port}/promo`);
  await promo.evaluate(() => document.fonts.ready);
  await promo.screenshot({ path: out + name + ".png" });
}

await context.close();
server.close();
rmSync(profile, { recursive: true, force: true });
console.log("wrote", out);
