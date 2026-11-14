import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const url = process.env.TEST_URL || "http://localhost:5173/gimbal-lab/";
const browser = await chromium.launch({
  channel: process.env.CI ? undefined : "msedge",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(url);
await page.getByRole("button", { name: "Try demo" }).click();
await page.getByText("Simulated input", { exact: true }).waitFor();
for (const name of ["Pocket", "TX16S", "Boxer"]) {
  await page.locator(".model").filter({ hasText: name }).click();
  await page.locator(".radio-art").waitFor();
  await page.screenshot({
    path: `docs/${name.toLowerCase()}.png`,
    fullPage: true,
  });
}
const first = await page.locator(".meter b").first().innerText();
await page.waitForTimeout(350);
assert.notEqual(await page.locator(".meter b").first().innerText(), first);
await page.getByRole("button", { name: "Map LX", exact: true }).click();
await page.getByRole("button", { name: "Listen for movement" }).click();
await page.getByRole("dialog").waitFor();
await page.getByRole("button", { name: "Confirm mapping" }).click();
await page.getByRole("button", { name: "Settings", exact: true }).click();
await page.getByRole("dialog", { name: "Settings" }).waitFor();
await page.keyboard.press("Escape");
await page.getByRole("button", { name: "Gamepad", exact: true }).click();
await page.getByRole("heading", { name: /Standard gamepad/ }).waitFor();
await page.getByRole("button", { name: "Exit demo" }).click();
await page.getByText("Disconnected", { exact: true }).waitFor();
await page.addInitScript(() => {
  window.testPad = {
    index: 0,
    id: "Unknown USB device",
    mapping: "",
    axes: [0.2, -0.4],
    buttons: [{ value: 1 }],
  };
  Object.defineProperty(navigator, "getGamepads", {
    value: () => (window.testPad ? [window.testPad] : []),
  });
});
await page.reload();
await page.locator("#device").selectOption("0");
await page.getByText("Connected", { exact: true }).waitFor();
await page.getByRole("button", { name: "Gamepad", exact: true }).click();
await page.getByRole("heading", { name: /Generic \/ raw inputs/ }).waitFor();
await page.evaluate(() => {
  window.testPad = null;
});
await page.getByText("Disconnected", { exact: true }).waitFor();
await page.evaluate(() => {
  window.testPad = {
    index: 0,
    id: "Unknown USB device",
    mapping: "standard",
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ value: 0 })),
  };
});
await page.getByText("Connected", { exact: true }).waitFor();
await page.getByRole("heading", { name: /Standard gamepad/ }).waitFor();
await page.getByRole("button", { name: "Radio", exact: true }).click();
await page.getByRole("button", { name: "Try demo" }).click();
await page.screenshot({ path: "docs/desktop.png", fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: "docs/mobile.png", fullPage: true });
assert.equal(
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  true,
);
assert.deepEqual(errors, []);
await page.reload();
await page.locator(".radio-art").waitFor();
console.log(
  "PASS: demo, 3 models, meters, mapping, settings, unknown/standard layouts, simulated disconnect/reconnect, refresh, mobile overflow; no page errors",
);
await browser.close();
