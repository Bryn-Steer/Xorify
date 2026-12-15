"""Writes the case study sources (scripts/site/pages/case-*.html).
Facts come from the delivered code, the live sites and the project handover documents.
Run: python3 scripts/site/cases.py && python3 scripts/build.py
"""
import json, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "pages")

def link(url, label):
    return f'<a href="{url}" target="_blank" rel="noopener noreferrer">{label}<span class="visually-hidden"> (opens in a new tab)</span></a>'

def page(slug, title, desc, name, h1, lede, facts, visual, brief, chapters, evidence, credits, schema_name,
         callout="We publish figures only where we measured them ourselves. Commercial results such as bookings and revenue belong to the client and are not shown."):
    fm = {"title": title, "description": desc, "nav": "work", "og_type": "article",
          "crumbs": [["Home", "index.html"], ["Work", "work.html"], [name, None]],
          "schema": [{"@type": "CreativeWork", "name": schema_name, "creator": {"@id": "https://www.xorify.com/#organization"}}]}
    dl = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in facts)
    chs = "".join(f'<div class="chapter"><h2>{h}</h2><div class="body">{b}</div></div>' for h, b in chapters)
    cr = "".join(f'<div><h3>{h}</h3><ul>{"".join(f"<li>{i}</li>" for i in items)}</ul></div>' for h, items in credits)
    body = f'''<section class="page-hero on-dark"><div class="wrap">{{{{crumbs}}}}
<p class="eyebrow">Case study · {name}</p>
<h1 class="h-xl">{h1}</h1>
<p class="lede">{lede}</p>
<dl class="facts">{dl}</dl>
</div></section>
<section class="on-dark case-visual"><div class="wrap">{visual}</div></section>
<section class="section-tight on-dark" aria-label="The brief"><div class="wrap"><p class="statement brief-line">{brief}</p></div></section>
<section class="section"><div class="wrap">{chs}</div></section>
{evidence}
<section class="section section--credits" aria-label="Project details"><div class="wrap"><div class="credits">{cr}</div>
<p class="callout mt-3">{callout}</p></div></section>
<!-- @case-nav: {slug} -->
<!-- @cta -->
'''
    with open(os.path.join(OUT, f"case-{slug}.html"), "w", encoding="utf-8") as f:
        f.write("<!--" + json.dumps(fm, indent=1, ensure_ascii=False) + "-->\n" + body)

def panel(text, cls, note):
    return f'<figure class="render"><div class="type-panel panel-hero {cls}"><span class="s">{note}</span><span class="t">{text}</span><span class="s">&nbsp;</span></div></figure>'

def shots(slug, alt_d, alt_m, caption, fallback):
    # Screenshots are added to the repository only once the client agrees to publication.
    if not os.path.exists(os.path.join(OUT, "..", "..", "..", "assets", "images", "work", f"{slug}-m.webp")):
        return panel(*fallback)
    return (f'<figure class="render shot-pair"><img class="shot-d" src="assets/images/work/{slug}-1280.webp" '
            f'srcset="assets/images/work/{slug}-640.webp 640w, assets/images/work/{slug}.webp 1000w, assets/images/work/{slug}-1280.webp 1280w" '
            f'sizes="(min-width: 1340px) 960px, (min-width: 760px) 72vw, 94vw" width="1280" height="800" alt="{alt_d}" fetchpriority="high">'
            f'<img class="shot-m" src="assets/images/work/{slug}-m.webp" width="390" height="844" alt="{alt_m}" loading="lazy" decoding="async">'
            f'<figcaption>{caption}</figcaption></figure>')

def journey(steps, title):
    lis = "".join(f"<li><b>{a}</b><span>{b}</span></li>" for a, b in steps)
    return f'<ol class="journey" style="--n:{len(steps)}" aria-label="{title}">{lis}</ol>'

