// Form acceptance tests (Playwright).
// Usage: SITE_PASSWORD=… node scripts/check-forms.mjs [base]
import { chromium } from "playwright-core";

const base = process.argv[2] || "http://127.0.0.1:3020";
const pw = process.env.SITE_PASSWORD || "";
const ctx = { httpCredentials: pw ? { username: "niramay", password: pw } : undefined };
const results = [];
const ok = (name, cond, extra = "") => results.push(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " — " + extra : ""}`);

const browser = await chromium.launch();
const context = await browser.newContext(ctx);
const page = await context.newPage();
page.on("pageerror", (e) => results.push(`PAGEERROR ${e.message}`));

// window.open("https://wa.me/…") surfaces as a context "page" event.
const popupFor = (action, timeout = 8000) =>
  Promise.all([
    context.waitForEvent("page", { timeout }).catch(() => null),
    action(),
  ]).then(([p]) => p);

// --- appointment form: empty submit ---
await page.goto(`${base}/contact/#book`, { waitUntil: "networkidle" });
await page.fill("#f-name", "");
await page.click("button[type=submit]");
await page.waitForTimeout(1200);
ok("empty submit -> error summary", await page.locator("div[role=alert] p.font-semibold, [role=alert]").first().isVisible().catch(() => false));
const focused = await page.evaluate(() => document.activeElement?.textContent?.slice(0, 40));
ok("focus moved to summary", /fix the following/i.test(focused || ""), focused);

// --- invalid mobile ---
await page.fill("#f-name", "Test Patient");
await page.fill("#f-phone", "12345");
await page.fill("#f-ageValue", "40");
await page.selectOption("#f-reason", "Diabetes");
await page.check("#f-consent");
await page.click("button[type=submit]");
await page.waitForTimeout(1200);
ok("invalid mobile shows phone error", await page.locator("text=valid 10-digit mobile").count() > 0);

// --- age 12 without guardian blocked ---
await page.fill("#f-phone", "8459141584");
await page.fill("#f-ageValue", "12");
await page.click("button[type=submit]");
await page.waitForTimeout(1200);
ok("under-18 without guardian blocked", await page.locator("text=parent or guardian").first().isVisible().catch(() => false));

// --- tick guardian -> guardian name required ---
await page.check("#f-guardian");
await page.click("button[type=submit]");
await page.waitForTimeout(1200);
ok("guardian name required", await page.locator("#f-guardianName").isVisible().catch(() => false));
await page.fill("#f-guardianName", "Test Parent");
const popup = await popupFor(() => page.click("button[type=submit]"));
await page.waitForTimeout(800);
// wa.me 302s to api.whatsapp.com/send — accept either host for the popup.
const waUrl = popup ? popup.url() : "";
ok("valid submit opens WhatsApp", /wa\.me\/918459141584|api\.whatsapp\.com\/send.*phone=918459141584/.test(waUrl), waUrl.slice(0, 90));
if (popup) await popup.close().catch(() => {});
ok("sent panel shown", await page.locator("text=Your message is ready in WhatsApp").isVisible().catch(() => false));
ok("stayed on /contact/", page.url().includes("/contact/"), page.url().slice(0, 80));
const againHref = await page.locator("text=Open WhatsApp again").getAttribute("href").catch(() => "");
ok("wa link is wa.me/918459141584", (againHref || "").startsWith("https://wa.me/918459141584?text="), (againHref || "").slice(0, 60));
const msg = decodeURIComponent((againHref || "").split("text=")[1] || "");
for (const line of [
  "*Patient's full name:* Test Patient",
  "*Mobile number:* +918459141584",
  "*Patient's age:* 12 years",
  "*Reason for visit:* Diabetes",
  "*Preferred date:* Flexible",
  "*I am a parent or guardian booking for a patient under 18:* Yes",
  "*Parent or guardian's name:* Test Parent",
  "I agree to be contacted about this appointment.",
  "Sent from www.niramayclinics.com",
]) ok(`message line: ${line.slice(0, 45)}`, msg.includes(line), msg.split("\n").find((l) => l.startsWith("*" + line.slice(1, 20))) || "");
// "Edit details" restores the form with values intact
await page.click("text=Edit details");
await page.waitForTimeout(500);
ok("edit brings form back filled", (await page.inputValue("#f-name")) === "Test Patient");
ok("submit button back", await page.locator("button[type=submit]").isVisible().catch(() => false));

