import { chromium } from "playwright";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "..", "docs", "screenshots");
const BASE = "http://localhost:3000";

async function shot(page, name, { type = "png" } = {}) {
  await page.waitForTimeout(500);
  await page.screenshot({
    path: path.join(OUT, name),
    type,
    ...(type === "jpeg" ? { quality: 88 } : {}),
  });
  console.log("saved", name);
}

async function hideDevNoise(page) {
  await page.addStyleTag({
    content: `
      [data-next-badge],
      [data-next-mark],
      nextjs-portal,
      #__next-build-watcher {
        display: none !important;
        visibility: hidden !important;
      }
    `,
  });
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 820 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => localStorage.clear());
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForSelector("#email", { timeout: 15000 });
  await hideDevNoise(page);
  await shot(page, "01-login.jpg", { type: "jpeg" });

  await page.fill("#email", "demo@linkshelf.app");
  await Promise.all([
    page.waitForResponse(
      (res) => res.url().includes("/api/session") && res.ok(),
    ),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForSelector(".folder-tile", { timeout: 15000 });
  await hideDevNoise(page);
  await page.waitForTimeout(900);
  // dismiss welcome toast for cleaner product shots, keep one with toast later if needed
  const toastClose = page.locator(".toast-card__close").first();
  if (await toastClose.count()) {
    await toastClose.click().catch(() => {});
  }
  await shot(page, "02-pastas.png");

  await page.click(".create-menu__trigger");
  await page.waitForSelector(".create-menu__panel");
  await shot(page, "03-menu-criar.png");

  await page.click('.create-menu__item:has-text("Novo link")');
  await page.waitForSelector(".modal-dialog");
  await shot(page, "04-modal-link.png");
  await page.click(".modal-dialog__header .icon-btn");
  await page.waitForSelector(".modal-dialog", { state: "detached" });

  await page.click('.folder-tile__name:has-text("Trabalho")');
  await page.waitForSelector(".link-row");
  await hideDevNoise(page);
  await page.waitForTimeout(600);
  await shot(page, "05-pasta-aberta.png");

  await page.locator(".link-row .icon-btn").first().click();
  await page.waitForSelector(".icon-menu__panel");
  await shot(page, "06-acoes-link.png");

  await browser.close();
  console.log("done");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
