#!/usr/bin/env python3
"""Build the Xorify website.

Source pages live in scripts/site/pages/*.html. Each starts with a JSON front-matter
comment and contains only the page's <main> content. This script wraps every page in
the shared head, header and footer, expands a few placeholders, and writes the
finished HTML to the project root, where it is served as static files.

    python3 scripts/build.py

No third-party packages. Re-run after editing any source page; commit the output.
"""
import html
import json
import os
import re
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "scripts", "site")
SITE = "https://www.xorify.com/"
FORM_ACTION = "https://xorifybrevo.brynsteer.workers.dev/"
CONSENT_VERSION = "2026-12-14"
EMAIL = "info@xorify.com"
PHONE = "+44 7306 123481"
PHONE_HREF = "+447306123481"
TODAY = date(2026, 12, 14).isoformat()
esc = html.escape

# --------------------------------------------------------------------------- data

SERVICES = [
    ("websites", "Websites", "Bespoke, hand-built websites that load fast, read clearly and turn visits into enquiries."),
    ("local-seo", "Search and local visibility", "Local SEO, Google Business Profile and structured data, so you appear where customers choose."),
    ("content", "Content and photography", "Photography, short video and copy that show the real business, made for the channels you use."),
    ("paid-media", "Paid media", "Google and Meta campaigns tied to landing pages and tracking that tell you what each enquiry cost."),
    ("automation", "AI and automation", "Practical automation for enquiries, follow-up and admin, with a person approving anything that matters."),
]

# Only facts that can be checked against the delivered work. See scripts/site/README.md.
CASES = {
    "carrington": dict(name="Carrington RUFC", sector="Community sport", place="Carrington, Manchester",
        status="Live", url="https://www.carringtonrugby.com/",
        line="A rugby club website rebuilt to a measurable standard: accessible, fast and private by default.",
        panel=("Rebuilt to<br><em>measurable</em><br>standards", "type-panel--forest")),
    "blackstar": dict(name="Blackstar Security", sector="Security services", place="Manchester",
        status="Launch in preparation", url=None, img="blackstar",
        alt="Blackstar Security website shown on desktop, tablet and phone, with the headline A Better Way to Protect Your Venue",
        line="Positioning a licensed security firm as the premium choice for venues, events and businesses."),
    "mulino": dict(name="Mulino", sector="Restaurant", place="Manchester", status="Live",
        url="https://www.mulinomanchester.co.uk/", img="mulino",
        alt="Mulino restaurant website on laptop, tablet and phone: Neapolitan pizza, cicchetti and fresh pasta, with a Book a table button",
        line="An immersive restaurant website with menus, galleries and reservations, plus local search work."),
    "145": dict(name="One Four Five", sector="Café", place="Urmston", status="Live",
        url="https://onefourfiveurmston.co.uk/", img="onefourfive",
        alt="One Four Five café website on laptop, tablet and phone with the line Good food brings people together",
        line="A warm café website with local search set-up and online table booking."),
    "mobile-tyres": dict(name="Mobile Tyres 24/7", sector="Automotive services", place="Manchester and Salford",
        status="Platform built", url=None, img="mobiletyres",
        alt="Mobile Tyres 24/7 website on laptop, tablet and phone with the headline Tyre Trouble Shouldn't Take Your Day With It",
        line="A mobile tyre-fitting website and booking platform that gets drivers to the right tyre fast."),
    "decent": dict(name="Decent", sector="Fashion", place="UK", status="Site built",
        url=None, img="decent",
        alt="Decent clothing website on laptop, tablet and phone with the poster headline Clothing for a more interesting tomorrow",
        line="A brand-led fashion site built on poster-scale typography and imagery."),
    "gleam-team": dict(name="Gleam Team", sector="Cleaning services", place="Greater Manchester",
        status="Pre-launch", url=None,
        line="A pre-launch cleaning brand with a waiting list, clear service pages and an on-site assistant.",
        panel=("Built to<br><em>launch</em><br>with demand", "type-panel--teal")),
}

