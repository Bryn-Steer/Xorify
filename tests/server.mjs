// Minimal static server for tests: serves the repository root with the same
// Content-Security-Policy and security headers as vercel.json, so CSP is enforced.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const TYPES = {
    ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
    ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif",
    ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".ico": "image/x-icon",
    ".pdf": "application/pdf", ".xml": "application/xml", ".txt": "text/plain"
};

export function vercelHeaders() {
    const config = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));
    const rule = config.headers.find((h) => h.source === "/(.*)");
    return Object.fromEntries(rule.headers.map((h) => [h.key, h.value]));
}

export function startServer(port = 0) {
    const headers = vercelHeaders();
    const server = http.createServer((req, res) => {
        let urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
        if (urlPath.endsWith("/")) urlPath += "index.html";
        const file = path.join(ROOT, urlPath);
        if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
            res.writeHead(404, { "Content-Type": "text/html; charset=utf-8", ...headers });
            return res.end(fs.readFileSync(path.join(ROOT, "404.html")));
        }
        const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
        // Compress text like Vercel does, so transfer sizes match production.
        const compressible = /^(text\/|application\/(json|xml)|image\/svg)/.test(type);
        if (compressible && /\bgzip\b/.test(req.headers["accept-encoding"] || "")) {
            res.writeHead(200, { "Content-Type": type, "Content-Encoding": "gzip", Vary: "Accept-Encoding", ...headers });
            return fs.createReadStream(file).pipe(zlib.createGzip()).pipe(res);
        }
        res.writeHead(200, { "Content-Type": type, ...headers });
        fs.createReadStream(file).pipe(res);
    });
    return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve(server)));
}

export function chromePath() {
    const candidates = [
        process.env.CHROME_PATH,
        "/usr/bin/google-chrome",
        "/usr/bin/google-chrome-stable",
        "/usr/bin/chromium-browser",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    ].filter(Boolean);
    const found = candidates.find((p) => fs.existsSync(p));
    if (!found) throw new Error("Chrome not found. Set CHROME_PATH.");
    return found;
}

export function sitePages() {
    return fs.readdirSync(ROOT).filter((f) => f.endsWith(".html")).sort();
}
