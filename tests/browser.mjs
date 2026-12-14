// Browser checks for every page at mobile and desktop widths, with the production
// Content-Security-Policy enforced:
//   - no JavaScript errors and no CSP violations
//   - axe-core: no WCAG 2.2 A/AA violations (run with reduced motion so content is static)
//   - no horizontal overflow (responsive layout)
//   - one <h1>, a title, a meta description, lang="en-GB"; canonical unless noindex
//   - no request to Google Analytics before consent, and never off the production host
//   - focusable role="button" elements, skip link first in tab order
//   - enquiry form flow against a mocked endpoint (nothing is sent anywhere)
import fs from "node:fs";
import puppeteer from "puppeteer-core";
import { startServer, chromePath, sitePages } from "./server.mjs";

const AXE = fs.readFileSync(new URL("./node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const VIEWPORTS = [
    { name: "mobile", width: 390, height: 844, isMobile: true, hasTouch: true },
    { name: "desktop", width: 1440, height: 900 }
];
const failures = [];
const fail = (page, vp, msg) => failures.push(`${page} [${vp}] ${msg}`);

const server = await startServer();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: "new", args: ["--no-sandbox"] });

async function newPage(vp, { reduceMotion = true } = {}) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport(vp);
    if (reduceMotion) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    const log = { errors: [], csp: [], thirdParty: [] };
    page.on("pageerror", (e) => log.errors.push(e.message));
    page.on("console", (m) => {
        if (m.type() !== "error") return;
        const text = m.text();
        if (/Content Security Policy/i.test(text)) log.csp.push(text);
        else if (!/Failed to load resource/.test(text)) log.errors.push(text);
    });
    await page.setRequestInterception(true);
    page.on("request", (r) => {
        const url = r.url();
        if (/google-analytics|googletagmanager/.test(url)) log.thirdParty.push(url);
        if (url.startsWith(base) || url.startsWith("data:")) return r.continue();
        if (url.includes("workers.dev")) {
            return r.respond({ status: 200, contentType: "application/json",
                headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ success: true, message: "Thanks (test)" }) });
        }
        return r.abort();
    });
    await page.evaluateOnNewDocument(() => {
        window.__csp = [];
        document.addEventListener("securitypolicyviolation", (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
    });
    return { ctx, page, log };
}

for (const file of sitePages()) {
    for (const vp of VIEWPORTS) {
        const { ctx, page, log } = await newPage(vp);
        await page.goto(`${base}/${file}`, { waitUntil: "networkidle0", timeout: 60000 });
        await new Promise((r) => setTimeout(r, 500));

        const info = await page.evaluate(() => {
            const robots = document.querySelector('meta[name="robots"]')?.content || "";
            return {
                lang: document.documentElement.lang,
                title: document.title.trim(),
                description: document.querySelector('meta[name="description"]')?.content?.trim() || "",
                canonical: document.querySelector('link[rel="canonical"]')?.href || "",
                noindex: /noindex/.test(robots),
                h1: document.querySelectorAll("h1").length,
                overflow: document.documentElement.scrollWidth - window.innerWidth,
                unfocusableButtons: [...document.querySelectorAll('[role="button"]:not(button):not(a[href]):not([aria-disabled="true"])')]
                    .filter((el) => el.tabIndex < 0).length,
                csp: window.__csp
            };
        });
        if (info.lang !== "en-GB") fail(file, vp.name, `lang is "${info.lang}"`);
        if (!info.title) fail(file, vp.name, "missing <title>");
        if (info.description.length < 50) fail(file, vp.name, "meta description missing or short");
        if (!info.noindex && !info.canonical.startsWith("https://www.xorify.com/")) fail(file, vp.name, "missing www canonical");
        if (info.h1 !== 1) fail(file, vp.name, `${info.h1} <h1> elements (expected 1)`);
        if (info.overflow > 1) fail(file, vp.name, `horizontal overflow of ${info.overflow}px`);
        if (info.unfocusableButtons) fail(file, vp.name, `${info.unfocusableButtons} role="button" elements not keyboard focusable`);
        if (info.csp.length || log.csp.length) fail(file, vp.name, `CSP violations: ${[...info.csp, ...log.csp].join("; ")}`);
        if (log.errors.length) fail(file, vp.name, `JavaScript errors: ${log.errors.join("; ")}`);
        if (log.thirdParty.length) fail(file, vp.name, `analytics requested without consent: ${log.thirdParty[0]}`);

        await page.evaluate(AXE);
        const axe = await page.evaluate(() =>
            axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } }));
        for (const v of axe.violations) {
            fail(file, vp.name, `axe ${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(", ")}`);
        }

        // Skip link is the first thing a keyboard user reaches (desktop only).
        if (vp.name === "desktop") {
            await page.keyboard.press("Tab");
            const first = await page.evaluate(() => document.activeElement?.className || "");
            if (!/skip-link/.test(first)) fail(file, vp.name, `first Tab stop is "${first}", expected the skip link`);
        }
        await ctx.close();
    }
}