NAV = [("service.html", "Services", "services"), ("work.html", "Work", "work"), ("pricing.html", "Pricing", "pricing"),
       ("about.html", "About", "about"), ("insights.html", "Insights", "insights")]

# --------------------------------------------------------------------------- partials


def crumbs(items):
    if not items:
        return ""
    lis = []
    for i, (label, href) in enumerate(items):
        if i == len(items) - 1:
            lis.append(f'<li><span aria-current="page">{esc(label)}</span></li>')
        else:
            lis.append(f'<li><a href="{href}">{esc(label)}</a></li>')
    return f'<nav class="crumbs" aria-label="Breadcrumb"><ol>{"".join(lis)}</ol></nav>'


def case_card(slug, heading="h3", eager=False):
    c = CASES[slug]
    if c.get("img"):
        load = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
        fig = (f'<img src="assets/images/work/{c["img"]}-640.webp" '
               f'srcset="assets/images/work/{c["img"]}-640.webp 640w, assets/images/work/{c["img"]}.webp 1000w" '
               f'sizes="(min-width: 900px) 46vw, 92vw" width="1000" height="625" alt="{esc(c["alt"])}" {load}>')
    else:
        text, cls = c["panel"]
        fig = (f'<div class="type-panel {cls}" aria-hidden="true"><span class="s">{esc(c["sector"])}</span>'
               f'<span class="t">{text}</span><span class="s">{esc(c["name"])}</span></div>')
    pending = "" if c["status"] == "Live" else " status--pending"
    return (f'<a class="case-card" href="case-{slug}.html"><figure>{fig}</figure>'
            f'<div class="meta"><span>{esc(c["sector"])} · {esc(c["place"])}</span>'
            f'<span class="status{pending}">{esc(c["status"])}</span></div>'
            f'<{heading}>{esc(c["name"])}</{heading}><p>{esc(c["line"])}</p></a>')


def cases(arg):
    slugs = [s.strip() for s in arg.split(",") if s.strip()]
    return '<div class="work-grid">' + "".join(case_card(s, eager=False) for s in slugs) + "</div>"


def service_rows(arg=""):
    lis = []
    for i, (slug, name, line) in enumerate(SERVICES, 1):
        if slug == arg:
            continue
        lis.append(f'<li><span class="num">0{i}</span><h3><a href="{slug}.html">{esc(name)}</a></h3>'
                   f'<div><p>{esc(line)}</p><a class="arrow-link" href="{slug}.html">'
                   f'<span>{esc(name)}<span class="visually-hidden">: how it works</span></span></a></div></li>')
    return '<ol class="rows">' + "".join(lis) + "</ol>"


SERVICE_OPTIONS = ["A new website", "Search and local visibility", "Content and photography", "Paid media",
                   "AI and automation", "Monthly growth support", "Not sure yet"]


def contact_form(arg):
    name = arg.strip() or "contact"
    fid = re.sub(r"[^a-z0-9]", "", name)
    opts = "".join(f"<option>{esc(o)}</option>" for o in SERVICE_OPTIONS)
    return f'''<form id="enquiry-{fid}" class="form" action="{FORM_ACTION}" method="POST" data-ajax-form data-form-name="{esc(name)}">
<input type="hidden" name="consent_version" value="{CONSENT_VERSION}">
<input type="hidden" name="subject" value="New Xorify website enquiry">
<input type="checkbox" name="botcheck" class="hp" tabindex="-1" aria-hidden="true">
<div class="row">
<div class="field"><label for="{fid}-name">Your name</label><input id="{fid}-name" type="text" name="name" required autocomplete="name" maxlength="200"></div>
<div class="field"><label for="{fid}-email">Email</label><input id="{fid}-email" type="email" name="email" required autocomplete="email" maxlength="254"></div>
</div>
<div class="row">
<div class="field"><label for="{fid}-phone">Phone <span class="muted">(optional)</span></label><input id="{fid}-phone" type="tel" name="phone" autocomplete="tel" maxlength="40" pattern="[0-9+()\\-.\\s]{{6,40}}"></div>
<div class="field"><label for="{fid}-service">What do you need?</label><select id="{fid}-service" name="service_required"><option value="">Choose one (optional)</option>{opts}</select></div>
</div>
<div class="field"><label for="{fid}-business">Business name <span class="muted">(optional)</span></label><input id="{fid}-business" type="text" name="business_name" autocomplete="organization" maxlength="200"></div>
<div class="field"><label for="{fid}-message">What would you like to change?</label><p class="hint" id="{fid}-message-hint">A few lines is plenty: what the business does, what is not working and any deadline.</p><textarea id="{fid}-message" name="message" required maxlength="5000" aria-describedby="{fid}-message-hint"></textarea></div>
<p class="small">We use these details only to reply to your enquiry. See the <a href="privacy.html">privacy policy</a>.</p>
<div class="actions"><button type="submit" class="btn btn--accent" data-track-cta>Send enquiry</button></div>
<div role="status" aria-live="polite" class="form-status"></div>
</form>'''


