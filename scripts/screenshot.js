const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const OUT = path.join(process.cwd(), "screenshots");
fs.mkdirSync(OUT, { recursive: true });
const BASE = "http://localhost:3000";

async function login(page, email, password) {
  // clear any existing session so /login doesn't redirect away
  await page.context().clearCookies();
  await page.goto(BASE + "/login", { waitUntil: "networkidle", timeout: 30000 });
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);
}

async function screenshot(page, name, url) {
  try {
    await page.goto(BASE + url, { waitUntil: "networkidle", timeout: 40000 });
    await page.screenshot({ path: path.join(OUT, name + ".png"), fullPage: true });
    console.log("OK  ", name);
  } catch (e) {
    console.log("FAIL", name, e.message);
  }
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  });

  // ---- single page for public + sequential role logins ----
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  // Public pages
  await screenshot(page, "01-home", "/");
  await screenshot(page, "02-products", "/products");
  await screenshot(page, "03-login", "/login");
  await screenshot(page, "04-register", "/register");
  await screenshot(page, "05-help", "/help/general/about");

  // Product detail: pick a real published product
  await page.goto(BASE + "/products", { waitUntil: "networkidle", timeout: 40000 });
  const prodLinks = await page.$$eval('a[href^="/products/"]', els =>
    els.map((e) => e.getAttribute("href")).filter(Boolean)
  );
  if (prodLinks.length > 0) {
    await screenshot(page, "06-product-detail", prodLinks[0]);
  }

  // Vendor page (public): pick a real approved vendor
  await page.goto(BASE + "/vendors", { waitUntil: "networkidle", timeout: 40000 });
  const vendLinks = await page.$$eval('a[href^="/vendors/"]', els =>
    els.map((e) => e.getAttribute("href")).filter(Boolean)
  );
  if (vendLinks.length > 0) {
    await screenshot(page, "07-vendor-page", vendLinks[0]);
  }

  // API health
  try {
    const res = await page.goto(BASE + "/api/health", { waitUntil: "networkidle", timeout: 40000 });
    const body = await res.text();
    await page.setContent(`<pre style="padding:2rem;font-family:monospace;white-space:pre-wrap">${body}</pre>`);
    await page.screenshot({ path: path.join(OUT, "08-api-health.png"), fullPage: true });
    console.log("OK  ", "08-api-health");
  } catch (e) {
    console.log("FAIL", "08-api-health", e.message);
  }

  // Buyer -> account pages
  await login(page, "buyer1@campusmart.edu", "buyer123");
  await screenshot(page, "09-account", "/account");
  await screenshot(page, "10-account-orders", "/account/orders");
  await screenshot(page, "11-account-wishlist", "/account/wishlist");

  // Vendor -> vendor pages
  await login(page, "vendor1@campusmart.edu", "vendor123");
  await screenshot(page, "12-vendor-dashboard", "/vendor/dashboard");
  await screenshot(page, "13-vendor-products", "/vendor/products");
  await screenshot(page, "14-vendor-orders", "/vendor/orders");

  // Admin -> admin pages
  await login(page, "admin@campusmart.edu", "admin123");
  await screenshot(page, "15-admin", "/admin");
  await screenshot(page, "16-admin-vendors", "/admin/vendors");
  await screenshot(page, "17-admin-reports", "/admin/reports");

  await browser.close();
  console.log("\nAll screenshots saved to", OUT);
}

main().catch((e) => { console.error(e); process.exit(1); });
