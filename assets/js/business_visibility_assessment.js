(() => {
    "use strict";

    const assessment =
        document.querySelector(".visibility_check");

    if (!assessment) {
        return;
    }


    /* =====================================================
       ELEMENTS
       ===================================================== */

    const questions = Array.from(
        assessment.querySelectorAll(
            ".visibility_question_input"
        )
    );

    const questionArea =
        assessment.querySelector(
            ".visibility_check_questions"
        );

    const scoreCards = Array.from(
        assessment.querySelectorAll(
            ".visibility_score_card"
        )
    );


    /* =====================================================
       CREATE LIVE RESULT
       ===================================================== */

    const result = document.createElement("div");

    result.className = "visibility_live_result";

    result.setAttribute(
        "data_level",
        "low"
    );

    result.innerHTML = `
        <div class="visibility_live_score">
            <span
                class="visibility_live_score_number"
                data_visibility_score
            >
                0
            </span>

            <span class="visibility_live_score_total">
                / ${questions.length}
            </span>
        </div>

        <div class="visibility_live_result_content">

            <span class="visibility_live_result_label">
                YOUR CURRENT INDICATION
            </span>

            <h3
                class="visibility_live_result_title"
                data_visibility_title
            >
                No obvious visibility problem yet.
            </h3>

            <p
                class="visibility_live_result_text"
                data_visibility_text
            >
                Tick only the statements that genuinely
                describe your business today.
            </p>

        </div>

        <div
            class="visibility_live_result_status"
            data_visibility_status
        >
            LOW PRIORITY
        </div>
    `;

    if (questionArea) {
        questionArea.insertAdjacentElement(
            "afterend",
            result
        );
    }


    /* =====================================================
       RESULT ELEMENTS
       ===================================================== */

    const scoreNumber =
        result.querySelector(
            "[data_visibility_score]"
        );

    const resultTitle =
        result.querySelector(
            "[data_visibility_title]"
        );

    const resultText =
        result.querySelector(
            "[data_visibility_text]"
        );

    const resultStatus =
        result.querySelector(
            "[data_visibility_status]"
        );


    /* =====================================================
       RESULT CONTENT
       ===================================================== */

    const resultLevels = {

        low: {
            title:
                "You may not need ongoing visibility support.",

            text:
                "At the moment there are not enough warning signs to justify assuming that a £695 per month service is the right investment.",

            status:
                "LOW PRIORITY"
        },

        medium: {
            title:
                "There is enough friction to investigate further.",

            text:
                "Some parts of your customer journey may be limiting growth. The next step should be identifying exactly where the problem sits before committing to ongoing support.",

            status:
                "WORTH INVESTIGATING"
        },

        high: {
            title:
                "Visibility appears to be creating genuine friction.",

            text:
                "Several customer facing systems appear disconnected or underperforming. A deeper health check can identify whether the problem requires ongoing support or a smaller focused fix.",

            status:
                "CLEAR FRICTION"
        }
    };


    /* =====================================================
       DETERMINE CURRENT LEVEL
       ===================================================== */

    const determineLevel = score => {

        if (score >= 4) {
            return "high";
        }

        if (score >= 2) {
            return "medium";
        }

        return "low";
    };


    /* =====================================================
       UPDATE SCORE CARDS
       ===================================================== */

    const updateScoreCards = score => {

        scoreCards.forEach(card => {
            card.classList.remove("is_active");
        });

        let activeIndex = 0;

        if (score >= 4) {
            activeIndex = 2;
        } else if (score >= 2) {
            activeIndex = 1;
        }

        const activeCard =
            scoreCards[activeIndex];

        if (activeCard) {
            activeCard.classList.add(
                "is_active"
            );
        }
    };


    /* =====================================================
       UPDATE LIVE RESULT
       ===================================================== */

    const updateAssessment = () => {

        const checkedQuestions =
            questions.filter(
                question => question.checked
            );

        const score =
            checkedQuestions.length;

        const level =
            determineLevel(score);

        const content =
            resultLevels[level];


        if (scoreNumber) {
            scoreNumber.textContent =
                String(score);
        }


        if (resultTitle) {
            resultTitle.textContent =
                content.title;
        }


        if (resultText) {
            resultText.textContent =
                content.text;
        }


        if (resultStatus) {
            resultStatus.textContent =
                content.status;
        }


        result.setAttribute(
            "data_level",
            level
        );


        updateScoreCards(score);
    };


    /* =====================================================
       QUESTION INTERACTION
       ===================================================== */

    let engagementTracked = false;

    const trackEngagement = () => {
        if (engagementTracked || typeof window.xorifyTrack !== "function") return;
        engagementTracked = true;
        window.xorifyTrack("assessment_start", { assessment: "visibility_quick_check" });
    };

    questions.forEach(question => {

        question.addEventListener(
            "change",
            updateAssessment
        );

        question.addEventListener(
            "change",
            trackEngagement
        );

    });


    /* =====================================================
       INITIAL STATE
       ===================================================== */

    updateAssessment();

})();