def tiers(arg=""):
    compact = arg.strip() == "compact"

    def scope(groups):
        if compact:
            return ""
        out = ['<details class="scope"><summary>Full scope</summary>']
        for h, items in groups:
            out.append(f"<h4>{esc(h)}</h4><ul>" + "".join(f"<li>{esc(i)}</li>" for i in items) + "</ul>")
        return "".join(out) + "</details>"

    web = scope([("Plan", ["Business, audience and goal review", "Page structure and customer journey", "Calls to action and enquiry routes"]),
                 ("Design and build", ["Desktop and mobile design", "Responsive, hand-written front end", "Enquiry forms with spam protection", "Performance, accessibility and usability checks"]),
                 ("Launch", ["On-page search set-up and structured data", "Consent-based analytics where needed", "Testing and launch support"])])
    vis = scope([("Content and brand", ["Monthly content plan tied to what you sell", "Photography and filming where agreed", "Short video, stills and campaign creative", "Formatting for the social channels you use"]),
                 ("Discovery", ["Website search improvements", "Google Business Profile and local search", "Service and location content where needed", "Structured business information for search and AI answers"]),
                 ("Conversion", ["Landing page and enquiry journey improvements", "Email follow-up where relevant", "Advertising creative and campaign preparation where agreed", "Monthly review of enquiries and what produced them"])])
    auto = scope([("Identify", ["Review of systems and repeated tasks", "Delays, hand-offs and information flow", "Priorities by value, effort and risk"]),
                  ("Connect", ["Email, calendar, CRM, forms and documents", "Approved API integrations", "Reusable procedures and AI-assisted steps"]),
                  ("Control", ["Human approval for important actions", "Alerts, summaries and visibility", "Documentation, permissions and ownership", "Testing, monitoring and improvement"])])
    return f'''<div class="tiers">
<article class="tier"><p class="eyebrow">One-off project</p><h3>Website</h3>
<p class="price"><b>£995</b><span>one-off</span></p>
<p class="for">For businesses that need a better place to send customers.</p>
<ul><li>Bespoke design for desktop and mobile</li><li>Hand-built, fast and accessible</li><li>Clear enquiry routes and forms</li><li>Search foundations and launch support</li></ul>
{web}<a class="btn btn--ghost" href="contact.html?service=website" data-track-cta>Discuss a website</a></article>
<article class="tier tier--feature"><p class="eyebrow">Monthly</p><h3>Visibility</h3>
<p class="price"><b>£695</b><span>per month</span></p>
<p class="for">For businesses that need steady attention, trust and enquiries.</p>
<ul><li>Content planning and production</li><li>Local search and Google Business Profile</li><li>Website and enquiry improvements</li><li>Monthly measurement and review</li></ul>
{vis}<a class="btn" href="contact.html?service=visibility" data-track-cta>Talk about visibility</a></article>
<article class="tier"><p class="eyebrow">Monthly</p><h3>AI automation</h3>
<p class="price"><b>£895</b><span>per month</span></p>
<p class="for">For businesses losing time to repeated admin and manual follow-up.</p>
<ul><li>Systems review and workflow mapping</li><li>Automations and integrations</li><li>Human approval built in</li><li>Monitoring and ongoing improvement</li></ul>
{auto}<a class="btn btn--ghost" href="contact.html?service=automation" data-track-cta>Review your systems</a></article>
</div>'''


