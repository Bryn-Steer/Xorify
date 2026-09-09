(() => {
    "use strict";


    /* =====================================================
       STORAGE
       ===================================================== */

    const storageKey =
        "xorify_visibility_health_result";


    /* =====================================================
       PAGE ELEMENTS
       ===================================================== */

    const missingResult =
        document.getElementById(
            "results_missing"
        );

    const overallScoreElement =
        document.getElementById(
            "results_score"
        );

    const scoreStatusElement =
        document.getElementById(
            "results_score_status"
        );

    const scoreSummaryElement =
        document.getElementById(
            "results_score_summary"
        );

    const businessIntroElement =
        document.getElementById(
            "results_business_intro"
        );

    const contextTitleElement =
        document.getElementById(
            "results_context_title"
        );

    const contextTextElement =
        document.getElementById(
            "results_context_text"
        );

    const priorityGrid =
        document.getElementById(
            "results_priority_grid"
        );

    const nextStepsTitle =
        document.getElementById(
            "results_next_steps_title"
        );

    const nextStepsIntro =
        document.getElementById(
            "results_next_steps_intro"
        );

    const stepOneTitle =
        document.getElementById(
            "results_step_one_title"
        );

    const stepOneText =
        document.getElementById(
            "results_step_one_text"
        );

    const stepTwoTitle =
        document.getElementById(
            "results_step_two_title"
        );

    const stepTwoText =
        document.getElementById(
            "results_step_two_text"
        );

    const recommendationTitle =
        document.getElementById(
            "results_recommendation_title"
        );

    const recommendationText =
        document.getElementById(
            "results_recommendation_text"
        );

    const recommendationReason =
        document.getElementById(
            "results_recommendation_reason"
        );

    const serviceType =
        document.getElementById(
            "results_service_type"
        );

    const servicePrice =
        document.getElementById(
            "results_service_price"
        );

    const serviceName =
        document.getElementById(
            "results_service_name"
        );

    const serviceDescription =
        document.getElementById(
            "results_service_description"
        );

    const primaryCta =
        document.getElementById(
            "results_primary_cta"
        );

    const printButton =
        document.getElementById(
            "results_print_button"
        );


    /* =====================================================
       CATEGORY INFORMATION
       ===================================================== */

    const categories = {

        website: {

            label:
                "Website and conversion",

            explanation: {
                strong:
                    "Your website appears to communicate the business clearly and gives customers a reasonable route towards taking action.",

                moderate:
                    "Your website is doing some of its job, but clarity, trust or conversion could still be creating unnecessary friction.",

                weak:
                    "Your website appears to be one of the main points of friction. Customers may be reaching the business without receiving enough clarity, confidence or direction."
            },

            action:
                "Review the structure, mobile experience, calls to action, proof and enquiry journey before investing in additional traffic.",

            shortAction:
                "Strengthen the website journey"

        },


        search: {

            label:
                "Search and local visibility",

            explanation: {
                strong:
                    "The business appears reasonably discoverable when customers are already searching for the services you provide.",

                moderate:
                    "Some search foundations appear healthy, but customers may still struggle to find you consistently across important services or locations.",

                weak:
                    "Search visibility appears to be limiting discovery. Customers with existing buying intent may be finding competitors before they find you."
            },

            action:
                "Strengthen service pages, local relevance, Google Business Profile information and consistency across important business listings.",

            shortAction:
                "Improve search and local discovery"

        },


        content: {

            label:
                "Content and brand presence",

            explanation: {
                strong:
                    "Your content appears to keep the business reasonably visible and communicates useful evidence of what customers can expect.",

                moderate:
                    "The business is producing some useful content, but consistency or commercial purpose could be stronger.",

                weak:
                    "Your content presence appears inconsistent or underdeveloped. The business may disappear from customers' attention between buying moments."
            },

            action:
                "Create a consistent content system centred on useful customer questions, real work, expertise, proof and commercial priorities.",

            shortAction:
                "Build a consistent content system"

        },


        trust: {

            label:
                "Trust and proof",

            explanation: {
                strong:
                    "Customers appear to have access to useful evidence that reduces the risk of choosing the business.",

                moderate:
                    "There is some useful proof, but customers may still need to work too hard to verify the quality or credibility of the business.",

                weak:
                    "Trust appears to be a major constraint. Claims about quality may not currently be supported by enough visible reviews, case studies or evidence."
            },

            action:
                "Make reviews, previous work, results, credentials and authentic evidence much easier to discover throughout the customer journey.",

            shortAction:
                "Increase visible trust and proof"

        },


        journey: {

            label:
                "Customer journey",

            explanation: {
                strong:
                    "Interested customers appear to have a relatively clear route from discovery through to enquiry and follow up.",

                moderate:
                    "The customer journey works in places, but there may still be gaps between interest, enquiry and follow up.",

                weak:
                    "The customer journey appears fragmented. Interested customers may be getting lost before they become a genuine sales opportunity."
            },

            action:
                "Simplify enquiry routes, response handling and follow up so customers do not disappear after showing interest.",

            shortAction:
                "Reduce enquiry and follow up friction"

        },


        measurement: {

            label:
                "Measurement",

            explanation: {
                strong:
                    "The business appears to have a reasonable understanding of how customers arrive and which activity creates meaningful actions.",

                moderate:
                    "Some useful information exists, but marketing decisions may still rely partly on assumptions.",

                weak:
                    "Measurement is a major blind spot. The business may be spending time or money without knowing which activity actually creates enquiries."
            },

            action:
                "Track meaningful actions such as calls, forms, bookings and purchases, then connect those outcomes back to the channels that generated them.",

            shortAction:
                "Measure what actually creates enquiries"

        },


        ai: {

            label:
                "AI search readiness",

            explanation: {
                strong:
                    "Your online information appears reasonably clear and consistent for modern search systems to understand.",

                moderate:
                    "The foundations exist, but your business information, authority or customer focused content could be clearer.",

                weak:
                    "Your business may be difficult for modern search systems to confidently interpret, verify or recommend."
            },

            action:
                "Improve service information, structured business details, consistency, authority signals and useful customer focused content.",

            shortAction:
                "Improve AI search readiness"

        }

    };


    /* =====================================================
       SCORE STATES
       ===================================================== */

    const getCategoryState =
        score => {

            if (score >= 75) {
                return "strong";
            }

            if (score >= 50) {
                return "moderate";
            }

            return "weak";

        };


    const getOverallState =
        score => {

            if (score >= 80) {

                return {

                    label:
                        "HEALTHY",

                    title:
                        "Your visibility foundations are in good health.",

                    summary:
                        "Your answers suggest that customers can generally find, understand and trust the business without major friction."

                };

            }


            if (score >= 60) {

                return {

                    label:
                        "SOME FRICTION",

                    title:
                        "Your visibility is working, but there are gaps worth fixing.",

                    summary:
                        "The business has several healthy foundations, but a smaller number of weaknesses may still be reducing performance."

                };

            }


            if (score >= 40) {

                return {

                    label:
                        "SIGNIFICANT FRICTION",

                    title:
                        "Visibility is likely limiting opportunities.",

                    summary:
                        "Multiple parts of the customer journey appear to be creating friction between discovery, trust and enquiry."

                };

            }


            return {

                label:
                    "SYSTEMIC FRICTION",

                title:
                    "Your customer facing systems need attention.",

                summary:
                    "Several important areas appear disconnected or underdeveloped. More attention alone is unlikely to solve the underlying problem."

            };

        };


    /* =====================================================
       READ SAVED RESULT
       ===================================================== */

    const readResult = () => {

        try {

            const stored =
                sessionStorage.getItem(
                    storageKey
                );


            if (!stored) {
                return null;
            }


            const result =
                JSON.parse(
                    stored
                );


            if (
                !result ||
                typeof result !== "object"
            ) {
                return null;
            }


            if (
                typeof result.overallScore !==
                    "number" ||
                !result.scores
            ) {
                return null;
            }


            return result;

        } catch (error) {

            console.error(
                "Unable to read visibility health result.",
                error
            );


            return null;

        }

    };


    /* =====================================================
       MISSING RESULT
       ===================================================== */

    const showMissingResult = () => {

        if (missingResult) {

            missingResult.hidden =
                false;

        }

    };


    /* =====================================================
       BUSINESS INTRO
       ===================================================== */

    const renderBusinessIntro =
        result => {

            if (!businessIntroElement) {
                return;
            }


            const business =
                result.business || {};


            if (business.name) {

                businessIntroElement.textContent =
                    `${business.name} has been assessed across the customer journey from discovery through to enquiry and measurement.`;

                return;

            }


            businessIntroElement.textContent =
                "Your answers have been assessed across the customer journey from discovery through to enquiry and measurement.";

        };


    /* =====================================================
       OVERALL RESULT
       ===================================================== */

    const renderOverallResult =
        result => {

            const state =
                getOverallState(
                    result.overallScore
                );


            if (overallScoreElement) {

                overallScoreElement.textContent =
                    String(
                        result.overallScore
                    );

            }


            if (scoreStatusElement) {

                scoreStatusElement.textContent =
                    state.label;

            }


            if (scoreSummaryElement) {

                scoreSummaryElement.textContent =
                    state.summary;

            }


            if (contextTitleElement) {

                contextTitleElement.textContent =
                    state.title;

            }


            if (contextTextElement) {

                if (
                    result.overallScore >= 80
                ) {

                    contextTextElement.textContent =
                        "Your overall result is strong, but the individual category scores are still useful. One weaker area can remain hidden inside an otherwise healthy average.";

                } else if (
                    result.overallScore >= 60
                ) {

                    contextTextElement.textContent =
                        "The business appears to have a reasonable visibility foundation. The next decision is whether your weaker scores represent one isolated constraint or several connected problems.";

                } else {

                    contextTextElement.textContent =
                        "The overall score indicates meaningful friction, but the number alone does not tell you what to buy. The category distribution tells us whether the problem is concentrated or systemic.";

                }

            }

        };


    /* =====================================================
       CATEGORY RESULTS
       ===================================================== */

    const renderCategory =
        (
            key,
            score
        ) => {

            const category =
                categories[key];


            if (!category) {
                return;
            }


            const scoreElement =
                document.getElementById(
                    `results_${key}_score`
                );

            const barElement =
                document.getElementById(
                    `results_${key}_bar`
                );

            const textElement =
                document.getElementById(
                    `results_${key}_text`
                );

            const cardElement =
                document.querySelector(
                    `[data_result_category="${key}"]`
                );


            const state =
                getCategoryState(
                    score
                );


            if (scoreElement) {

                scoreElement.textContent =
                    `${score}`;

            }


            if (textElement) {

                textElement.textContent =
                    category.explanation[
                        state
                    ];

            }


            if (barElement) {

                barElement.style.width =
                    "0%";


                requestAnimationFrame(
                    () => {

                        requestAnimationFrame(
                            () => {

                                barElement.style.width =
                                    `${score}%`;

                            }
                        );

                    }
                );

            }


            if (cardElement) {

                cardElement.setAttribute(
                    "data_score_state",
                    state
                );

            }

        };


    const renderCategories =
        result => {

            Object.entries(
                result.scores
            ).forEach(
                ([key, score]) => {

                    renderCategory(
                        key,
                        score
                    );

                }
            );

        };


    /* =====================================================
       SORTED SCORES
       ===================================================== */

    const getSortedCategories =
        result => {

            return Object.entries(
                result.scores
            )
                .map(
                    ([key, score]) => ({

                        key:
                            key,

                        score:
                            score,

                        label:
                            categories[key]
                                ? categories[key].label
                                : key

                    })
                )
                .sort(
                    (a, b) =>
                        a.score -
                        b.score
                );

        };


    /* =====================================================
       PRIORITY CARDS
       ===================================================== */

    const renderPriorities =
        result => {

            if (!priorityGrid) {
                return;
            }


            const sorted =
                getSortedCategories(
                    result
                );


            const priorities =
                sorted.slice(
                    0,
                    3
                );


            priorityGrid.innerHTML =
                "";


            priorities.forEach(
                (
                    priority,
                    index
                ) => {

                    const category =
                        categories[
                            priority.key
                        ];


                    if (!category) {
                        return;
                    }


                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "results_priority_card";


                    card.innerHTML = `
                        <div class="results_priority_top">

                            <span class="results_priority_rank">
                                PRIORITY ${String(
                                    index + 1
                                ).padStart(2, "0")}
                            </span>

                            <span class="results_priority_value">
                                ${priority.score}/100
                            </span>

                        </div>

                        <h3>
                            ${category.label}
                        </h3>

                        <p>
                            ${category.action}
                        </p>
                    `;


                    priorityGrid.appendChild(
                        card
                    );


                    const categoryCard =
                        document.querySelector(
                            `[data_result_category="${priority.key}"]`
                        );


                    if (categoryCard) {

                        categoryCard.classList.add(
                            "is_priority"
                        );

                    }

                }
            );

        };


    /* =====================================================
       NEXT STEPS
       ===================================================== */

    const renderNextSteps =
        result => {

            const sorted =
                getSortedCategories(
                    result
                );


            const first =
                sorted[0];

            const second =
                sorted[1];


            if (
                !first ||
                !second
            ) {
                return;
            }


            const firstCategory =
                categories[
                    first.key
                ];

            const secondCategory =
                categories[
                    second.key
                ];


            if (nextStepsTitle) {

                if (
                    result.recommendation ===
                    "healthy"
                ) {

                    nextStepsTitle.textContent =
                        "Protect what is already working.";

                } else {

                    nextStepsTitle.textContent =
                        "Fix the weakest links before adding more activity.";

                }

            }


            if (nextStepsIntro) {

                if (
                    result.recommendation ===
                    "healthy"
                ) {

                    nextStepsIntro.textContent =
                        "Your foundations are relatively strong. Improvement should now be selective rather than adding marketing activity simply for the sake of doing more.";

                } else {

                    nextStepsIntro.textContent =
                        "The fastest route forward is usually to remove the biggest customer friction first, then reassess before committing further time or budget.";

                }

            }


            if (
                stepOneTitle &&
                firstCategory
            ) {

                stepOneTitle.textContent =
                    firstCategory.shortAction;

            }


            if (
                stepOneText &&
                firstCategory
            ) {

                stepOneText.textContent =
                    firstCategory.action;

            }


            if (
                stepTwoTitle &&
                secondCategory
            ) {

                stepTwoTitle.textContent =
                    secondCategory.shortAction;

            }


            if (
                stepTwoText &&
                secondCategory
            ) {

                stepTwoText.textContent =
                    secondCategory.action;

            }

        };


    /* =====================================================
       RECOMMENDATION
       ===================================================== */

    const renderHealthyRecommendation =
        result => {

            document.body.setAttribute(
                "data_result_state",
                "healthy"
            );


            if (recommendationTitle) {

                recommendationTitle.textContent =
                    "You probably do not need ongoing visibility support.";

            }


            if (recommendationText) {

                recommendationText.textContent =
                    "Your assessment indicates that the customer facing parts of the business are generally functioning well. There may still be individual improvements worth making, but there is not enough evidence here to justify adding a £695 monthly service.";

            }


            if (recommendationReason) {

                recommendationReason.textContent =
                    "The sensible next step is to protect what is working, monitor performance and only invest when a specific weakness becomes commercially important.";

            }


            if (serviceType) {

                serviceType.textContent =
                    "CURRENT RECOMMENDATION";

            }


            if (servicePrice) {

                servicePrice.textContent =
                    "£0 pcm";

            }


            if (serviceName) {

                serviceName.textContent =
                    "No ongoing package";

            }


            if (serviceDescription) {

                serviceDescription.textContent =
                    "Keep measuring the business and address specific weaknesses only when there is evidence that they are limiting growth.";

            }


            if (primaryCta) {

                primaryCta.textContent =
                    "Discuss the result";

                primaryCta.href =
                    "contact.html";

            }

        };


    const renderWebsiteRecommendation =
        result => {

            document.body.setAttribute(
                "data_result_state",
                "focused"
            );


            if (recommendationTitle) {

                recommendationTitle.textContent =
                    "The website appears to be the primary constraint.";

            }


            if (recommendationText) {

                recommendationText.textContent =
                    "Your wider visibility system appears stronger than the website itself. Sending more customers towards a weak conversion point is unlikely to be the best first investment.";

            }


            if (recommendationReason) {

                recommendationReason.textContent =
                    "Fixing the website first gives your search, content and future campaigns somewhere stronger to send customers. Once that foundation improves, reassess whether ongoing visibility support is still necessary.";

            }


            if (serviceType) {

                serviceType.textContent =
                    "FOCUSED RECOMMENDATION";

            }


            if (servicePrice) {

                servicePrice.textContent =
                    "£995";

            }


            if (serviceName) {

                serviceName.textContent =
                    "Website";

            }


            if (serviceDescription) {

                serviceDescription.textContent =
                    "A focused one off website project designed to improve clarity, trust, mobile usability and conversion before adding more marketing activity.";

            }


            if (primaryCta) {

                primaryCta.innerHTML =
                    `Discuss the website <span>→</span>`;

                primaryCta.href =
                    "contact.html";

            }

        };


    const renderFocusedRecommendation =
        result => {

            document.body.setAttribute(
                "data_result_state",
                "focused"
            );


            const sorted =
                getSortedCategories(
                    result
                );

            const primary =
                sorted[0];

            const category =
                categories[
                    primary.key
                ];


            if (recommendationTitle) {

                recommendationTitle.textContent =
                    "Your problem appears focused rather than systemic.";

            }


            if (recommendationText) {

                recommendationText.textContent =
                    `The weakest area is ${category.label.toLowerCase()}. The rest of the assessment does not currently suggest that every part of visibility requires ongoing management.`;

            }


            if (recommendationReason) {

                recommendationReason.textContent =
                    "Resolve the concentrated weakness first. Then measure the impact before deciding whether a monthly visibility service would create enough additional value.";

            }


            if (serviceType) {

                serviceType.textContent =
                    "FOCUSED RECOMMENDATION";

            }


            if (servicePrice) {

                servicePrice.textContent =
                    "Scoped after review";

            }


            if (serviceName) {

                serviceName.textContent =
                    "Focused improvement";

            }


            if (serviceDescription) {

                serviceDescription.textContent =
                    category.action;

            }


            if (primaryCta) {

                primaryCta.innerHTML =
                    `Discuss the priority <span>→</span>`;

                primaryCta.href =
                    "contact.html";

            }

        };


    const renderVisibilityRecommendation =
        result => {

            document.body.setAttribute(
                "data_result_state",
                "visibility"
            );


            const weakCount =
                Object.values(
                    result.scores
                )
                    .filter(
                        score =>
                            score < 60
                    )
                    .length;


            if (recommendationTitle) {

                recommendationTitle.textContent =
                    "Your visibility problem appears systemic rather than isolated.";

            }


            if (recommendationText) {

                recommendationText.textContent =
                    `${weakCount} of the seven visibility areas scored below 60. That suggests the business is dealing with several connected weaknesses rather than one single problem.`;

            }


            if (recommendationReason) {

                recommendationReason.textContent =
                    "This is where ongoing visibility management becomes more reasonable because progress depends on coordinating several areas over time rather than completing one isolated project.";

            }


            if (serviceType) {

                serviceType.textContent =
                    "ONGOING RECOMMENDATION";

            }


            if (servicePrice) {

                servicePrice.textContent =
                    "£695 pcm";

            }


            if (serviceName) {

                serviceName.textContent =
                    "Visibility";

            }


            if (serviceDescription) {

                serviceDescription.textContent =
                    "Ongoing management across the customer facing areas that require consistent content, optimisation, visibility, measurement and improvement.";

            }


            if (primaryCta) {

                primaryCta.innerHTML =
                    `Discuss Visibility <span>→</span>`;

                primaryCta.href =
                    "contact.html";

            }

        };


    const renderRecommendation =
        result => {

            const recommendation =
                result.recommendation;


            if (
                recommendation ===
                "healthy"
            ) {

                renderHealthyRecommendation(
                    result
                );

                return;

            }


            if (
                recommendation ===
                    "focused" &&
                result.recommendationDetails &&
                result.recommendationDetails.focus ===
                    "website"
            ) {

                renderWebsiteRecommendation(
                    result
                );

                return;

            }


            if (
                recommendation ===
                "visibility"
            ) {

                renderVisibilityRecommendation(
                    result
                );

                return;

            }


            renderFocusedRecommendation(
                result
            );

        };


    /* =====================================================
       PRINT
       ===================================================== */

    if (printButton) {

        printButton.addEventListener(
            "click",
            () => {

                window.print();

            }
        );

    }


    /* =====================================================
       INITIALISE
       ===================================================== */

    const result =
        readResult();


    if (!result) {

        showMissingResult();

        return;

    }


    renderBusinessIntro(
        result
    );

    renderOverallResult(
        result
    );

    renderCategories(
        result
    );

    renderPriorities(
        result
    );

    renderNextSteps(
        result
    );

    renderRecommendation(
        result
    );

})();