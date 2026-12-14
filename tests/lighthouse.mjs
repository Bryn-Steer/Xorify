// Lighthouse budgets (lab data, simulated mobile throttling). Each page runs three
// times and the median is compared with the budget, to smooth out runner noise.
// CI runners are slower and noisier than a laptop, so the performance floor here
// is deliberately below the 95 target; accessibility, best practices and SEO are strict.
import lighthouse from "lighthouse";
import puppeteer from "puppeteer-core";
import { startServer, chromePath } from "./server.mjs";

const PAGES = ["index.html", "service.html", "contact.html", "privacy.html"];
const RUNS = Number(process.env.LH_RUNS || 3);
const BUDGET = {
    performance: Number(process.env.LH_MIN_PERF || 85),
    accessibility: 100,
    "best-practices": 100,
    seo: 100,
    lcpMs: 2500,
    cls: 0.1,
    tbtMs: 300,
    bytes: 1.5 * 1024 * 1024
};

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const server = await startServer();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: "new", args: ["--no-sandbox"] });
const port = Number(new URL(browser.wsEndpoint()).port);
const failures = [];

for (const file of PAGES) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) {
        const { lhr } = await lighthouse(`${base}/${file}`, {
            port, output: "json", logLevel: "error",
            onlyCategories: ["performance", "accessibility", "best-practices", "seo"]
        });
        runs.push({
            performance: lhr.categories.performance.score * 100,
            accessibility: lhr.categories.accessibility.score * 100,
            "best-practices": lhr.categories["best-practices"].score * 100,
            seo: lhr.categories.seo.score * 100,
            lcpMs: lhr.audits["largest-contentful-paint"].numericValue,
            cls: lhr.audits["cumulative-layout-shift"].numericValue,
            tbtMs: lhr.audits["total-blocking-time"].numericValue,
            bytes: lhr.audits["total-byte-weight"].numericValue
        });
    }
    const m = Object.fromEntries(Object.keys(runs[0]).map((k) => [k, median(runs.map((r) => r[k]))]));
    console.log(`${file.padEnd(16)} perf ${m.performance}  a11y ${m.accessibility}  bp ${m["best-practices"]}  seo ${m.seo}  ` +
        `LCP ${(m.lcpMs / 1000).toFixed(2)}s  CLS ${m.cls.toFixed(3)}  TBT ${Math.round(m.tbtMs)}ms  ${Math.round(m.bytes / 1024)}KB`);
    for (const key of ["performance", "accessibility", "best-practices", "seo"]) {
        if (m[key] < BUDGET[key]) failures.push(`${file}: ${key} ${m[key]} < ${BUDGET[key]}`);
    }
    if (m.lcpMs > BUDGET.lcpMs) failures.push(`${file}: LCP ${Math.round(m.lcpMs)}ms > ${BUDGET.lcpMs}ms`);
    if (m.cls > BUDGET.cls) failures.push(`${file}: CLS ${m.cls.toFixed(3)} > ${BUDGET.cls}`);
    if (m.tbtMs > BUDGET.tbtMs) failures.push(`${file}: TBT ${Math.round(m.tbtMs)}ms > ${BUDGET.tbtMs}ms`);
    if (m.bytes > BUDGET.bytes) failures.push(`${file}: page weight ${Math.round(m.bytes / 1024)}KB > 1536KB`);
}

await browser.close();
server.close();
if (failures.length) {
    console.error("\nBudget failures:\n" + failures.map((f) => "  - " + f).join("\n"));
    process.exit(1);
}
console.log("Lighthouse budgets met.");