SELFCHECK = [
    ("Findability", "Customers struggle to find us online.", "People searching for what we do are more likely to find competitors."),
    ("First impression", "Our online presence undersells the business.", "The website, photos or profiles don't reflect what customers actually get."),
    ("Consistency", "Marketing only happens when someone remembers.", "Posts, updates and campaigns stop whenever we get busy."),
    ("Trust", "Customers can't quickly see why to choose us.", "Reviews, examples of our work and expertise are hard to find."),
    ("Conversion", "We get attention, but too few enquiries.", "People visit or follow us, but not enough take the next step."),
    ("Measurement", "We can't say where enquiries come from.", "We make marketing decisions without knowing what works."),
]


def selfcheck(arg=""):
    items = "".join(
        f'<li><label><input type="checkbox" name="sc{i}"><span><b>{esc(s)}</b><span>{esc(d)}</span></span></label></li>'
        for i, (k, s, d) in enumerate(SELFCHECK, 1))
    return f'''<form id="selfcheck" class="tool" aria-labelledby="selfcheck-title">
<h3 id="selfcheck-title" class="h-md mb-3">Tick what is true today</h3>
<p class="muted">Only tick a statement if it genuinely describes the business now, not because it could be better.</p>
<ul class="checks mt-3">{items}</ul>
<div class="actions mt-4"><button type="submit" class="btn btn--accent">See my result</button></div>
<div id="selfcheck-result" class="result" hidden tabindex="-1" aria-live="polite"><p class="h-md" id="sc-title"></p><p id="sc-body"></p>
<p><a href="business_visibility_health_check.html">Take the full health check</a> or <a href="contact.html">ask us to look</a>.</p></div>
</form>'''


def breakeven(arg=""):
    return '''<form id="breakeven" class="tool" novalidate aria-labelledby="breakeven-title">
<h3 id="breakeven-title" class="h-md mb-3">Would a monthly service pay for itself?</h3>
<p class="muted">Three numbers you already know. This does not predict results; it shows how many extra customers a service would need to win each month to cover its cost.</p>
<div class="form mt-3">
<div class="field"><label for="be-plan">Service</label><select id="be-plan" name="plan"><option value="695">Visibility, £695 a month</option><option value="895">AI automation, £895 a month</option><option value="1590">Both, £1,590 a month</option></select></div>
<div class="row">
<div class="field"><label for="be-value">Average spend per new customer (£)</label><p class="hint" id="be-value-hint">Over the first year, not just the first order.</p><input id="be-value" name="value" type="number" inputmode="decimal" min="1" step="1" aria-describedby="be-value-hint value-error"><p class="form-error" id="value-error" hidden>Enter an amount above zero.</p></div>
<div class="field"><label for="be-margin">Your gross margin (%)</label><p class="hint" id="be-margin-hint">What is left after direct costs. If unsure, 40 is a fair starting point for many service businesses.</p><input id="be-margin" name="margin" type="number" inputmode="decimal" min="1" max="100" step="1" value="40" aria-describedby="be-margin-hint"></div>
</div>
</div>
<div class="actions mt-4"><button type="submit" class="btn btn--accent">Work it out</button></div>
<div id="breakeven-result" class="result" hidden tabindex="-1" aria-live="polite"><p class="figure" id="be-needed"></p><p id="be-detail"></p><p id="be-verdict"></p></div>
</form>'''


