/*!
 * Xorify enquiry forms
 *
 * Progressive enhancement for every form.form-contact that posts to the Xorify
 * Cloudflare Worker (data-ajax-form). Without JavaScript the form still posts
 * normally. With JavaScript it:
 *   - validates fields in the browser with accessible, field-level error messages
 *   - silently drops submissions that fill the hidden honeypot field
 *   - prevents double submission while a request is in flight, and an identical
 *     resubmission for two minutes after success
 *   - sends the form with fetch and announces success or failure in a live region
 *   - records a "generate_lead" analytics event on success (no personal data)
 *
 * The Worker remains responsible for server-side validation and rate limiting.
 */
(function () {
    "use strict";

    var TIMEOUT_MS = 15000;
    var REPEAT_WINDOW_MS = 2 * 60 * 1000;
    var FALLBACK =
        "Sorry, your message could not be sent. Please try again, or call us on +44 7306 123481.";

    var MESSAGES = {
        valueMissing: "Please fill in this field.",
        typeMismatch: "Please enter a valid email address.",
        patternMismatch: "Please check the format of this field.",
        tooShort: "Please add a little more detail.",
        tooLong: "This is too long."
    };

    var REQUIRED_BY_NAME = {
        name: "Please enter your name.",
        email: "Please enter your email address.",
        phone: "Please enter your phone number.",
        business_name: "Please enter your business name.",
        service_required: "Please choose a service.",
        message: "Please tell us a little about your project."
    };

    function errorFor(field) {
        var v = field.validity;
        if (v.valueMissing) {
            if (REQUIRED_BY_NAME[field.name]) return REQUIRED_BY_NAME[field.name];
            return field.tagName === "SELECT" ? "Please choose an option." : MESSAGES.valueMissing;
        }
        if (v.typeMismatch && field.type === "email") return MESSAGES.typeMismatch;
        if (v.patternMismatch && field.type === "tel") return "Please enter a valid phone number.";
        for (var key in MESSAGES) {
            if (v[key]) return MESSAGES[key];
        }
        return field.validationMessage || MESSAGES.valueMissing;
    }

    function setError(field, message) {
        var id = field.id + "-error";
        var el = document.getElementById(id);
        if (!message) {
            field.removeAttribute("aria-invalid");
            if (el) el.remove();
            var describedBy = (field.getAttribute("aria-describedby") || "")
                .split(" ")
                .filter(function (t) { return t && t !== id; })
                .join(" ");
            if (describedBy) field.setAttribute("aria-describedby", describedBy);
            else field.removeAttribute("aria-describedby");
            return;
        }
        if (!el) {
            el = document.createElement("p");
            el.id = id;
            el.className = "form-error";
            field.insertAdjacentElement("afterend", el);
        }
        el.textContent = message;
        field.setAttribute("aria-invalid", "true");
        var ids = (field.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
        if (ids.indexOf(id) === -1) ids.push(id);
        field.setAttribute("aria-describedby", ids.join(" "));
    }

    function validate(form) {
        var firstInvalid = null;
        Array.prototype.forEach.call(form.elements, function (field) {
            if (!field.willValidate || !field.id || field.type === "hidden") return;
            if (field.type !== "checkbox" && typeof field.value === "string") {
                var trimmed = field.value.trim();
                if (trimmed !== field.value) field.value = trimmed;
            }
            if (field.checkValidity()) {
                setError(field, "");
            } else {
                setError(field, errorFor(field));
                if (!firstInvalid) firstInvalid = field;
            }
        });
        return firstInvalid;
    }

    function fingerprint(form) {
        var parts = [];
        new FormData(form).forEach(function (value, key) {
            if (typeof value === "string") parts.push(key + "=" + value);
        });
        return parts.join("&");
    }

    function track(form) {
        if (typeof window.xorifyTrack !== "function") return;
        window.xorifyTrack("generate_lead", {
            form_id: form.getAttribute("data-form-name") || form.id || "contact",
            page_path: window.location.pathname
        });
    }

    function enhance(form) {
        var button = form.querySelector('button[type="submit"]');
        var status = form.querySelector('[role="status"]');
        if (!button) return;
        if (!status) {
            status = document.createElement("div");
            status.setAttribute("role", "status");
            status.setAttribute("aria-live", "polite");
            button.insertAdjacentElement("afterend", status);
        }
        status.classList.add("form-status");

        var sending = false;
        var lastSent = { key: "", at: 0 };
        var honeypot = form.querySelector('[name="botcheck"], [name="_honey"]');

        form.setAttribute("novalidate", "");

        form.addEventListener("input", function (event) {
            var field = event.target;
            if (field.getAttribute("aria-invalid") === "true" && field.checkValidity()) setError(field, "");
        });

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (sending) return;

            status.classList.remove("is-success", "is-error");
            status.textContent = "";

            var invalid = validate(form);
            if (invalid) {
                status.classList.add("is-error");
                status.textContent = "Please correct the highlighted fields.";
                invalid.focus();
                return;
            }

            // Bots that fill the hidden field get a normal-looking response and nothing is sent.
            if (honeypot && (honeypot.checked || (honeypot.type !== "checkbox" && honeypot.value))) {
                status.classList.add("is-success");
                status.textContent = "Thank you. Your enquiry has been received.";
                form.reset();
                return;
            }

            var key = fingerprint(form);
            if (key === lastSent.key && Date.now() - lastSent.at < REPEAT_WINDOW_MS) {
                status.classList.add("is-success");
                status.textContent = "We have already received this message. Thank you.";
                return;
            }

            sending = true;
            var originalText = button.textContent;
            button.disabled = true;
            button.setAttribute("aria-disabled", "true");
            button.textContent = "Sending…";
            form.setAttribute("aria-busy", "true");

            var controller = window.AbortController ? new AbortController() : null;
            var timer = controller ? setTimeout(function () { controller.abort(); }, TIMEOUT_MS) : null;

            var data = new FormData(form);
            // Page the form was sent from, recorded with any marketing consent.
            data.set("source_page", window.location.pathname);

            fetch(form.action, {
                method: "POST",
                body: data,
                headers: { Accept: "application/json" },
                signal: controller ? controller.signal : undefined
            })
                .then(function (response) {
                    return response
                        .json()
                        .catch(function () { return {}; })
                        .then(function (result) {
                            if (!response.ok || result.success === false) {
                                var serverError = new Error(result && result.message ? result.message : FALLBACK);
                                serverError.fromServer = true;
                                throw serverError;
                            }
                            return result;
                        });
                })
                .then(function (result) {
                    lastSent = { key: key, at: Date.now() };
                    status.classList.add("is-success");
                    status.textContent = (result && result.message) || "Thank you. Your enquiry has been received.";
                    form.reset();
                    track(form);
                })
                .catch(function (error) {
                    status.classList.add("is-error");
                    status.textContent =
                        error && error.name === "AbortError"
                            ? "This is taking longer than expected. " + FALLBACK
                            : error && error.fromServer
                            ? error.message
                            : FALLBACK;
                })
                .then(function () {
                    if (timer) clearTimeout(timer);
                    sending = false;
                    button.disabled = false;
                    button.removeAttribute("aria-disabled");
                    button.textContent = originalText;
                    form.removeAttribute("aria-busy");
                });
        });
    }

    function init() {
        Array.prototype.forEach.call(document.querySelectorAll("form[data-ajax-form]"), enhance);
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
