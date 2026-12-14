#!/usr/bin/env python3
"""Static checks for the Xorify website. Uses the Python standard library only.

Run from anywhere:   python3 scripts/check_site.py
Exit code is 1 if any error is found, so it can gate CI.

Checks
  - every local link, image, script, stylesheet and CSS url() resolves to a file
  - every page has a doctype, <html lang>, a unique <title>, and a meta description
  - the viewport meta allows zooming (WCAG 1.4.4)
  - indexable pages have a www canonical URL and are listed in sitemap.xml;
    noindex pages are not
  - Google Analytics is only loaded through assets/js/analytics.js (consent + production-only)
  - no requests to Google Fonts (fonts are self-hosted)
  - links opening a new tab carry rel="noopener"
  - every <img> has an alt attribute
  - JSON-LD blocks, vercel.json and sitemap.xml parse
  - no Sass sources or source maps exist (styles.css is the single source of truth)
"""
import glob
import json
import os
import re
import sys
import urllib.parse
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://www.xorify.com/"
errors, warnings = [], []


def err(page, msg):
    errors.append(f"{page}: {msg}")


def warn(page, msg):
    warnings.append(f"{page}: {msg}")


def read(path):
    with open(path, encoding="utf-8", errors="replace") as f:
        return f.read()


def strip_comments(text, css=False):
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    if css:
        text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    return text


def local_target(base_dir, ref):
    ref = ref.split("#")[0].split("?")[0]
    if not ref or ref.startswith(("http:", "https:", "//", "mailto:", "tel:", "javascript:", "data:", "#")):
        return None
    path = urllib.parse.unquote(ref)
    path = os.path.join(ROOT, path.lstrip("/")) if path.startswith("/") else os.path.join(base_dir, path)
    return os.path.normpath(path)


pages = sorted(glob.glob(os.path.join(ROOT, "*.html")))
titles = {}

# sitemap
sitemap_urls = set()
try:
    tree = ET.parse(os.path.join(ROOT, "sitemap.xml"))
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    sitemap_urls = {loc.text.strip() for loc in tree.getroot().findall("s:url/s:loc", ns)}
except (OSError, ET.ParseError) as e:
    err("sitemap.xml", f"cannot parse: {e}")

for loc in sitemap_urls:
    rel = loc[len(SITE):] if loc.startswith(SITE) else None
    if rel is None:
        err("sitemap.xml", f"URL not on {SITE}: {loc}")
    elif not os.path.exists(os.path.join(ROOT, rel or "index.html")):
        err("sitemap.xml", f"lists a page that does not exist: {loc}")

try:
    json.loads(read(os.path.join(ROOT, "vercel.json")))
except (OSError, ValueError) as e:
    err("vercel.json", f"invalid JSON: {e}")

for path in pages:
    name = os.path.basename(path)
    raw = read(path)
    html = strip_comments(raw)

    if not re.match(r"\s*<!DOCTYPE html>", raw, re.I):
        err(name, "missing <!DOCTYPE html>")
    if not re.search(r"<html[^>]*\slang=\"[a-zA-Z-]+\"", html):
        err(name, "missing <html lang>")

    m = re.search(r"<title>\s*(.*?)\s*</title>", html, re.S)
    if not m or not m.group(1).strip():
        err(name, "missing <title>")
    else:
        titles.setdefault(m.group(1).strip(), []).append(name)

    robots = re.search(r'<meta\s+name="robots"\s+content="([^"]*)"', html, re.S)
    noindex = bool(robots and "noindex" in robots.group(1))

    d = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', html, re.S)
    if not d or (not noindex and len(d.group(1).strip()) < 50):
        err(name, "missing or very short meta description")
    elif re.search(r"Davies|HTML template", d.group(1)):
        err(name, "meta description is template placeholder text")

    vp = re.search(r'<meta\s+name="viewport"\s+content="([^"]*)"', html)
    if not vp:
        err(name, "missing viewport meta")
    elif re.search(r"maximum-scale=1(\.0)?\b|user-scalable=no", vp.group(1)):
        err(name, "viewport blocks zooming")

    url = SITE if name == "index.html" else SITE + name
    canon = re.search(r'<link\s+rel="canonical"\s+href="([^"]*)"', html, re.S)
    if noindex:
        if url in sitemap_urls:
            err(name, "noindex page is listed in sitemap.xml")
    else:
        if not canon:
            err(name, "indexable page has no canonical URL")
        elif canon.group(1) != url:
            err(name, f"canonical is {canon.group(1)}, expected {url}")
        if url not in sitemap_urls:
            err(name, "indexable page missing from sitemap.xml")
        if 'property="og:title"' not in html:
            warn(name, "no Open Graph tags")

    if re.search(r"<<[a-zA-Z]", html):
        err(name, "stray '<' before a tag (renders as visible text)")
    if re.search(r"googletagmanager\.com/gtag/js|gtag\('config'", html):
        err(name, "loads Google Analytics directly; use assets/js/analytics.js")
    if re.search(r"fonts\.(googleapis|gstatic)\.com", html):
        err(name, "requests Google Fonts; fonts are self-hosted in assets/fonts")

    for tag in re.findall(r"<a\b[^>]*target=\"_blank\"[^>]*>", html):
        if "noopener" not in tag:
            err(name, f"target=_blank without rel=noopener: {tag[:80]}")
    for tag in re.findall(r"<img\b[^>]*>", html):
        if not re.search(r"\salt=", tag):
            err(name, f"<img> without alt attribute: {tag[:80]}")

    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
        try:
            json.loads(block)
        except ValueError as e:
            err(name, f"invalid JSON-LD: {e}")

    base = os.path.dirname(path)
    for ref in re.findall(r'(?:href|src|poster)="([^"]*)"', html):
        target = local_target(base, ref)
        if target and not os.path.exists(target):
            err(name, f"broken local reference: {ref}")

for t, names in titles.items():
    if len(names) > 1:
        warn(", ".join(names), f"share the title '{t}'")

for css in glob.glob(os.path.join(ROOT, "assets", "**", "*.css"), recursive=True):
    text = strip_comments(read(css), css=True)
    for ref in re.findall(r"url\(\s*['\"]?([^'\")]+)", text):
        target = local_target(os.path.dirname(css), ref)
        if target and not os.path.exists(target):
            err(os.path.relpath(css, ROOT), f"broken url(): {ref}")
    if re.search(r"fonts\.(googleapis|gstatic)\.com", text):
        err(os.path.relpath(css, ROOT), "requests Google Fonts")

# styles.css is edited directly. Sass sources were retired because compiling the
# outdated copies overwrote production styles; block their return.
for stray in glob.glob(os.path.join(ROOT, "**", "*.scss"), recursive=True) + glob.glob(os.path.join(ROOT, "assets", "css", "*.map")):
    if "node_modules" not in stray:
        err(os.path.relpath(stray, ROOT), "Sass/source-map file found; edit assets/css/styles.css directly")

for w in warnings:
    print("warning:", w)
for e in errors:
    print("ERROR:  ", e)
print(f"\n{len(pages)} pages checked: {len(errors)} errors, {len(warnings)} warnings")
sys.exit(1 if errors else 0)