def cta(arg=""):
    heading = arg.strip() or "Tell us what you want to <em>change</em>."
    return f'''<section class="cta on-dark" aria-labelledby="cta-title"><div class="wrap split">
<div><p class="eyebrow">Start a project</p><h2 id="cta-title" class="h-xl">{heading}</h2></div>
<div><p class="lede">You will hear back from the person who would do the work, with an honest view of whether we can help.</p>
<div class="actions"><a class="btn btn--accent" href="contact.html" data-track-cta>Send an enquiry</a><a class="btn btn--ghost" href="tel:{PHONE_HREF}">Call {PHONE}</a></div></div>
</div></section>'''


def legal(arg):
    with open(os.path.join(SRC, "legacy", arg.strip() + ".html"), encoding="utf-8") as f:
        body = f.read()
    body = body.replace('<div class="legal-table-wrap">', '<div class="table-wrap">')
    return body


def posts_list(arg=""):
    out = []
    for p in POSTS:
        out.append(f'<li><a href="{p["slug"]}.html"><span class="k">{esc(p["topic"])}</span>'
                   f'<h2>{esc(p["title"])}</h2><p>{esc(p["summary"])}</p></a></li>')
    return '<ul class="post-list">' + "".join(out) + "</ul>"


def health(arg):
    with open(os.path.join(SRC, "legacy", arg.strip() + ".main.html"), encoding="utf-8") as f:
        return f.read()


PARTIALS = {"cases": cases, "services": service_rows, "contact-form": contact_form, "tiers": tiers,
            "selfcheck": selfcheck, "breakeven": breakeven, "cta": cta, "legal": legal, "posts": posts_list,
            "health": health}

# --------------------------------------------------------------------------- articles

with open(os.path.join(SRC, "legacy", "posts.json"), encoding="utf-8") as f:
    _legacy_posts = json.load(f)

POST_META = {
    "blog-single": ("insight-website-cost", "Websites", "What drives the price, and how to judge value rather than cost."),
    "blog-single-2": ("insight-what-is-seo", "Search", "What search optimisation involves and why it compounds over time."),
    "blog-single-3": ("insight-traffic-no-enquiries", "Conversion", "The usual reasons visitors leave without getting in touch."),
    "blog-single-4": ("insight-local-google-rankings", "Local search", "The signals that decide who appears in local results and on the map."),
    "blog-single-5": ("insight-social-media", "Content", "When social media earns its keep for a small business, and when it doesn't."),
    "blog-single-6": ("insight-website-maintenance", "Websites", "What maintenance covers and what happens when it stops."),
}
POSTS = []
for p in _legacy_posts:
    slug, topic, summary = POST_META[p["src"]]
    POSTS.append(dict(p, slug=slug, topic=topic, summary=summary))

# --------------------------------------------------------------------------- shell


def head(meta, name):
    url = SITE if name == "index.html" else SITE + name
    title = meta["title"]
    desc = meta["description"]
    robots = meta.get("robots", "index, follow, max-image-preview:large")
    og_img = SITE + "assets/images/brand/og-xorify.jpg"
    extra_css = "".join(f'\n<link rel="stylesheet" href="{c}">' for c in meta.get("css", []))
    extra_js = "".join(f'\n<script src="{j}" defer></script>' for j in meta.get("js", []))
    canonical = "" if "noindex" in robots else f'\n<link rel="canonical" href="{url}">'
    preload = ('\n<link rel="preload" href="assets/fonts/site/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>'
               '\n<link rel="preload" href="assets/fonts/site/inter-tight-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>')
    schema = meta.get("schema") or []
    org = {"@type": "ProfessionalService", "@id": SITE + "#organization", "name": "Xorify",
           "legalName": "XORIFY LTD", "url": SITE, "logo": SITE + "assets/images/brand/logo-dark.png",
           "image": og_img, "telephone": PHONE, "email": EMAIL,
           "address": {"@type": "PostalAddress", "addressLocality": "Manchester", "addressCountry": "GB"},
           "areaServed": "GB", "priceRange": "££",
           "sameAs": ["https://www.instagram.com/xorify.studio/", "https://www.facebook.com/profile.php?id=61591509833977"]}
    graph = []
    if name == "index.html":
        graph += [org, {"@type": "WebSite", "@id": SITE + "#website", "name": "Xorify", "url": SITE,
                        "publisher": {"@id": SITE + "#organization"}}]
    if meta.get("crumbs") and len(meta["crumbs"]) > 1:
        graph.append({"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i, "name": label, "item": SITE + ("" if href == "index.html" else href) if href else url}
            for i, (label, href) in enumerate(meta["crumbs"], 1)]})
    graph += schema
    ld = ""
    if graph:
        ld = '\n<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False) + "</script>"
    return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="{robots}">{canonical}
