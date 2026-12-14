/*!
 * Growth value assessment (about, service, service-single and work pages).
 * Runs entirely in the browser: answers are never sent anywhere.
 */
(function () {
    "use strict";
    var form = document.getElementById("xorifyAssessmentForm");
    if (!form) return;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const monthlyProfit = Number(document.getElementById("monthlyProfit").value) || 0;
        const enquiries = Number(document.getElementById("enquiries").value) || 0;
        const customers = Number(document.getElementById("customers").value) || 0;

        const problem = document.getElementById("problem").value;
        const websiteQuality = Number(document.getElementById("websiteQuality").value);
        const seoVisibility = Number(document.getElementById("seoVisibility").value);
        const contentConsistency = Number(document.getElementById("contentConsistency").value);
        const automation = Number(document.getElementById("automation").value);
        const socialStrength = Number(document.getElementById("socialStrength").value);
        const aiVisibility = Number(document.getElementById("aiVisibility").value);

        let scaleScore = 0;

        if (problem === "content" || problem === "ai") scaleScore += 3;
        if (contentConsistency <= 2) scaleScore += 2;
        if (socialStrength <= 2) scaleScore += 2;
        if (aiVisibility >= 3) scaleScore += 3;
        if (monthlyProfit > 5000) scaleScore += 2;
        if (enquiries > 20) scaleScore += 1;

        const recommendScale = scaleScore >= 7;

        // Listed package prices (index.html pricing section): Visibility £695/month,
        // AI Automation £895/month. The fuller recommendation combines both.
        const packageName = recommendScale ? "Visibility + AI Automation" : "Visibility";
        const packageCost = recommendScale ? (695 + 895) * 12 : 695 * 12;

        let weaknessScore = 0;
        weaknessScore += 4 - websiteQuality;
        weaknessScore += 4 - seoVisibility;
        weaknessScore += 4 - contentConsistency;
        weaknessScore += 4 - automation;
        weaknessScore += 4 - socialStrength;

        let uplift;

        if (recommendScale) {
            uplift = 0.15 + Math.min(weaknessScore * 0.015, 0.20);
        } else {
            uplift = 0.05 + Math.min(weaknessScore * 0.0075, 0.10);
        }

        const currentAnnualProfit = monthlyProfit * 12;
        const projectedAnnualProfit = currentAnnualProfit * (1 + uplift);
        const estimatedExtraProfit = projectedAnnualProfit - currentAnnualProfit;
        const estimatedNetValue = estimatedExtraProfit - packageCost;

        const weaknesses = [];

        if (websiteQuality <= 2) {
            weaknesses.push({
                title: "Website clarity and conversion",
                fix: "We improve your website structure, copy, calls to action and user journey so more visitors understand your offer and take action."
            });
        }

        if (seoVisibility <= 2) {
            weaknesses.push({
                title: "Search visibility",
                fix: "We strengthen your SEO foundations, optimise key pages and build a clearer search strategy so more customers can find you."
            });
        }

        if (contentConsistency <= 2) {
            weaknesses.push({
                title: "Content consistency",
                fix: "We create a content system that keeps your brand visible, trustworthy and relevant across social platforms."
            });
        }

        if (automation <= 2) {
            weaknesses.push({
                title: "Manual admin and missed follow up",
                fix: "We connect lead capture, CRM organisation, booking flows and automation so fewer enquiries are lost."
            });
        }

        if (aiVisibility >= 3) {
            weaknesses.push({
                title: "AI visibility and GEO tracking",
                fix: "We help track and improve your visibility across ChatGPT, Perplexity and Google AI Overviews while monitoring competitors and market trends."
            });
        }

        if (weaknesses.length < 3) {
            weaknesses.push({
                title: "Growth consistency",
                fix: "We provide monthly reporting, strategy and clear actions so growth does not rely on guesswork."
            });
        }

        const topWeaknesses = weaknesses.slice(0, 3);

        document.getElementById("packageName").textContent = packageName;

        document.getElementById("packageReason").textContent = recommendScale
            ? "You are ready for a full growth system covering content, SEO, AI visibility, competitor research, automation and ongoing execution."
            : "You need a strong monthly foundation that improves your website, SEO, enquiries and customer journey without the cost of an internal team.";

        document.getElementById("weaknessList").innerHTML = topWeaknesses.map(item => `
            <div class="assessment-weakness">
                <strong>${item.title}</strong>
            </div>
        `).join("");

        document.getElementById("fixList").innerHTML = topWeaknesses.map(item => `
            <div class="assessment-weakness">
                <strong>${item.title}</strong><br>
                ${item.fix}
            </div>
        `).join("");

        document.getElementById("currentProfit").textContent = formatMoney(currentAnnualProfit);
        document.getElementById("projectedProfit").textContent = formatMoney(projectedAnnualProfit);
        document.getElementById("extraProfit").textContent = formatMoney(estimatedExtraProfit);
        document.getElementById("netValue").textContent = formatMoney(estimatedNetValue);

        document.getElementById("assessmentResult").classList.add("show");
        document.getElementById("assessmentResult").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });

    if (typeof window.xorifyTrack === "function") {
        window.xorifyTrack("assessment_complete", { assessment: "growth_value_estimate" });
    }
    });

    function formatMoney(value) {
        return new Intl.NumberFormat("en-GB", {
            style: "currency",
            currency: "GBP",
            maximumFractionDigits: 0
        }).format(value);
    }
})();