// Consent: accepting on a non-production host must still not load Google Analytics.
{
    const { ctx, page, log } = await newPage(VIEWPORTS[1]);
    await page.goto(`${base}/index.html`, { waitUntil: "networkidle0" });
    const banner = await page.$('.xc-banner button[data-choice="granted"]');
    if (!banner) fail("index.html", "consent", "cookie banner not shown on first visit");
    else {
        await banner.click();
        await new Promise((r) => setTimeout(r, 500));
        if (log.thirdParty.length) fail("index.html", "consent", "Google Analytics loaded on a non-production host");
        const stored = await page.evaluate(() => localStorage.getItem("xorify-analytics-consent"));
        if (stored !== "granted") fail("index.html", "consent", `choice not stored (got ${stored})`);
    }
    await ctx.close();
}

// Enquiry form: validation errors, then a single successful submission to a mocked endpoint.
for (const file of ["contact.html", "index.html"]) {
    const { ctx, page } = await newPage(VIEWPORTS[1]);
    let posts = 0;
    page.on("request", (r) => { if (r.url().includes("workers.dev") && r.method() === "POST") posts++; });
    await page.goto(`${base}/${file}`, { waitUntil: "networkidle0" });
    const F = "form[data-ajax-form]";
    await page.$eval(`${F} button[type=submit]`, (b) => b.click());
    const errors = await page.$$eval(`${F} .form-error`, (els) => els.length);
    const focusInvalid = await page.evaluate(() => document.activeElement?.getAttribute("aria-invalid"));
    if (!errors) fail(file, "form", "no field errors shown for an empty submission");
    if (focusInvalid !== "true") fail(file, "form", "focus did not move to the first invalid field");
    if (posts) fail(file, "form", "empty form was sent");
    await page.$eval(F, (f) => {
        f.querySelector("[name=name]").value = "Automated test";
        f.querySelector("[name=email]").value = "test@example.com";
        f.querySelector("[name=phone]").value = "07000000000";
        const select = f.querySelector("select");
        if (select) select.selectedIndex = 1;
        f.querySelector("[name=message]").value = "Automated test against a mocked endpoint";
        f.querySelector("button[type=submit]").click();
        f.querySelector("button[type=submit]").click();
    });
    await new Promise((r) => setTimeout(r, 1000));
    const status = await page.$eval(`${F} [role=status]`, (e) => e.className);
    if (!/is-success/.test(status)) fail(file, "form", `success state not shown (${status})`);
    if (posts !== 1) fail(file, "form", `expected exactly 1 submission, got ${posts}`);
    await ctx.close();
}

await browser.close();
server.close();

if (failures.length) {
    console.error(`\n${failures.length} problem(s):\n` + failures.map((f) => "  - " + f).join("\n"));
    process.exit(1);
}
console.log(`Browser checks passed: ${sitePages().length} pages x ${VIEWPORTS.length} viewports, consent and form flows.`);
