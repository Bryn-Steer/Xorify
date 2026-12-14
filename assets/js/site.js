/*!
 * Xorify site behaviour: mobile navigation and the planning tools.
 * No dependencies. Everything on the page works without it; this only adds convenience.
 * The planning tools run in the browser: nothing typed into them is sent or stored.
 */
(function () {
    "use strict";

    /* Mobile navigation */
    var toggle = document.querySelector(".menu-btn");
    var nav = document.getElementById("site-nav");
    if (toggle && nav) {
        var setOpen = function (open) {
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
            nav.classList.toggle("is-open", open);
        };
        toggle.addEventListener("click", function () {
            setOpen(toggle.getAttribute("aria-expanded") !== "true");
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
                setOpen(false);
                toggle.focus();
            }
        });
        window.matchMedia("(min-width: 1024px)").addEventListener("change", function () { setOpen(false); });
    }

    /* Contact page: preselect the service named in a link such as contact.html?service=website */
    var svc = document.querySelector("select[name=service_required]");
    var wanted = window.location.search.match(/[?&]service=([a-z-]+)/);
    if (svc && wanted) {
        var map = { website: "A new website", visibility: "Monthly growth support", seo: "Search and local visibility",
            content: "Content and photography", "paid-media": "Paid media", automation: "AI and automation" };
        Array.prototype.forEach.call(svc.options, function (o) { if (o.text === map[wanted[1]]) svc.value = o.value || o.text; });
    }

    var money = function (n) {
        return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(n);
    };
    var track = function (name) {
        if (typeof window.xorifyTrack === "function") window.xorifyTrack(name, { tool: name });
    };

    /* Break-even check: how many extra customers a monthly service has to win to pay for itself.
       Arithmetic only. It does not predict results. */
    var be = document.getElementById("breakeven");
    if (be) {
        be.addEventListener("submit", function (e) {
            e.preventDefault();
            var cost = Number(be.elements.plan.value);
            var value = Number(be.elements.value.value);
            var margin = Number(be.elements.margin.value);
            var out = document.getElementById("breakeven-result");
            var field = be.elements.value;
            var err = document.getElementById("value-error");
            if (!value || value <= 0 || !margin || margin <= 0 || margin > 100) {
                field.setAttribute("aria-invalid", "true");
                err.hidden = false;
                field.focus();
                out.hidden = true;
                return;
            }
            field.removeAttribute("aria-invalid");
            err.hidden = true;
            var profitPerCustomer = value * (margin / 100);
            var needed = Math.ceil(cost / profitPerCustomer);
            document.getElementById("be-needed").textContent = needed === 1 ? "1 new customer" : needed + " new customers";
            document.getElementById("be-detail").textContent =
                "At " + money(value) + " per customer and a " + margin + "% margin, each new customer contributes about " +
                money(profitPerCustomer) + ". A " + money(cost) + " monthly service needs " + needed +
                (needed === 1 ? " extra customer" : " extra customers") + " a month to cover its cost.";
            var verdict = document.getElementById("be-verdict");
            if (needed <= 2) verdict.textContent = "A low bar. If you can win a couple of extra customers a month from better visibility, ongoing work is likely to be worth testing.";
            else if (needed <= 8) verdict.textContent = "Reasonable, but worth checking against how many enquiries you get now and how many you convert.";
            else verdict.textContent = "A high bar for a monthly retainer. A one-off website or a smaller, focused piece of work may be the better place to start.";
            out.hidden = false;
            out.focus();
            track("breakeven_check");
        });
    }

    /* Visibility self-check: six statements, an honest indication of priority. */
    var sc = document.getElementById("selfcheck");
    if (sc) {
        sc.addEventListener("submit", function (e) {
            e.preventDefault();
            var ticked = sc.querySelectorAll("input[type=checkbox]:checked").length;
            var out = document.getElementById("selfcheck-result");
            var title = document.getElementById("sc-title");
            var body = document.getElementById("sc-body");
            if (ticked <= 1) {
                title.textContent = ticked + " of 6: visibility is probably not your constraint";
                body.textContent = "You may not need a monthly visibility service. Look first at pricing, capacity, service quality or sales follow-up. A short call will tell you whether anything online is holding you back.";
            } else if (ticked <= 3) {
                title.textContent = ticked + " of 6: some focused work would help";
                body.textContent = "There are specific gaps worth fixing. A one-off website improvement or a local search set-up may be enough before you commit to anything monthly.";
            } else {
                title.textContent = ticked + " of 6: visibility is likely limiting growth";
                body.textContent = "Several of the basics are not working together. Consistent monthly work on search, content and conversion is likely to make a measurable difference. We will confirm that in a review before you commit.";
            }
            out.hidden = false;
            out.focus();
            track("visibility_selfcheck");
        });
    }
})();
