(() => {
    "use strict";


    /* =====================================================
       FORM
       ===================================================== */

    const form =
        document.getElementById(
            "visibility_health_form"
        );

    if (!form) {
        return;
    }


    /* =====================================================
       CATEGORY CONFIGURATION
       ===================================================== */

    const categories = {

        website: {

            label:
                "Website and conversion",

            questions: [
                "website_1",
                "website_2",
                "website_3",
                "website_4"
            ]

        },

        search: {

            label:
                "Search and local visibility",

            questions: [
                "search_1",
                "search_2",
                "search_3",
                "search_4"
            ]

        },

        content: {

            label:
                "Content and brand presence",

            questions: [
                "content_1",
                "content_2",
                "content_3",
                "content_4"
            ]

        },

        trust: {

            label:
                "Trust and proof",

            questions: [
                "trust_1",
                "trust_2",
                "trust_3",
                "trust_4"
            ]

        },

        journey: {

            label:
                "Customer journey",

            questions: [
                "journey_1",
                "journey_2",
                "journey_3",
                "journey_4"
            ]

        },

        measurement: {

            label:
                "Measurement",

            questions: [
                "measurement_1",
                "measurement_2",
                "measurement_3",
                "measurement_4"
            ]

        },

        ai: {

            label:
                "AI search readiness",

            questions: [
                "ai_1",
                "ai_2",
                "ai_3",
                "ai_4"
            ]

        }

    };


    /* =====================================================
       PROGRESS ELEMENTS
       ===================================================== */

    const progressBar =
        document.getElementById(
            "health_progress_bar"
        );

    const progressText =
        document.getElementById(
            "health_progress_text"
        );


    /* =====================================================
       ALL SCORED QUESTION NAMES
       ===================================================== */

    const allQuestionNames =
        Object.values(categories)
            .flatMap(
                category =>
                    category.questions
            );

    const totalQuestions =
        allQuestionNames.length;


    /* =====================================================
       GET CURRENT ANSWER
       ===================================================== */

    const getAnswerValue =
        questionName => {

            const selected =
                form.querySelector(
                    `input[name="${questionName}"]:checked`
                );

            if (!selected) {
                return null;
            }

            const value =
                Number(selected.value);

            if (
                !Number.isFinite(value)
            ) {
                return null;
            }

            return value;

        };


    /* =====================================================
       GET ALL RAW ANSWERS
       ===================================================== */

    const getRawAnswers = () => {

        const answers = {};

        allQuestionNames.forEach(
            questionName => {

                answers[questionName] =
                    getAnswerValue(
                        questionName
                    );

            }
        );

        return answers;

    };


    /* =====================================================
       ANSWERED COUNT
       ===================================================== */

    const getAnsweredCount = () => {

        return allQuestionNames.filter(
            questionName =>
                getAnswerValue(
                    questionName
                ) !== null
        ).length;

    };


    /* =====================================================
       UPDATE PROGRESS
       ===================================================== */

    const updateProgress = () => {

        const answered =
            getAnsweredCount();

        const percentage =
            totalQuestions > 0
                ? Math.round(
                    (
                        answered /
                        totalQuestions
                    ) * 100
                )
                : 0;


        if (progressBar) {

            progressBar.style.width =
                `${percentage}%`;

        }


        if (progressText) {

            progressText.textContent =
                `${percentage}% complete`;

        }

    };


    /* =====================================================
       QUESTION VISUAL STATE
       ===================================================== */

    const updateQuestionState =
        input => {

            const fieldset =
                input.closest(
                    ".health_question"
                );

            if (!fieldset) {
                return;
            }


            const questionName =
                input.name;

            const selected =
                form.querySelector(
                    `input[name="${questionName}"]:checked`
                );


            if (selected) {

                fieldset.classList.add(
                    "is_answered"
                );

                fieldset.classList.remove(
                    "is_error"
                );

            } else {

                fieldset.classList.remove(
                    "is_answered"
                );

            }

        };


    /* =====================================================
       RADIO INPUT EVENTS
       ===================================================== */

    const scoredInputs =
        Array.from(
            form.querySelectorAll(
                '.health_question input[type="radio"]'
            )
        );


    scoredInputs.forEach(
        input => {

            input.addEventListener(
                "change",
                () => {

                    updateQuestionState(
                        input
                    );

                    updateProgress();

                }
            );

        }
    );


    /* =====================================================
       CATEGORY SCORE
       ===================================================== */

    const calculateCategoryScore =
        category => {

            const values =
                category.questions.map(
                    questionName =>
                        getAnswerValue(
                            questionName
                        )
                );


            if (
                values.some(
                    value =>
                        value === null
                )
            ) {
                return null;
            }


            const rawTotal =
                values.reduce(
                    (sum, value) =>
                        sum + value,
                    0
                );


            /*
             * Four questions are used in each category.
             *
             * Lowest possible total is 4.
             * Highest possible total is 16.
             *
             * This converts that range to 0 through 100.
             */

            const minimumRawScore =
                category.questions.length * 1;

            const maximumRawScore =
                category.questions.length * 4;


            const percentage =
                (
                    (
                        rawTotal -
                        minimumRawScore
                    ) /
                    (
                        maximumRawScore -
                        minimumRawScore
                    )
                ) * 100;


            return Math.round(
                Math.max(
                    0,
                    Math.min(
                        100,
                        percentage
                    )
                )
            );

        };


    /* =====================================================
       CALCULATE EVERY CATEGORY
       ===================================================== */

    const calculateScores = () => {

        const scores = {};


        Object.entries(
            categories
        ).forEach(
            ([key, category]) => {

                scores[key] =
                    calculateCategoryScore(
                        category
                    );

            }
        );


        return scores;

    };


    /* =====================================================
       OVERALL VISIBILITY SCORE
       ===================================================== */

    const calculateOverallScore =
        scores => {

            const validScores =
                Object.values(scores)
                    .filter(
                        score =>
                            typeof score ===
                                "number" &&
                            Number.isFinite(
                                score
                            )
                    );


            if (
                validScores.length === 0
            ) {
                return 0;
            }


            const total =
                validScores.reduce(
                    (sum, score) =>
                        sum + score,
                    0
                );


            return Math.round(
                total /
                validScores.length
            );

        };


    /* =====================================================
       VALIDATE THE ASSESSMENT
       ===================================================== */

    const validateAssessment = () => {

        let firstMissingQuestion =
            null;


        allQuestionNames.forEach(
            questionName => {

                const selected =
                    form.querySelector(
                        `input[name="${questionName}"]:checked`
                    );

                const firstInput =
                    form.querySelector(
                        `input[name="${questionName}"]`
                    );

                const fieldset =
                    firstInput
                        ? firstInput.closest(
                            ".health_question"
                        )
                        : null;


                if (!selected) {

                    if (fieldset) {

                        fieldset.classList.add(
                            "is_error"
                        );

                    }


                    if (!firstMissingQuestion) {

                        firstMissingQuestion =
                            fieldset;

                    }

                } else if (fieldset) {

                    fieldset.classList.remove(
                        "is_error"
                    );

                    fieldset.classList.add(
                        "is_answered"
                    );

                }

            }
        );


        if (firstMissingQuestion) {

            firstMissingQuestion.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });


            return false;

        }


        return true;

    };


    /* =====================================================
       SORT CATEGORIES FROM WEAKEST TO STRONGEST
       ===================================================== */

    const getSortedCategories =
        scores => {

            return Object.entries(scores)
                .map(
                    ([key, score]) => ({

                        key:
                            key,

                        label:
                            categories[key].label,

                        score:
                            score

                    })
                )
                .sort(
                    (a, b) =>
                        a.score -
                        b.score
                );

        };


    /* =====================================================
       DETERMINE RECOMMENDATION
       ===================================================== */

    const getRecommendation =
        (
            overallScore,
            scores
        ) => {

            const sortedCategories =
                getSortedCategories(
                    scores
                );

            const primaryCategory =
                sortedCategories[0];

            const weakCategories =
                sortedCategories.filter(
                    category =>
                        category.score < 60
                );

            const criticalCategories =
                sortedCategories.filter(
                    category =>
                        category.score < 40
                );


            /*
             * Healthy
             *
             * Strong overall result with no category
             * sitting below the weak threshold.
             */

            if (
                overallScore >= 80 &&
                weakCategories.length === 0
            ) {

                return {

                    type:
                        "healthy",

                    primaryCategory:
                        primaryCategory.key,

                    weakCategories:
                        weakCategories.map(
                            item => item.key
                        ),

                    criticalCategories:
                        criticalCategories.map(
                            item => item.key
                        )

                };

            }


            /*
             * Focused website recommendation
             *
             * A poor website should not automatically
             * create a monthly Visibility recommendation
             * when the rest of the business is reasonably
             * healthy.
             */

            if (
                primaryCategory.key ===
                    "website" &&
                scores.website < 50 &&
                weakCategories.length <= 2
            ) {

                return {

                    type:
                        "focused",

                    focus:
                        "website",

                    primaryCategory:
                        "website",

                    weakCategories:
                        weakCategories.map(
                            item => item.key
                        ),

                    criticalCategories:
                        criticalCategories.map(
                            item => item.key
                        )

                };

            }


            /*
             * Other concentrated weaknesses
             *
             * One or two weak areas generally suggest
             * focused work before recurring support.
             */

            if (
                weakCategories.length <= 2 &&
                criticalCategories.length <= 1
            ) {

                return {

                    type:
                        "focused",

                    focus:
                        primaryCategory.key,

                    primaryCategory:
                        primaryCategory.key,

                    weakCategories:
                        weakCategories.map(
                            item => item.key
                        ),

                    criticalCategories:
                        criticalCategories.map(
                            item => item.key
                        )

                };

            }


            /*
             * Ongoing visibility recommendation
             *
             * Several weak areas suggest that the problem
             * is distributed across the customer journey
             * rather than being one isolated issue.
             */

            if (
                weakCategories.length >= 3 ||
                criticalCategories.length >= 2 ||
                overallScore < 50
            ) {

                return {

                    type:
                        "visibility",

                    primaryCategory:
                        primaryCategory.key,

                    weakCategories:
                        weakCategories.map(
                            item => item.key
                        ),

                    criticalCategories:
                        criticalCategories.map(
                            item => item.key
                        )

                };

            }


            /*
             * Safe fallback
             */

            return {

                type:
                    "focused",

                focus:
                    primaryCategory.key,

                primaryCategory:
                    primaryCategory.key,

                weakCategories:
                    weakCategories.map(
                        item => item.key
                    ),

                criticalCategories:
                    criticalCategories.map(
                        item => item.key
                    )

            };

        };


    /* =====================================================
       BUSINESS INFORMATION
       ===================================================== */

    const getBusinessInformation = () => {

        const businessName =
            document.getElementById(
                "business_name"
            );

        const businessIndustry =
            document.getElementById(
                "business_industry"
            );

        const businessWebsite =
            document.getElementById(
                "business_website"
            );

        const businessLocation =
            document.getElementById(
                "business_location"
            );

        const businessService =
            document.getElementById(
                "business_service"
            );

        const businessGoal =
            document.getElementById(
                "business_goal"
            );


        return {

            name:
                businessName
                    ? businessName.value.trim()
                    : "",

            industry:
                businessIndustry
                    ? businessIndustry.value.trim()
                    : "",

            website:
                businessWebsite
                    ? businessWebsite.value.trim()
                    : "",

            location:
                businessLocation
                    ? businessLocation.value.trim()
                    : "",

            service:
                businessService
                    ? businessService.value.trim()
                    : "",

            goal:
                businessGoal
                    ? businessGoal.value
                    : ""

        };

    };


    /* =====================================================
       CREATE RESULT DATA
       ===================================================== */

    const createResultData =
        (
            overallScore,
            scores,
            recommendation
        ) => {

            const sortedCategories =
                getSortedCategories(
                    scores
                );


            return {

                version:
                    1,

                createdAt:
                    new Date().toISOString(),

                overallScore:
                    overallScore,

                scores:
                    scores,

                recommendation:
                    recommendation.type,

                recommendationDetails:
                    recommendation,

                priorities:
                    sortedCategories
                        .slice(0, 3),

                strongestAreas:
                    [...sortedCategories]
                        .reverse()
                        .slice(0, 3),

                answers:
                    getRawAnswers(),

                business:
                    getBusinessInformation()

            };

        };


    /* =====================================================
       SAVE RESULT
       ===================================================== */

    const saveResult =
        resultData => {

            try {

                sessionStorage.setItem(
                    "xorify_visibility_health_result",
                    JSON.stringify(
                        resultData
                    )
                );


                if (typeof window.xorifyTrack === "function") {
                    window.xorifyTrack("assessment_complete", {
                        assessment: "visibility_health_check"
                    });
                }


                return true;

            } catch (error) {

                console.error(
                    "Unable to save visibility health result.",
                    error
                );


                return false;

            }

        };


    /* =====================================================
       SUBMIT
       ===================================================== */

    form.addEventListener(
        "submit",
        event => {

            event.preventDefault();


            /*
             * Check that every scored question
             * has been completed.
             */

            const isValid =
                validateAssessment();


            if (!isValid) {
                return;
            }


            /*
             * Calculate category scores.
             */

            const scores =
                calculateScores();


            /*
             * Protect against an incomplete
             * category score.
             */

            const hasInvalidScore =
                Object.values(scores)
                    .some(
                        score =>
                            score === null ||
                            !Number.isFinite(
                                score
                            )
                    );


            if (hasInvalidScore) {

                console.error(
                    "The visibility assessment could not be calculated."
                );

                return;

            }


            /*
             * Calculate overall health.
             */

            const overallScore =
                calculateOverallScore(
                    scores
                );


            /*
             * Determine whether the business
             * appears healthy, needs focused
             * improvement or may benefit from
             * ongoing visibility support.
             */

            const recommendation =
                getRecommendation(
                    overallScore,
                    scores
                );


            /*
             * Build the data package that the
             * separate results page will read.
             */

            const resultData =
                createResultData(
                    overallScore,
                    scores,
                    recommendation
                );


            /*
             * Save the result for the next page.
             */

            const saved =
                saveResult(
                    resultData
                );


            if (!saved) {
                return;
            }


            /*
             * Send the visitor to the dedicated
             * visibility health results page.
             */

            window.location.href =
                "business_visibility_health_results.html";

        }
    );


    /* =====================================================
       RESTORE VISUAL STATE
       ===================================================== */

    const initialiseQuestionStates =
        () => {

            scoredInputs.forEach(
                input => {

                    if (input.checked) {

                        updateQuestionState(
                            input
                        );

                    }

                }
            );

        };


    /* =====================================================
       INITIALISE
       ===================================================== */

    initialiseQuestionStates();

    updateProgress();

})();