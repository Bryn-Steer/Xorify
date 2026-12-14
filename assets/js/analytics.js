/*!
 * Xorify analytics loader
 *
 * Loads Google Analytics 4 only when both of these are true:
 *   1. The page is served from a production hostname (xorify.com or www.xorify.com),
 *      so local development and Vercel preview traffic never reaches GA.
 *   2. The visitor has accepted analytics cookies (UK GDPR / PECR).
 *
 * The consent banner shows on every host, including previews, so it can be reviewed.
 * The visitor's choice is kept in localStorage. Any element with the attribute
 * data-cookie-settings reopens the banner so the choice can be changed.
 *
 * Events (see the measurement plan in the README): window.xorifyTrack(name, params)
 * sends a GA4 event only when GA is loaded (production + consent). Elsewhere it logs
 * to the console so events can be tested on localhost and previews. Never pass
 * personal data (names, emails, phone numbers, free text) as parameters.
 */
(function () {
    "use strict";

    var GA_ID = "G-B6729NK2BJ";
    var PRODUCTION_HOSTS = ["xorify.com", "www.xorify.com"];
    var STORAGE_KEY = "xorify-analytics-consent"; // "granted" | "denied"

    var isProduction = PRODUCTION_HOSTS.indexOf(window.location.hostname) !== -1;
    var gaLoaded = false;
    var banner = null;

    window.dataLayer = window.dataLayer || [];
    function gtag() {
        window.dataLayer.push(arguments);
    }

    function readChoice() {
        try {
            return window.localStorage.getItem(STORAGE_KEY);
        } catch (e) {
            return null;
        }
    }

    function saveChoice(value) {
        try {
            window.localStorage.setItem(STORAGE_KEY, value);
        } catch (e) {
            /* Storage unavailable: the choice applies to this page view only. */
        }
    }

    function loadAnalytics() {
        if (gaLoaded) return;
        if (!isProduction) {
            if (window.console) console.info("[analytics] Google Analytics is disabled on " + window.location.hostname);
            return;
        }
        gaLoaded = true;
        window.gtag = gtag;
        gtag("js", new Date());
        gtag("config", GA_ID, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false
        });
        var script = document.createElement("script");
        script.async = true;
        script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
        document.head.appendChild(script);
    }

    // Events: one call per user action, de-duplicated within a short window.
    var lastEvent = { key: "", at: 0 };
    function track(name, params) {
        params = params || {};
        var key = name + "|" + JSON.stringify(params);
        var now = Date.now();
        if (key === lastEvent.key && now - lastEvent.at < 1500) return;
        lastEvent = { key: key, at: now };
        if (gaLoaded && window.gtag) {
            window.gtag("event", name, params);
        } else if (!isProduction && window.console) {
            console.info("[analytics] event (not sent):", name, params);
        }
    }

    function linkPath(href) {
        try {
            var url = new URL(href, window.location.href);
            return url.origin === window.location.origin ? url.pathname : url.hostname;
        } catch (e) {
            return "";
        }
    }

    function onClick(event) {
        var link = event.target && event.target.closest && event.target.closest("a[href]");
        if (!link) return;
        var href = link.getAttribute("href") || "";
        var location = link.closest("header") ? "header" : link.closest("footer") ? "footer" : "content";
        if (href.indexOf("tel:") === 0) {
            track("click_tel", { link_location: location });
        } else if (href.indexOf("mailto:") === 0) {
            track("click_email", { link_location: location });
        } else if (link.hasAttribute("data-track-cta") || /(^|\s)tf-btn(\s|$)/.test(link.className)) {
            track("cta_click", {
                cta_text: (link.getAttribute("data-track-cta") || link.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60),
                link_path: linkPath(href),
                link_location: location
            });
        }
    }

    function removeAnalyticsCookies() {
        var host = window.location.hostname;
        var domains = ["", host, "." + host.replace(/^www\./, "")];
        document.cookie.split(";").forEach(function (cookie) {
            var name = cookie.split("=")[0].trim();
            if (name === "_ga" || name.indexOf("_ga_") === 0 || name === "_gid") {
                domains.forEach(function (domain) {
                    document.cookie =
                        name + "=; Max-Age=0; path=/" + (domain ? "; domain=" + domain : "");
                });
            }
        });
    }

    var STYLES =
        ".xc-banner{position:fixed;left:16px;bottom:16px;z-index:2147483000;max-width:380px;" +
        "width:calc(100% - 32px);box-sizing:border-box;padding:20px;border-radius:20px;background:#fff;" +
        "color:#202020;box-shadow:0 10px 40px rgba(0,0,0,.16);font-family:Urbanist,'Helvetica Neue',Arial,sans-serif;" +
        "font-size:15px;line-height:1.5}" +
        ".xc-banner[hidden]{display:none}" +
        ".xc-banner p{margin:0 0 16px}" +
        ".xc-banner a{color:inherit;text-decoration:underline}" +
        ".xc-banner .xc-title{font-weight:700;font-size:16px;margin:0 0 6px}" +
        ".xc-actions{display:flex;gap:10px;flex-wrap:wrap}" +
        ".xc-btn{flex:1 1 0;min-height:44px;padding:10px 18px;border:0;border-radius:999px;background:#202020;" +
        "color:#fff;font:inherit;font-weight:600;text-align:center;cursor:pointer}" +
        ".xc-btn:hover{background:#cc2810}" +
        ".xc-btn:focus-visible{outline:3px solid #cc2810;outline-offset:2px}";

    function buildBanner() {
        var style = document.createElement("style");
        style.textContent = STYLES;
        document.head.appendChild(style);

        banner = document.createElement("section");
        banner.className = "xc-banner";
        banner.setAttribute("aria-label", "Cookie choices");
        banner.hidden = true;
        banner.innerHTML =
            '<p class="xc-title">Cookies</p>' +
            "<p>We'd like to use Google Analytics cookies to understand how visitors use our website. " +
            "They are only set if you accept, and you can change your choice at any time. " +
            '<a href="cookies.html">Cookie policy</a></p>' +
            '<div class="xc-actions">' +
            '<button type="button" class="xc-btn" data-choice="denied">Reject</button>' +
            '<button type="button" class="xc-btn" data-choice="granted">Accept</button>' +
            "</div>";
        banner.addEventListener("click", function (event) {
            var choice = event.target && event.target.getAttribute("data-choice");
            if (!choice) return;
            var previous = readChoice();
            saveChoice(choice);
            banner.hidden = true;
            if (choice === "granted") {
                loadAnalytics();
            } else {
                removeAnalyticsCookies();
                // An already-loaded GA tag cannot be unloaded; reload so it stops.
                if (previous === "granted" && gaLoaded) window.location.reload();
            }
        });
        document.body.appendChild(banner);
    }

    function showBanner() {
        if (!banner) buildBanner();
        banner.hidden = false;
        var first = banner.querySelector("button");
        if (first) first.focus({ preventScroll: true });
    }

    function init() {
        var choice = readChoice();
        if (choice === "granted") {
            loadAnalytics();
        } else if (choice !== "denied") {
            if (!banner) buildBanner();
            banner.hidden = false;
        }
        document.addEventListener("click", onClick, true);
        document.addEventListener("click", function (event) {
            var trigger = event.target && event.target.closest && event.target.closest("[data-cookie-settings]");
            if (!trigger) return;
            event.preventDefault();
            showBanner();
        });
    }

    window.xorifyCookieSettings = showBanner;
    window.xorifyTrack = track;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