<meta name="theme-color" content="#0A1113">
<meta property="og:type" content="{meta.get("og_type", "website")}">
<meta property="og:site_name" content="Xorify">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="{esc(meta.get("og_title", title))}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og_img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">{preload}
<link rel="stylesheet" href="assets/css/site.css">{extra_css}
<link rel="icon" href="assets/images/logo/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/images/logo/favicon-48.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="assets/images/logo/apple-touch-icon.png">
<script src="assets/js/analytics.js" defer></script>
<script src="assets/js/site.js" defer></script>{extra_js}{ld}
</head>'''


def header(active):
    links = []
    for href, label, key in NAV:
        cur = ' aria-current="page"' if key == active else ""
        links.append(f'<a href="{href}"{cur}>{label}</a>')
    cur = ' aria-current="page"' if active == "contact" else ""
    return f'''<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<header class="site-header">
<div class="wrap">
<a class="brand" href="index.html"><img src="assets/images/brand/logo-ivory.webp" width="150" height="25" alt="Xorify home"></a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><span aria-hidden="true"></span>Menu</button>
<nav id="site-nav" class="nav" aria-label="Main">{"".join(links)}<a class="btn btn--accent" href="contact.html"{cur} data-track-cta>Start a project</a></nav>
</div>
</header>'''


def footer():
    svc = "".join(f'<li><a href="{s}.html">{esc(n)}</a></li>' for s, n, _ in SERVICES)
    return f'''<footer class="site-footer">
<div class="wrap">
<div class="foot-grid">
<div class="foot-brand"><img src="assets/images/brand/logo-ivory.webp" width="140" height="24" alt="Xorify" loading="lazy">
<p>Websites, search visibility and practical automation for businesses that sell on trust. Based in Manchester, working across the UK.</p></div>
<div><h2>Services</h2><ul>{svc}<li><a href="pricing.html">Pricing</a></li></ul></div>
<div><h2>Studio</h2><ul><li><a href="work.html">Work</a></li><li><a href="about.html">About</a></li><li><a href="insights.html">Insights</a></li><li><a href="business_visibility_health_check.html">Visibility health check</a></li><li><a href="contact.html">Contact</a></li></ul></div>
<div><h2>Contact</h2><ul><li><a href="mailto:{EMAIL}">{EMAIL}</a></li><li><a href="tel:{PHONE_HREF}">{PHONE}</a></li>
<li><a href="https://wa.me/447306123481" target="_blank" rel="noopener noreferrer">WhatsApp<span class="visually-hidden"> (opens in a new tab)</span></a></li>
<li><a href="https://www.instagram.com/xorify.studio/" target="_blank" rel="noopener noreferrer">Instagram<span class="visually-hidden"> (opens in a new tab)</span></a></li>
<li><a href="https://www.linkedin.com/in/bryn-steer-6979b3398/" target="_blank" rel="noopener noreferrer">LinkedIn<span class="visually-hidden"> (opens in a new tab)</span></a></li></ul></div>
</div>
<div class="foot-base">
<p class="mb-0">© 2026 XORIFY LTD. Registered in England and Wales, company number 16316372.</p>
<ul><li><a href="privacy.html">Privacy</a></li><li><a href="cookies.html">Cookies</a></li><li><button type="button" class="linklike" data-cookie-settings>Cookie settings</button></li><li><a href="terms.html">Terms</a></li><li><a href="accessibility.html">Accessibility</a></li><li><a href="sitemap.html">Sitemap</a></li></ul>
</div>
</div>
</footer>
</body>
</html>
'''


PLACEHOLDER = re.compile(r"<!--\s*@([a-z-]+)(?::([^>]*?))?\s*-->")


def render(meta, body, name):
    body = body.replace("{{crumbs}}", crumbs(meta.get("crumbs")))
    body = PLACEHOLDER.sub(lambda m: PARTIALS[m.group(1)](m.group(2) or ""), body)
    if "data-ajax-form" in body:
        meta = dict(meta, js=list(meta.get("js", [])) + ["assets/js/forms.js"])
    return (head(meta, name) + "\n" + header(meta.get("nav")) +
            '\n<main id="main-content">\n' + body.strip() + "\n</main>\n" + footer())


def read_page(path):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    m = re.match(r"\s*<!--(\{.*?\})-->\s*", text, re.S)
    if not m:
        raise SystemExit(f"{path}: missing front matter")
    return json.loads(m.group(1)), text[m.end():]


def article_page(p, i):
    paras = []
    for kind, text in p["body"]:
        if kind == "q":
            paras.append(f"<blockquote><p>{text}</p></blockquote>")
        else:
            paras.append(f"<p>{text}</p>")
    others = [q for q in POSTS if q["slug"] != p["slug"]][:3]
    more = "".join(f'<li><a href="{q["slug"]}.html"><span class="k">{esc(q["topic"])}</span><h2>{esc(q["title"])}</h2><p>{esc(q["summary"])}</p></a></li>' for q in others)
    meta = {"title": f'{p["title"]} | Xorify', "description": p["description"], "nav": "insights", "og_type": "article",
            "crumbs": [["Home", "index.html"], ["Insights", "insights.html"], [p["title"], None]],
            "schema": [{"@type": "Article", "headline": p["title"], "datePublished": "2026-06-07",
                        "author": {"@type": "Organization", "name": "Xorify"},
                        "publisher": {"@id": SITE + "#organization"}, "mainEntityOfPage": SITE + p["slug"] + ".html"}]}
    body = f'''<section class="page-hero on-dark"><div class="wrap">{{{{crumbs}}}}
