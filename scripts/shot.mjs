/** Screenshot helper for design QA: node scripts/shot.mjs <path> <out> [width] [height] [fullPage] */
import { chromium } from "playwright";

const [, , route = "/", out = "/tmp/shot.png", width = "1440", height = "900", full = "true"] = process.argv;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +width, height: +height }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
page.on("pageerror", (err) => errors.push(String(err)));
await page.goto(`http://localhost:3000${route}`, { waitUntil: "networkidle", timeout: 90000 });
await page.waitForTimeout(1800);
await page.screenshot({ path: out, fullPage: full === "true" });
console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "no console errors");
await browser.close();