// --- Sunday note + refusal ---
await page.goto(`${base}/contact/#book`, { waitUntil: "networkidle" });
const nextSunday = new Date();
nextSunday.setDate(nextSunday.getDate() + ((7 - nextSunday.getDay()) % 7 || 7));
const sunIso = nextSunday.toISOString().slice(0, 10);
await page.fill("#f-date", sunIso);
await page.waitForTimeout(500);
const dateVal = await page.inputValue("#f-date");
ok("Sunday note shown", await page.locator("text=closed on Sundays").count() > 0, sunIso + " set:" + dateVal);
await page.fill("#f-name", "Test Patient");
await page.fill("#f-phone", "8459141584");
await page.fill("#f-ageValue", "30");
await page.selectOption("#f-reason", "Diabetes");
await page.check("#f-consent");
const sunPopup = await popupFor(() => page.click("button[type=submit]"), 3000);
await page.waitForTimeout(800);
ok(
  "Sunday refused by validation",
  (await page.locator("text=does not consult on Sundays").count()) > 0 && !sunPopup
);
if (sunPopup) await sunPopup.close().catch(() => {});

// --- prefill ---
await page.goto(`${base}/diabetes/type-2-diabetes/`, { waitUntil: "networkidle" });
const href = await page.locator('a[href*="/contact/?"], a[href*="/contact?"]').first().getAttribute("href").catch(() => null);
ok("book link carries context", !!href && href.includes("doctor=dr-ajay"), href || "none");
if (href) {
  await page.goto(`${base}${href}`, { waitUntil: "networkidle" });
  const doc = await page.inputValue("#f-doctor");
  const reason = await page.inputValue("#f-reason");
  ok("form prefilled", doc === "dr-ajay" && reason === "Diabetes", `${doc}/${reason}`);
}

// --- honeypot: fill hidden field -> silently ignored (no popup, no panel) ---
await page.goto(`${base}/contact/#book`, { waitUntil: "networkidle" });
await page.evaluate(() => { document.querySelector("[name=company]").value = "spammy"; });
await page.fill("#f-name", "Bot Spam");
await page.fill("#f-phone", "8459141584");
await page.fill("#f-ageValue", "30");
await page.selectOption("#f-reason", "Diabetes");
await page.check("#f-consent");
const hpPopup = await popupFor(() => page.click("button[type=submit]"), 3000);
await page.waitForTimeout(800);
const hpPanel = await page.locator("text=Your message is ready in WhatsApp").isVisible().catch(() => false);
ok("honeypot -> silently ignored", !hpPopup && !hpPanel && page.url().includes("/contact/"), page.url());
if (hpPopup) await hpPopup.close().catch(() => {});

// --- workshop form ---
await page.goto(`${base}/blooming-buds/workshops/`, { waitUntil: "networkidle" });
ok("workshop form present", await page.locator("#w-organisation").isVisible().catch(() => false));
await page.click("button[type=submit]");
await page.waitForTimeout(1200);
ok("workshop empty -> errors", await page.locator("[role=alert]").first().isVisible().catch(() => false));
await page.fill("#w-organisation", "Test School");
await page.selectOption("#w-audience", "Students");
await page.check('input[value="Bullying"]');
await page.selectOption("#w-language", "English");
await page.fill("#w-contactName", "Test Teacher");
await page.fill("#w-phone", "9021351693");
await page.fill("#w-email", "test@example.com");
await page.check("#w-consent");
await page.click("button[type=submit]");
await page.waitForURL(/thank-you.*workshop/, { timeout: 15000 }).catch(() => {});
ok("workshop -> thank-you?type=workshop", /type=workshop/.test(page.url()), page.url());
ok("workshop thank-you copy", await page.locator("text=2 working days").isVisible().catch(() => false));

// --- workshop failure path needs RESEND off; appointment has no send path ---
results.push("NOTE workshop failure-state test needs RESEND_API_KEY unset AND FORM_TEST_MODE unset — manual");

console.log(results.join("\n"));
await browser.close();