# ------------------------------------------------------------------ Carrington
page("carrington", "Carrington RUFC case study: an accessible, fast club website | Xorify",
 "How Xorify rebuilt the Carrington RUFC website: no cookies or tracking, zero axe accessibility violations across 24 pages, and Lighthouse 100 in 11 of 12 runs.",
 "Carrington RUFC", "A club website built to <em>measurable</em> standards.",
 "Carrington RUFC is a community rugby club run by volunteers. It needed a website people could rely on, open to everyone, and honest about how it handles information.",
 [("Client", "Carrington RUFC"), ("Sector", "Community sport"), ("Scope", "Website, accessibility, technical SEO, privacy"), ("Live site", link("https://www.carringtonrugby.com/", "carringtonrugby.com"))],
 '''<div class="scorecard" role="img" aria-label="Lighthouse scores of 100 for performance, accessibility, best practices and SEO"><div><b>100</b><span>Performance</span></div><div><b>100</b><span>Accessibility</span></div><div><b>100</b><span>Best practices</span></div><div><b>100</b><span>SEO</span></div></div>
<p class="caption">Lighthouse lab scores on the live site, December 2026. 100 in every category in 11 of 12 page and device runs; the twelfth scored 99 for performance.</p>''',
 "A small club deserves the same care as a big brand: <em>fast, accessible, private by default.</em>",
 [("Challenge", "<p>The club’s previous site was built on a commercial template. Nobody was checking accessibility, security headers, or whether the privacy notice matched what the site actually did. The committee needed a site volunteers could keep current, and paperwork it could approve.</p>"),
  ("Approach", '<ul class="ticks"><li>A static website: no database, no accounts, no cookies, no analytics, no third-party requests.</li><li>Visitors contact the club by email or Instagram, so the website holds no personal data.</li><li>Accessibility designed in and tested by tool, keyboard, zoom and screen reader.</li><li>Automated checks so standards do not slip after launch.</li></ul>'),
  ("Solution", "<p>A 24-page site covering the club, fixtures, membership, training and news, with structured data for the club and its fixtures, a sitemap, and permanent redirects from every old address. The privacy notice was rewritten from how the site really works, and the club received a full handover pack: maintenance schedule, backup and recovery notes, and a short list of decisions for the committee.</p>")],
 '''<section class="section on-dark"><div class="wrap split"><div><p class="eyebrow">Outcomes</p><h2 class="h-xl">Measured, <em>not claimed.</em></h2></div><div>
<ul class="metric-list"><li><b>0</b><span>axe accessibility violations (WCAG 2.2 A and AA rules) on all 24 pages, at desktop and 390px</span></li><li><b>0</b><span>cookies or trackers on any page, so no cookie banner is needed</span></li><li><b>24</b><span>indexable pages with valid structured data, canonical addresses and a sitemap</span></li><li><b>1</b><span>unclaimed Google listing found, with an old address and no website link, and a plan for the club to correct it</span></li></ul>
<p class="caption">Lab measurements on the live site, December 2026. Real-user data does not exist yet because traffic is too low for Google’s field reports.</p></div></div></section>''',
 [("Services", ["Website design and build", "Accessibility", "Technical and local SEO", "Privacy notice"]), ("Built with", ["Static site, no database", "Enforced content security policy", "Automated accessibility and performance checks"]), ("Status", ["Live"])],
 "Carrington RUFC website")

