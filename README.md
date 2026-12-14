# Xorify website

Source for **https://www.xorify.com**, the website of Xorify Ltd, a Manchester digital growth agency.

It is a **static site**: hand-written HTML, CSS and JavaScript (Bootstrap 5, GSAP, Swiper, jQuery). There is no framework, no build step, no `package.json` and no environment variables. Vercel serves the files exactly as they are in the repository.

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

```bash
python3 scripts/check_site.py
```

The script uses only the Python standard library. It fails if any of these are true:

- a local link, image, script or CSS `url()` is broken
- a page is missing its doctype, `lang`, title or meta description
- a page blocks zooming
- a page that search engines should index has no www canonical URL or is missing from `sitemap.xml`
- Google Analytics is loaded anywhere except through `assets/js/analytics.js`
- Google Fonts are requested from Google's servers
- a link that opens a new tab has no `rel="noopener"`
- an image has no `alt` attribute

GitHub Actions runs the same check on every pull request and on every push to a branch other than `main` (`.github/workflows/site-checks.yml`).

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
  404.html                    Custom not-found page (Vercel serves it automatically)
assets/
  css/styles.css              Main stylesheet (see "Styles" below)
  css/*.css                   Vendor CSS and page-specific CSS
  js/main.js, carousel.js, gsapAnimation.js   Site behaviour
  js/analytics.js             Consent-aware, production-only Google Analytics loader
  js/*.min.js                 Vendor libraries (jQuery, Bootstrap, GSAP, Swiper)
  fonts/fonts.css, fonts/files/   Self-hosted Urbanist and Roboto (SIL Open Font Licence)
  icon/icomoon/               Icon font. selection.json re-imports it into the IcoMoon app
  images/, documents/         Images and downloadable PDFs
scripts/check_site.py         Static checks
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
- It loads only after the visitor selects **Accept** in the cookie banner (UK GDPR / PECR). **Reject** is offered with equal prominence.
- The choice is stored in `localStorage` under `xorify-analytics-consent`.
- The **Cookies** link in each page footer (`data-cookie-settings`) reopens the banner.

New pages need this one line in `<head>`:

```html
<script src="assets/js/analytics.js" defer></script>
```

Never paste the standard Google tag snippet into a page. `scripts/check_site.py` will reject it.

## Forms

**Do not submit the forms on the live site to test them.** Each submission sends a real email.

| Form | Where | Destination |
|---|---|---|
| Contact / enquiry | `index.html`, `about.html`, `service.html`, `work.html`, `contact.html` | Cloudflare Worker `xorifybrevo.brynsteer.workers.dev`, which forwards to Brevo |
| Enquiry | `service-single.html` | FormSubmit.co, with the `_honey` spam trap |
| Visibility assessment | `about.html`, `service.html`, `work.html`, `service-single.html` | Calculated in the browser. Nothing is sent |

## Security headers

`vercel.json` sets these headers on every response:

- `X-Content-Type-Options`
- `Referrer-Policy`
- `X-Frame-Options`
- `Permissions-Policy`
- `Cross-Origin-Opener-Policy`

The Content Security Policy runs in **report-only** mode. It logs violations in the browser console but blocks nothing. Once the forms have been confirmed to work under it, rename the header to `Content-Security-Policy` to enforce it. If you add a third-party script, font, iframe or form endpoint, add its origin to the policy.

## Recovering this project

```bash
git clone https://github.com/Bryn-Steer/Xorify.git ~/Xorify
```

Nothing needs installing, and there are no secrets to restore.
