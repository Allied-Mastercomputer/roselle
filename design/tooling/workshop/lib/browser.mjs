// One headless Chrome page driven over the DevTools protocol, for the scripts that look at stories.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findBrowser } from "./serve.mjs";

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** Starts the browser with one page of `width`×`height`; resolves the page's calls and a close. */
export async function openPage({ width = 1280, height = 800 } = {}) {
  const profile = mkdtempSync(join(tmpdir(), "allied-browser-"));
  const chrome = spawn(
    findBrowser(),
    ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
      `--user-data-dir=${profile}`, "--remote-debugging-port=0",
      // a build sandbox has no user namespaces for the browser's own sandbox
      ...(process.env.ALLIED_BROWSER_NO_SANDBOX ? ["--no-sandbox"] : []), "about:blank"],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  // A script that ends without `close`, or fails, leaves no browser behind.
  const reap = () => chrome.kill();
  process.on("exit", reap);
  chrome.on("close", () => process.off("exit", reap));
  const endpoint = await new Promise((found, fail) => {
    let seen = "";
    chrome.stderr.on("data", (chunk) => {
      seen += chunk;
      const match = /DevTools listening on (ws:\/\/\S+)/.exec(seen);
      if (match) found(match[1]);
    });
    chrome.on("close", () => fail(new Error(`the browser stopped:\n${seen}`)));
  });

  const httpBase = endpoint.replace(/^ws:/, "http:").replace(/\/devtools\/.*$/, "");
  const target = await (await fetch(`${httpBase}/json/new?about:blank`, { method: "PUT" })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((open) => socket.addEventListener("open", open, { once: true }));
  let next = 0;
  const waiting = new Map();
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id !== undefined && waiting.has(message.id)) {
      waiting.get(message.id)(message);
      waiting.delete(message.id);
    }
  });
  const call = (method, params = {}) =>
    new Promise((done, fail) => {
      const id = ++next;
      const timer = setTimeout(() => fail(new Error(`${method}: no answer in 20 s`)), 20_000);
      waiting.set(id, (message) => {
        clearTimeout(timer);
        done(message);
      });
      socket.send(JSON.stringify({ id, method, params }));
    });
  await call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });

  const page = {
    call,
    /** The value of an expression in the page, promises awaited. */
    async evaluate(expression) {
      const reply = await call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (reply.result?.exceptionDetails) throw new Error(reply.result.exceptionDetails.exception?.description);
      return reply.result?.result?.value;
    },
    /** Opens a story and waits until it has rendered and its open animations have settled. */
    async story(url) {
      await call("Page.navigate", { url });
      for (let tries = 0; tries < 100; tries++) {
        if (await page.evaluate("document.querySelector('#storybook-root')?.childElementCount > 0")) break;
        await sleep(100);
      }
      await page.evaluate("document.fonts.ready.then(() => true)");
      await sleep(600);
    },
    /** A PNG of the viewport, as bytes. */
    async screenshot() {
      const reply = await call("Page.captureScreenshot", { format: "png" });
      return Buffer.from(reply.result.data, "base64");
    },
    async close() {
      socket.close();
      await new Promise((closed) => {
        chrome.on("close", closed);
        chrome.kill();
      });
      rmSync(profile, { recursive: true, force: true });
    },
  };
  return page;
}