# ------------------------------------------------------------------ Blackstar
page("blackstar", "Blackstar Security case study: premium positioning for a security firm | Xorify",
 "How Xorify is repositioning Blackstar Security, a licensed Manchester security firm, as the premium, people-led choice for venues, events and businesses.",
 "Blackstar Security", "Making a security firm <em>the premium choice.</em>",
 "Blackstar Security provides door supervision and security guarding for venues, events and businesses. The new website presents it as the people-led, trustworthy choice rather than one more firm competing on price.",
 [("Client", "Blackstar Security"), ("Sector", "Security services"), ("Scope", "Positioning, website, copy, technical SEO"), ("Status", '<span class="status status--pending">Launch in preparation</span>')],
 shots("blackstar", "Blackstar Security home page on desktop: the headline Security should improve the place it protects, a night-time photograph of the team, and Request a quote and Check your venue buttons",
       "The same home page on a phone, with a Test your venue button",
       "Screenshots of the delivered build (local copy) on desktop and phone. Not yet live.",
       ("Security should <em>improve</em> the place it protects.", "type-panel--ink", "Headline from the delivered build")),
 "Venue managers are choosing who to trust with their customers’ safety. <em>The website has to earn that before the first call.</em>",
 [("Challenge", "<p>Security websites tend to look alike: stock photography, vague promises and long lists of services. Buyers compare on price because nothing else stands out. Blackstar needed to compete on credibility.</p>"),
  ("Approach", '<ul class="ticks"><li>Lead with what good security does for a venue, not with a list of services.</li><li>Real photography of the team, not stock images.</li><li>A page for each type of buyer, written in their language.</li><li>Every company and regulatory claim checked against public registers, or held back until the client confirms it.</li></ul>'),
  ("Solution", "<p>A dark, confident visual identity; service pages built around a single promise each; and a set of guides answering the questions buyers ask before they make contact. Search and social metadata were audited and corrected across every page, and the legal pages were written from how the site actually works.</p>")],
 '''<section class="section on-ivory"><div class="wrap split"><div><p class="eyebrow">Content strategy</p><h2 class="h-xl">Answer the buyer’s <em>questions first.</em></h2></div><div>
<ul class="flow"><li><b>Service</b><span>Calm at the door. Ready for the night.</span></li><li><b>Service</b><span>Thousands arriving. One plan.</span></li><li><b>Service</b><span>Every guest knows where to go next.</span></li><li><b>Guide</b><span>How to choose a security company in Manchester</span></li><li><b>Guide</b><span>Door supervisor or security guard: what’s the difference?</span></li><li><b>Guide</b><span>How many security guards do I need for an event?</span></li></ul>
<p class="caption">Page headlines from the delivered build.</p></div></div></section>''',
 [("Services", ["Positioning", "Website design and build", "Copywriting", "Technical SEO"]), ("Built with", ["Hand-built static site", "Claims checked against public registers"]), ("Status", ["Built; awaiting the client’s final approval before launch"])],
 "Blackstar Security website")

# ------------------------------------------------------------------ Mulino
page("mulino", "Mulino case study: restaurant website and local search | Xorify",
 "How Xorify built an immersive website for Mulino, a Manchester Italian restaurant, with menus, galleries, reservations and local search work.",
 "Mulino", "A restaurant website that feels like <em>walking in.</em>",
 "Mulino serves Neapolitan pizza, chicchetti and fresh pasta in Manchester. Its previous website did not reflect the quality and atmosphere of the restaurant.",
 [("Client", "Mulino"), ("Sector", "Restaurant"), ("Scope", "Website redesign, local SEO, UX"), ("Live site", link("https://www.mulinomanchester.co.uk/", "mulinomanchester.co.uk"))],
 '''<figure class="render"><img src="assets/images/work/mulino.webp" srcset="assets/images/work/mulino-640.webp 640w, assets/images/work/mulino.webp 1023w" sizes="(min-width: 1340px) 1280px, 94vw" width="1023" height="495" alt="Mulino website on laptop, tablet and phone, with the line Neapolitan pizza, chicchetti, fresh pasta and a Book a table button" fetchpriority="high"><figcaption>Presentation render of the live website on desktop, tablet and phone.</figcaption></figure>''',
 "Diners decide in seconds, usually on a phone. <em>See the food, feel the room, book the table.</em>",
 [("Challenge", "<p>People choosing a restaurant want to see the food, sense the atmosphere, check the menu and book, in that order. The previous site made that harder than it should have been, and undersold the experience.</p>"),
  ("Approach", '<ul class="ticks"><li>Lead with atmosphere: large photography of the food and the room.</li><li>Keep the essentials one tap away: menus, location, opening times and booking.</li><li>Structure pages and business information for local search.</li></ul>'),
  ("Solution", "<p>An immersive desktop experience with menus, galleries and reservations, a streamlined mobile journey, and local search improvements. We continue to update seasonal content, including the 2026 Christmas menu.</p>")],
 '<section class="section on-ivory"><div class="wrap"><p class="eyebrow">The customer journey</p><h2 class="h-lg mb-4">Four steps from <em>hungry to booked.</em></h2>' + journey([("Discover", "Found in local search and on the map."), ("Explore", "Menus and photography that sell the food."), ("Feel the room", "Galleries that show the atmosphere."), ("Book", "Reservations one tap away on every page.")], "Customer journey") + '</div></section>',
 [("Services", ["Website redesign", "Local SEO", "UX and content structure", "Seasonal updates"]), ("Sector", ["Restaurant, Manchester"]), ("Status", ["Live"])],
 "Mulino website")

