/**
 * Xorify pricing interaction
 *
 * Controls the expandable pricing cards.
 * On desktop, only one package stays open at a time.
 * On mobile, visitors can keep multiple packages open
 * while comparing the services.
 */

(() => {
    "use strict";

    const pricingSection = document.querySelector(".xp-pricing");

    if (!pricingSection) {
        return;
    }

    const plans = Array.from(
        pricingSection.querySelectorAll("[data-xp-plan]")
    );

    const desktopQuery = window.matchMedia("(min-width: 741px)");

    /**
     * Opens or closes one pricing card.
     */
    const setPlanState = (plan, shouldOpen) => {
        const button = plan.querySelector(".xp-plan__toggle");

        if (!button) {
            return;
        }

        const detailsId = button.getAttribute("aria-controls");

        if (!detailsId) {
            return;
        }

        const details = document.getElementById(detailsId);

        if (!details) {
            return;
        }

        const label = button.querySelector(
            ".xp-plan__toggle-label"
        );

        const planName = plan.dataset.xpPlan;

        plan.classList.toggle("is-open", shouldOpen);

        button.setAttribute(
            "aria-expanded",
            String(shouldOpen)
        );

        details.setAttribute(
            "aria-hidden",
            String(!shouldOpen)
        );

        if (!label) {
            return;
        }

        const labels = {
            website: {
                open: "Hide full website scope",
                closed: "View full website scope"
            },

            visibility: {
                open: "Hide full visibility scope",
                closed: "View full visibility scope"
            },

            automation: {
                open: "Hide full automation scope",
                closed: "View full automation scope"
            }
        };

        const planLabels = labels[planName];

        if (!planLabels) {
            return;
        }

        label.textContent = shouldOpen
            ? planLabels.open
            : planLabels.closed;
    };

    /**
     * On desktop, close every card except the one
     * the visitor has just opened.
     */
    const closeOtherPlans = activePlan => {
        if (!desktopQuery.matches) {
            return;
        }

        plans.forEach(plan => {
            if (plan === activePlan) {
                return;
            }

            setPlanState(plan, false);
        });
    };

    /**
     * Add the interaction to each pricing card.
     */
    plans.forEach(plan => {
        const button = plan.querySelector(
            ".xp-plan__toggle"
        );

        if (!button) {
            return;
        }

        button.addEventListener("click", () => {
            const isOpen =
                button.getAttribute("aria-expanded") === "true";

            const shouldOpen = !isOpen;

            if (shouldOpen) {
                closeOtherPlans(plan);
            }

            setPlanState(plan, shouldOpen);
        });
    });

    /**
     * If the visitor resizes from mobile to desktop
     * while several sections are open, keep only
     * the first open section expanded.
     */
    const normaliseOpenPlans = () => {
        if (!desktopQuery.matches) {
            return;
        }

        const openPlans = plans.filter(plan =>
            plan.classList.contains("is-open")
        );

        openPlans
            .slice(1)
            .forEach(plan => {
                setPlanState(plan, false);
            });
    };

    if (
        typeof desktopQuery.addEventListener === "function"
    ) {
        desktopQuery.addEventListener(
            "change",
            normaliseOpenPlans
        );
    } else if (
        typeof desktopQuery.addListener === "function"
    ) {
        desktopQuery.addListener(
            normaliseOpenPlans
        );
    }
})();