<p class="eyebrow">{esc(p["topic"])}</p><h1 class="h-xl">{esc(p["title"])}</h1>
<p class="lede">{esc(p["summary"])}</p>
<p class="article-meta"><span>Xorify</span><span><time datetime="2026-06-07">7 June 2026</time></span><span>{max(2, round(sum(len(t.split()) for _, t in p["body"]) / 200))} min read</span></p>
</div></section>
<section class="section on-ivory"><div class="wrap"><article class="prose">{"".join(paras)}</article></div></section>
<section class="section"><div class="wrap"><p class="eyebrow">Keep reading</p><ul class="post-list">{more}</ul></div></section>
<!-- @cta -->'''
    return meta, body


def main():
    outputs = {}
    pages_dir = os.path.join(SRC, "pages")
    for fn in sorted(os.listdir(pages_dir)):
        if fn.endswith(".html"):
            meta, body = read_page(os.path.join(pages_dir, fn))
            outputs[fn] = render(meta, body, fn)
    for i, p in enumerate(POSTS):
        meta, body = article_page(p, i)
        outputs[p["slug"] + ".html"] = render(meta, body, p["slug"] + ".html")

    for fn, text in outputs.items():
        with open(os.path.join(ROOT, fn), "w", encoding="utf-8", newline="\n") as f:
            f.write(text)

    # sitemap.xml lists every indexable page.
    urls = []
    for fn, text in sorted(outputs.items()):
        if 'content="noindex' in text:
            continue
        loc = SITE if fn == "index.html" else SITE + fn
        pr = "1.0" if fn == "index.html" else "0.8" if not fn.startswith(("insight-", "privacy", "cookies", "terms", "accessibility", "sitemap")) else "0.5"
        urls.append(f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{TODAY}</lastmod>\n    <priority>{pr}</priority>\n  </url>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(urls) + "\n</urlset>\n")
    print(f"Built {len(outputs)} pages; sitemap lists {len(urls)}.")


if __name__ == "__main__":
    main()