# ------------------------------------------------------------------ 145
page("145", "One Four Five case study: café website, local SEO and table booking | Xorify",
 "How Xorify designed a warm, welcoming website for One Four Five, a café in Urmston, with local search set-up and online table booking.",
 "One Four Five", "A neighbourhood café, <em>found and booked</em> online.",
 "One Four Five is an independent café in Urmston. It needed a website as warm as the café itself, and an easy way for local people to find it and book a table.",
 [("Client", "One Four Five"), ("Sector", "Café"), ("Scope", "Website design, local SEO, online booking"), ("Live site", link("https://onefourfiveurmston.co.uk/", "onefourfiveurmston.co.uk"))],
 panel("One Four <em>Five</em>", "type-panel--sand", "Café · Urmston"),
 "Local cafés win on reputation and convenience. <em>Be the one people find, and make it easy to visit.</em>",
 [("Challenge", "<p>People search nearby, glance at photos and decide where to go. One Four Five needed to appear in those searches and turn interest into visits and bookings.</p>"),
  ("Approach", '<ul class="ticks"><li>A calm, editorial design with generous photography of the food and space.</li><li>Booking available from every page.</li><li>Local search set-up so the café appears for nearby searches.</li></ul>'),
  ("Solution", "<p>A refined, mobile-first website with menus, gallery, booking and clear opening details, local SEO foundations and online table booking.</p>")],
 '<section class="section on-ivory"><div class="wrap"><p class="eyebrow">The customer journey</p><h2 class="h-lg mb-4">From a local search <em>to a table.</em></h2>' + journey([("Search nearby", "Local search foundations in place."), ("See the food", "Photography and menus up front."), ("Check the details", "Opening times and location, clearly."), ("Book", "Online table booking.")], "Customer journey") + '</div></section>',
 [("Services", ["Website design", "Local SEO", "Online table booking"]), ("Sector", ["Café, Urmston"]), ("Status", ["Live"])],
 "One Four Five website")

# ------------------------------------------------------------------ Mobile Tyres
page("mobile-tyres", "Mobile Tyres 24/7 case study: booking platform for mobile tyre fitting | Xorify",
 "How Xorify designed and built a website and booking platform for Mobile Tyres 24/7, a mobile tyre-fitting service in Manchester and Salford.",
 "Mobile Tyres 24/7", "Getting drivers to <em>the right tyre, fast.</em>",
 "Mobile Tyres 24/7 fits tyres at the roadside, at home or at work across Manchester and Salford. Its customers are often stuck, in a hurry and on a phone.",
 [("Client", "Mobile Tyres 24/7"), ("Sector", "Automotive services"), ("Scope", "Website, booking platform, payments"), ("Status", '<span class="status status--pending">Platform built</span>')],
 shots("mobile-tyres", "Mobile Tyres 24/7 home page on desktop: the headline We’ll be with you in 30 minutes beside a tyre finder with registration and postcode fields",
       "The same home page on a phone, with the tyre finder below the headline",
       "Screenshots of the delivered build (local copy) on desktop and phone. Not yet live.",
       ("A tyre problem shouldn’t take over <em>your day.</em>", "type-panel--oxblood", "Headline from the delivered build")),
 "A driver with a flat tyre does not want to browse. <em>Coverage, the right tyre, the price, a time. In that order.</em>",
 [("Challenge", "<p>The service is bought under pressure. Every extra screen or unclear price risks the driver calling someone else.</p>"),
  ("Approach", '<ul class="ticks"><li>One primary action on every screen, starting from the car.</li><li>Strong contrast and large touch targets for use at the roadside.</li><li>A booking flow with no detours from vehicle to payment.</li></ul>'),
  ("Solution", "<p>A bold, high-contrast website backed by a custom booking back end with separate modules for vehicles, tyres, pricing, bookings and card payments through Stripe.</p>")],
 '<section class="section on-ivory"><div class="wrap"><p class="eyebrow">The booking journey</p><h2 class="h-lg mb-4">Start with <em>your car.</em></h2>' + journey([("Your car", "“Start with your car”: the vehicle decides what fits."), ("Your tyres", "Matching tyres for that vehicle."), ("Your price", "Pricing shown before booking."), ("Your time", "A fitting booked at a chosen slot."), ("Payment", "Card payment through Stripe.")], "Booking journey") + '<p class="caption">Steps follow the modules in the delivered platform: vehicle, tyres, pricing, booking and payments.</p></div></section>',
 [("Services", ["Website design", "Booking platform", "Payments integration"]), ("Built with", ["Custom PHP back end", "Stripe payments"]), ("Status", ["Platform built; launch with the client"])],
 "Mobile Tyres 24/7 website and booking platform")

