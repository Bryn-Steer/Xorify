# Xorify website

Source for **https://www.xorify.com**, the website of Xorify Ltd, a Manchester digital growth agency.

It is a **static site**: hand-written HTML, CSS and JavaScript (Bootstrap 5, GSAP, Swiper, jQuery). There is no framework, no build step and no environment variables. Vercel serves the files exactly as they are in the repository. The only `package.json` is in `tests/`, for the automated checks; it is never deployed.

| | |
|---|---|
| Repository | https://github.com/Bryn-Steer/Xorify |
| Hosting | Vercel project `xorify` (team `bryn-steers-projects`) |
| Production branch | `main`. **Every push to `main` deploys to the live site** |
| Domains | `www.xorify.com` (primary). `xorify.com` redirects to it |

## Run it locally

```bash
cd ~/Xorify
python3 -m http.server 5501 --bind 127.0.0.1
```

Then open http://127.0.0.1:5501/. You can also use the VS Code **Live Server** extension, which is set to port 5501 in `.vscode/settings.json`.

Google Analytics never loads on localhost or on Vercel preview URLs. See [Analytics and cookie consent](#analytics-and-cookie-consent).

## Check your changes

Quick check (Python standard library only, a second or two):

```bash
python3 scripts/check_site.py
```

It fails if a local link, image, script or CSS `url()` is broken; a page lacks a doctype, `lang`, unique title or meta description; zooming is blocked; an indexable page lacks a www canonical or is missing from `sitemap.xml`; Google Analytics is loaded other than through `assets/js/analytics.js`; Google Fonts are requested; a new-tab link lacks `rel="noopener"`; an image lacks `alt`; or Sass files reappear.

Full suite (needs Node 20+ and Google Chrome; first run `npm ci` in `tests/`):

```bash
cd tests
npm ci            # once
npm run html      # HTML validation (html-validate, config in tests/.htmlvalidate.json)
npm run browser   # every page at 390px and 1440px with the production CSP enforced:
                  # JS errors, CSP violations, axe-core WCAG 2.2 AA, horizontal overflow,
                  # one <h1>, metadata, skip link, keyboard-focusable buttons,
                  # no analytics before consent, enquiry form flow against a mocked endpoint
npm run lighthouse  # 4 key pages x 3 runs, median vs budgets (a11y/best practices/SEO 100,
                    # LCP <= 2.5s, CLS <= 0.1, TBT <= 300ms, page <= 1.5MB, performance >= 85)
```

The tests start their own local server (`tests/server.mjs`) that sends the same headers as `vercel.json` and gzips text like Vercel. The form test never contacts the real Worker. Set `CHROME_PATH` if Chrome is not in a standard location.

GitHub Actions runs all of this on every pull request and on every push to a branch other than `main` (`.github/workflows/site-checks.yml`), in three parallel jobs. The Lighthouse performance floor in CI is 85 because shared runners are slower and noisier than a laptop; locally the key pages score 97 to 100.

## Workflow: branch, preview, then production

1. Create a branch: `git switch -c feature/short-description`
2. Make changes and run `python3 scripts/check_site.py`.
3. Push the branch: `git push -u origin feature/short-description`
4. Vercel builds a **preview deployment** for the branch. Its URL appears on the commit and pull request in GitHub, and in the Vercel dashboard.
   - Previews are protected by Vercel Authentication, so only signed-in members of the Vercel team can open them.
   - Previews never send data to Google Analytics.
5. Open a pull request into `main` and review the preview.
6. Merge only when you are happy. The merge deploys to production.

Vercel CLI (optional). It runs through `npx` because the global npm folder on this Mac is owned by root. The project is already linked through `.vercel/`, which git ignores.

```bash
npx vercel whoami          # check you are signed in
npx vercel ls              # list recent deployments
npx vercel                 # deploy the working folder as a preview (never production)
```

Never run `npx vercel --prod` for routine work. Production deploys should come only from merging into `main`. `vercel link` also writes a short-lived token to `.env.local`. Git ignores that file, and the site does not use it.

To roll back production, open the `xorify` project in Vercel, go to **Deployments**, choose the previous production deployment and select **Instant Rollback**.

## Repository layout

```
*.html                        One file per page (served at /<name>.html)
  index.html                  Home
  about.html, service.html, work.html, contact.html
  work-single*.html           Portfolio case studies
  blog-two-columns.html       "FYI" article list
  blog-single*.html           Articles
  business_visibility_health_check.html / _results.html   Standalone assessment tool
  service-single.html         Template-era service page, not linked from navigation (noindex)
  privacy.html, cookies.html, terms.html, accessibility.html   Legal and policy pages
  sitemap.html                HTML sitemap
  404.html                    Custom not-found page (Vercel serves it automatically)
assets/
  css/styles.css              Main stylesheet (see "Styles" below)
  css/*.css                   Vendor CSS and page-specific CSS
  js/main.js, carousel.js, gsapAnimation.js   Site behaviour
  js/analytics.js             Consent banner, production-only Google Analytics, event API
  js/forms.js                 Enquiry form validation and submission
  js/growth-assessment.js     Growth value assessment (about, service, work pages)
  js/*.min.js                 Vendor libraries (jQuery, Bootstrap, GSAP, Swiper)
  fonts/fonts.css, fonts/files/   Self-hosted Urbanist and Roboto (SIL Open Font Licence)
  icon/icomoon/               Icon font. selection.json re-imports it into the IcoMoon app
  images/, documents/         Images and downloadable PDFs
scripts/check_site.py         Static checks
tests/                        Browser, accessibility, HTML and Lighthouse checks (not deployed)
vercel.json                   Security headers, cache headers and redirects for removed pages
.vercelignore                 Development files that are never deployed
robots.txt, sitemap.xml       Search engine files
```

## Styles

**`assets/css/styles.css` is the single source of truth. Edit it directly.**

The site once had Sass sources (`assets/scss/`). They had drifted about 150 lines behind the live stylesheet, so compiling them would have silently overwritten production styles. They were removed in December 2026 (recoverable from git history before commit `080c492` if ever needed). `scripts/check_site.py` fails if any `.scss` file or CSS source map reappears, and the Live Sass Compiler extension is listed as unwanted in `.vscode/extensions.json`.

Do not add a CSS build step without first making its output byte-identical to the current `styles.css`.

## Analytics and cookie consent

`assets/js/analytics.js` controls Google Analytics 4 (`G-B6729NK2BJ`):

- It loads only on `xorify.com` and `www.xorify.com`. Local and preview traffic is never recorded.
- It loads only after the visitor selects **Accept** in the cookie banner (UK GDPR / PECR). **Reject** is offered with equal prominence. Google signals and ad personalisation are switched off.
- The choice is stored in `localStorage` under `xorify-analytics-consent`. **Reject** after **Accept** deletes the `_ga` cookies and reloads the page so GA stops.
- **Cookie settings** in each page footer (`data-cookie-settings`) reopens the banner. The banner links to `cookies.html`.

New pages need this one line in `<head>`:

```html
<script src="assets/js/analytics.js" defer></script>
```

Never paste the standard Google tag snippet into a page. `scripts/check_site.py` will reject it.

### Measurement plan

Events are sent with `window.xorifyTrack(name, params)`. It does nothing unless GA is loaded (production and consent). On localhost and previews it logs `[analytics] event (not sent)` to the console so events can be tested. Identical events within 1.5 seconds are dropped. **Never pass personal data** (names, emails, phone numbers, free text) as parameters.

| Event | Trigger | Parameters | Purpose | KPI |
|---|---|---|---|---|
| `page_view` | Every page load (GA automatic) | page path, title | Traffic and content reach | Sessions, views per page |
| `generate_lead` | Enquiry form accepted by the Worker (success response only) | `form_id`, `page_path` | Count enquiries by page | Leads; lead conversion rate (leads ÷ sessions) |
| `click_tel` | Click on any `tel:` link | `link_location` (header/content/footer) | Phone intent | Phone clicks per week |
| `click_email` | Click on any `mailto:` link | `link_location` | Email intent | Email clicks per week |
| `cta_click` | Click on a `.tf-btn` link or any link with `data-track-cta` | `cta_text` (button label), `link_path`, `link_location` | Which calls to action work | CTA click-through rate |
| `assessment_start` | First answer in the home page quick check | `assessment` | Engagement with the quick check | Starts ÷ home page views |
| `assessment_complete` | Health check result saved, or growth estimate calculated | `assessment` | Completion of tools | Completions ÷ starts |

Recommended in the GA4 admin (owner action): mark `generate_lead` as a key event; set data retention to 2 months unless longer is needed; keep Google signals off.

## Forms

**Do not submit the forms on the live site to test them.** Each submission sends a real enquiry. The automated tests use a mocked endpoint.

| Form | Where | Destination |
|---|---|---|
| Contact / enquiry | `index.html`, `about.html`, `service.html`, `work.html`, `contact.html` | Cloudflare Worker `xorifybrevo.brynsteer.workers.dev`, which emails the enquiry to the Xorify inbox through Brevo |
| Enquiry | `service-single.html` (noindex, not in navigation) | Same Cloudflare Worker and `forms.js` handling as the other enquiry forms (moved from FormSubmit in Phase 3); also sends `business_name` |
| Growth value assessment | `about.html`, `service.html`, `work.html`, `service-single.html` | Calculated in the browser. Nothing is sent |
| Visibility quick check and health check | `index.html`, `business_visibility_health_*.html` | Calculated in the browser. The health check keeps its result in `sessionStorage` |

Worker forms carry `data-ajax-form` and are handled by `assets/js/forms.js`: field-level accessible errors (focus moves to the first problem), honeypot (`botcheck`), no double submission, a 15-second timeout, a live status message and the `generate_lead` event. Without JavaScript the form still posts normally and the Worker replies with a plain page.

Each marketing checkbox is sent with a hidden `consent_version` (currently `2026-12-14`), and `forms.js` adds `source_page`. The Worker subscribes someone only when the box is ticked **and** `consent_version` names wording it knows; it then uses Brevo double opt-in. **If you change the checkbox wording, add a new version to the Worker's `CONSENT_VERSIONS` and update `consent_version` on every form in the same release.** The Worker's source and configuration are not in this repository; they are documented in the form handler remediation report (14 Dec 2026).

## Security headers

`vercel.json` sets these headers on every response:

- `Content-Security-Policy` (**enforced**; no inline scripts are allowed, so never add `<script>` blocks or `onclick=` attributes; put code in `assets/js/`)
- `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`

If you add a third-party script, font, iframe, API or form endpoint, add its origin to the matching CSP directive (`script-src`, `font-src`, `frame-src`, `connect-src`, `form-action`) and run `npm run browser` in `tests/`, which fails on any CSP violation. The `vercel.live` and `pusher.com` entries allow Vercel's preview toolbar.

Third-party embeds must not load before the visitor asks: the contact page map uses a click-to-load placeholder (`data-embed-src`, handled in `main.js`).

## Accessibility conventions

- One `<h1>` per page, no skipped heading levels. To keep a look while changing level, add a size class (`<h2 class="h5">`).
- Every form control has a `<label for>`. Non-native buttons need `role="button"` and `tabindex="0"`; `main.js` adds Enter/Space support.
- Small brand-red text on light backgrounds uses `var(--brand-text)` (#CC2810), not `var(--brand)`, to meet 4.5:1.
- Animations must respect `prefers-reduced-motion` (see `reduceMotion` in `main.js` and `gsapAnimation.js`).

## Recovering this project

```bash
git clone https://github.com/Bryn-Steer/Xorify.git ~/Xorify
```

Nothing needs installing to run the site, and there are no secrets to restore. For the test suite, run `npm ci` in `tests/`.