# ------------------------------------------------------------------ Decent
page("decent", "Decent case study: a brand-led fashion website | Xorify",
 "How Xorify built a bold, brand-led website for Decent, a UK clothing label, around poster-scale typography and a clear point of view.",
 "Decent", "Fashion with something <em>to say.</em>",
 "Decent is a UK clothing label with a strong point of view. Its website needed to feel like the brand: bold, graphic and confident.",
 [("Client", "Decent"), ("Sector", "Fashion"), ("Scope", "Website design and build"), ("Status", '<span class="status status--pending">Site built</span>')],
 panel("The apocalypse is <em>ordinary.</em>", "type-panel--black", "Brand line from the delivered build"),
 "Young labels compete with the polish of far bigger brands. <em>A template would have made Decent look like everyone else.</em>",
 [("Challenge", "<p>The label needed a site with the attitude of its clothing and its brand pack, not a generic shop theme.</p>"),
  ("Approach", '<ul class="ticks"><li>Work from the brand pack, not a template.</li><li>Poster-scale typography as the main design device.</li><li>Keep the journey simple: the collection and the story behind it.</li></ul>'),
  ("Solution", "<p>A brand-led site with large typographic statements, strong editorial imagery, a clear brand story and consistent treatment from phone to desktop.</p>")],
 '',
 [("Services", ["Website design and build", "Brand application"]), ("Sector", ["Fashion"]), ("Status", ["Site built"])],
 "Decent website")

# ------------------------------------------------------------------ Gleam Team
page("gleam-team", "Gleam Team case study: launching a cleaning brand with demand | Xorify",
 "How Xorify built a pre-launch website for Gleam Team, a Greater Manchester cleaning company, with a waiting list and a carefully limited AI assistant.",
 "Gleam Team", "Building demand <em>before day one.</em>",
 "Gleam Team is a new cleaning company for homes, offices and holiday lets across Greater Manchester. It needed to start building a customer list before opening.",
 [("Client", "Gleam Team"), ("Sector", "Cleaning services"), ("Scope", "Brand website, waiting list, AI assistant"), ("Status", '<span class="status status--pending">Pre-launch</span>')],
 panel("A better feeling, <em>in every space.</em>", "type-panel--teal", "Headline from the preview site"),
 "A new business has no reviews and no history. <em>It has to earn trust from scratch, without overpromising.</em>",
 [("Challenge", "<p>Capture interest early and answer questions at any hour, without a team to staff the inbox and without promising services that have not started.</p>"),
  ("Approach", '<ul class="ticks"><li>Clear pages for homes, offices and holiday lets, with every area covered listed openly.</li><li>One consistent call to action: join the waiting list.</li><li>An assistant for common questions, with tight limits on what it can say.</li></ul>'),
  ("Solution", "<p>A clean, reassuring website with a waiting list that records the consent wording and version alongside each sign-up, spam protection without puzzles, and an on-site assistant built with guardrails from the start.</p>")],
 '''<section class="section on-ink2"><div class="wrap split"><div><p class="eyebrow">Automation with guardrails</p><h2 class="h-xl">How the assistant <em>stays honest.</em></h2></div><div>
<ul class="flow flow--dark"><li><b>Question</b><span>A visitor asks about services, areas or prices.</span></li><li><b>Knowledge</b><span>The assistant answers only from a knowledge file the business controls.</span></li><li><b>Links</b><span>Replies can link only to pages listed in that file; anything else becomes plain text.</span></li><li><b>Limits</b><span>A site-wide cap of 100 AI replies in 24 hours by default keeps costs predictable.</span></li><li><b>Fallback</b><span>If the AI service is unavailable, visitors get verified answers instead.</span></li></ul>
<p class="caption">From the delivered assistant’s documentation and code.</p></div></div></section>''',
 [("Services", ["Brand website", "Waiting list", "AI assistant"]), ("Built with", ["Serverless function", "Cloudflare Workers AI", "Consent records per sign-up"]), ("Status", ["Pre-launch preview"])],
 "Gleam Team website")
print("written")

# ------------------------------------------------------------------ Xorify (our own work)
BA = """<figure class="render before-after">
<div class="ba-pair">
<div class="ba-col"><p class="ba-label">Before · original site</p>
<img src="assets/images/work/xorify-before-1280.webp" srcset="assets/images/work/xorify-before-640.webp 640w, assets/images/work/xorify-before-1280.webp 1280w" sizes="(min-width: 900px) 46vw, 94vw" width="1280" height="800" alt="The original Xorify home page: a template design with the headline We Make You Visible To Your Customers, floating app icons and three buttons" fetchpriority="high"></div>
<div class="ba-col"><p class="ba-label ba-label--after">After · this website</p>
<img src="assets/images/work/xorify-after-1280.webp" srcset="assets/images/work/xorify-after-640.webp 640w, assets/images/work/xorify-after-1280.webp 1280w" sizes="(min-width: 900px) 46vw, 94vw" width="1280" height="800" alt="The new Xorify home page: the headline Be the obvious choice when customers look for you, beside two overlapping red circles labelled found, trusted and chosen"></div>
</div>
<figcaption>Home page at 1440 pixels wide, captured from local copies of both versions, December 2026. Other companies’ logos in the original design are blurred.</figcaption>
</figure>"""

IDENTITY = """<section class="section on-ivory" aria-labelledby="id-title"><div class="wrap">
<div class="section-head"><div><p class="eyebrow">Identity system</p><h2 id="id-title" class="h-xl">Two circles, <em>one decision.</em></h2></div>
<p class="lede">The two circles of the Xorify mark became the idea the whole site is built on: customers choose where being found and being trusted overlap.</p></div>
<div class="identity">
<div class="id-mark"><svg viewBox="0 0 320 200" role="img" aria-label="The Xorify mark: two overlapping red circles with a dark lens where they meet"><circle cx="120" cy="100" r="80" fill="#FF3B27"/><circle cx="200" cy="100" r="80" fill="#FF3B27"/><path d="M160 30.7A80 80 0 0 1 160 169.3A80 80 0 0 1 160 30.7Z" fill="#0A1113"/></svg><p class="caption">The mark, redrawn as the site’s main illustration</p></div>
<ul class="id-colours" aria-label="Colour palette">
<li style="--c:#0A1113"><span class="sw"></span><b>Ink</b><span>#0A1113</span></li>
<li style="--c:#F2EEE4"><span class="sw"></span><b>Ivory</b><span>#F2EEE4</span></li>
<li style="--c:#FF3B27"><span class="sw"></span><b>Signal red</b><span>#FF3B27</span></li>
<li style="--c:#B8230D"><span class="sw"></span><b>Deep red</b><span>#B8230D</span><span class="hint">red for text on light backgrounds</span></li>
</ul>
<div class="id-type">
<p class="id-serif">Instrument Serif <em>for the voice</em></p>
<p class="id-sans">Inter Tight for reading: plain, compact, easy on a phone.</p>
<p class="id-mono">JetBrains Mono · labels · facts · captions</p>
</div>
</div>
</div></section>"""

ENQUIRY = """<section class="section on-dark" aria-labelledby="enq-title"><div class="wrap split">
<div><p class="eyebrow">Automation and tools</p><h2 id="enq-title" class="h-xl">From first question <em>to a reply.</em></h2>
<p class="lede mt-3">Three free tools help visitors decide whether they need us. If they do, the result travels into the enquiry, so nobody types it twice.</p></div>
<div><ul class="flow flow--dark">
<li><b>Decide</b><span>Thirty-second self-check, break-even calculator or full visibility health check. Answers stay in the browser.</span></li>
<li><b>Hand off</b><span>One button adds the result to the enquiry form, where the visitor can edit or remove it before sending.</span></li>
<li><b>Check</b><span>Clear errors on the form, a hidden spam trap instead of a puzzle, and no double sending.</span></li>
<li><b>Deliver</b><span>A Cloudflare Worker passes the enquiry to the studio inbox by email. Marketing sign-up is switched off.</span></li>
<li><b>Reply</b><span>From the person who would do the work.</span></li>
</ul></div>
</div></section>"""

MEASURED = """<section class="section on-ink2" aria-labelledby="m-title"><div class="wrap split">
<div><p class="eyebrow">Measured</p><h2 id="m-title" class="h-xl">Lighter, faster, <em>open to everyone.</em></h2></div>
<div><table class="ba-table"><caption class="visually-hidden">Home page before and after the rebuild</caption>
<thead><tr><th scope="col">Home page</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
<tbody>
<tr><th scope="row">Page weight</th><td>4.4 MB</td><td>247 KB</td></tr>
<tr><th scope="row">Requests</th><td>66</td><td>12</td></tr>
<tr><th scope="row">Main content visible</th><td>9.2 s</td><td>0.8 s</td></tr>
<tr><th scope="row">Accessibility score</th><td>87</td><td>100</td></tr>
</tbody></table>
<p class="caption">Lighthouse lab test on a simulated mid-range phone, median of three runs, both versions served from local copies, December 2026. Analytics requests were blocked in both.</p></div>
</div></section>"""

page("xorify", "Xorify case study: rebuilding our own studio website | Xorify",
 "How Xorify rebuilt its own website by hand: a new identity, published prices, tools that qualify enquiries, and a home page that went from 4.4 MB to 247 KB.",
 "Xorify", "Our own website, <em>rebuilt by hand.</em>",
 "The studio’s first website ran on a purchased template: stock icons, heavy scripts, template copy and a testimonial we could not verify. We rebuilt it to the standard we sell, and measured the difference.",
 [("Client", "Xorify (our own studio)"), ("Scope", "Identity, website, copy, tools, enquiry handling"), ("Year", "2026"), ("Status", "This website")],
 BA,
 "A studio that sells websites is judged on its own. <em>Ours had to prove the standard before it could sell it.</em>",
 [("Challenge", "<p>The original site looked like thousands of others built from the same template. It loaded 4.4 MB and 66 files before a visitor saw anything, scored 87 for accessibility, and said little that a business owner could check: no prices, no real work, no clear next step.</p>"),
  ("Approach", '<ul class="ticks"><li>One idea, drawn from the name: be both found and trusted.</li><li>Hand-written pages, generated from a single source so every page meets the same checks.</li><li>Published prices and written scope, so a visitor can decide before calling.</li><li>Nothing claimed that we cannot show: work is published only with each client’s permission.</li></ul>'),
  ("Solution", "<p>A new identity built around the XOR mark, an editorial type system and a restrained palette. More than twenty-five pages with structured data, a strict content security policy and consent-first analytics. Three tools that help visitors judge whether they need us, and an enquiry route that carries their answers straight to a reply. Every change runs automated accessibility, performance and security checks.</p>")],
 MEASURED + IDENTITY + ENQUIRY,
 [("Services", ["Brand identity", "Website design and build", "Copywriting", "Interactive tools", "Enquiry handling"]), ("Built with", ["Hand-written HTML, CSS and JavaScript", "A small Python build, no page builder", "Cloudflare Worker for enquiries", "Automated checks on every change"]), ("Status", ["This website"])],
 "Xorify website",
 callout="Our own project, so we can show everything. Figures are lab measurements we took ourselves; they are not a promise of what another site will score.")
