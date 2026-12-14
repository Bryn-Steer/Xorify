/**
 *  infiniteSlide
 *  updateClock
 *  cursorTrail
 *  goTop
 *  settingColor
 *  openMbMenu
 *  switchPrice
 *  services_btn
 *  counter
 *  dot
 *  viewbox
 */

(function ($) {
    "use strict";
    // Honour the visitor's operating-system "reduce motion" setting (WCAG 2.3.3).
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Go Top
    -------------------------------------------------------------------------*/
    var goTop = function () {
        var $goTop = $("#goTop");
        var $borderProgress = $(".border-progress");
        var $footer = $(".tf-footer");

        $(window).on("scroll", function () {
            var scrollTop = $(window).scrollTop();
            var docHeight = $(document).height() - $(window).height();
            var scrollPercent = (scrollTop / docHeight) * 100;
            var progressAngle = (scrollPercent / 100) * 360;

            $borderProgress.css("--progress-angle", progressAngle + "deg");

            var windowBottom = scrollTop + $(window).height();
            var hasFooter = $footer.length > 0;
            var footerOffset = hasFooter ? $footer.offset().top : Infinity;

            if (scrollTop > 100 && windowBottom < footerOffset) {
                $goTop.addClass("show");
            } else {
                $goTop.removeClass("show");
            }
        });

        $goTop.on("click", function () {
            $("html, body").animate({ scrollTop: 0 }, 100);
        });
    };
    /* Click-to-load embeds (e.g. Google Maps): nothing is requested from the
       third party until the visitor asks for it.
    -------------------------------------------------------------------------*/
    /* Keyboard support for non-native buttons (e.g. accordion headers that are
       <div role="button">): Enter and Space activate them like a real button.
    -------------------------------------------------------------------------*/
    var keyboardButtons = function () {
        $(document).on("keydown", 'div[role="button"], span[role="button"]', function (e) {
            if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
                e.preventDefault();
                this.click();
            }
        });
    };
    var clickToLoad = function () {
        $(document).on("click", "[data-embed-load]", function () {
            var $box = $(this).closest("[data-embed-src]");
            var frame = document.createElement("iframe");
            frame.src = $box.data("embed-src");
            frame.title = $box.data("embed-title") || "Embedded content";
            frame.loading = "lazy";
            frame.referrerPolicy = "strict-origin-when-cross-origin";
            frame.setAttribute("allowfullscreen", "");
            frame.style.border = "0";
            frame.style.width = "100%";
            frame.style.height = "100%";
            $box.empty().append(frame).addClass("is-loaded");
            frame.focus();
        });
    };
    /* Infinite Slide 
    -------------------------------------------------------------------------*/
    var infiniteSlide = function () {
        if (reduceMotion) return;
        if ($(".infiniteSlide").length > 0) {
            $(".infiniteSlide").each(function () {
                var $this = $(this);
                var style = $this.data("style") || "left";
                var clone = $this.data("clone") || 2;
                var speed = $this.data("speed") || 50;
                $this.infiniteslide({
                    speed: speed,
                    direction: style,
                    clone: clone,
                    pauseonhover: true,
                });
            });
        }
    };
    /* Update Clock
    -------------------------------------------------------------------------*/
    var updateClock = () => {
        function startClocks(selector = ".clock") {
            function updateClock() {
                const now = new Date();
                const timeString = now.toLocaleTimeString("en-GB");
                document.querySelectorAll(selector).forEach((el) => {
                    el.textContent = timeString;
                });
            }
            updateClock();
            setInterval(updateClock, 1000);
        }

        startClocks(".clock");
    };
    /* Cursor Trail
    -------------------------------------------------------------------------*/
    var cursorTrail = () => {
        const canvas = document.getElementById("trail");
        const ctx = canvas.getContext("2d");
        let w = window.innerWidth,
            h = window.innerHeight;
        canvas.width = w;
        canvas.height = h;

        let points = [];
        let ripples = [];

        window.addEventListener("resize", () => {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = w;
            canvas.height = h;
        });

        window.addEventListener("mousemove", (e) => {
            points.push({ x: e.clientX, y: e.clientY });
            if (points.length > 10) points.shift();
        });

        window.addEventListener("click", (e) => {
            ripples.push({
                x: e.clientX,
                y: e.clientY,
                radius: 0,
                alpha: 1,
            });
        });

        function draw() {
            ctx.clearRect(0, 0, w, h);

            if (points.length > 1) {
                ctx.beginPath();
                ctx.moveTo(points[0].x, points[0].y);
                for (let i = 1; i < points.length; i++) {
                    ctx.lineTo(points[i].x, points[i].y);
                }
                let last = points[points.length - 1];
                let grad = ctx.createLinearGradient(points[0].x, points[0].y, last.x, last.y);
                grad.addColorStop(0, "black");
                grad.addColorStop(1, "white");
                ctx.strokeStyle = grad;
                ctx.lineWidth = 3;
                ctx.lineCap = "round";
                ctx.stroke();
            }

            ripples.forEach((r, i) => {
                ctx.beginPath();
                ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(255,255,255,${r.alpha})`;
                ctx.lineWidth = 2;
                ctx.stroke();
                r.radius += 1;
                r.alpha -= 0.02;
            });
            ripples = ripples.filter((r) => r.alpha > 0);

            // Keep animating only while the trail is visible; it is hidden by default.
            if (getComputedStyle(canvas).display !== "none") {
                requestAnimationFrame(draw);
            } else {
                running = false;
            }
        }
        let running = false;
        const start = () => {
            if (!running) {
                running = true;
                requestAnimationFrame(draw);
            }
        };
        if (getComputedStyle(canvas).display !== "none") start();

        $("#cursor").on("change", function () {
            if ($(this).is(":checked")) {
                $("#trail").css("display", "block", "important");
                start();
            } else {
                $("#trail").css("display", "none", "important");
            }
        });
        
    };
    /* Setting Color
    -------------------------------------------------------------------------*/
    const settingColor = () => {
        if (!$(".settings-color").length) return;

        const COLOR_KEY = "selectedColorIndex";

        const savedIndex = localStorage.getItem(COLOR_KEY);

        if (savedIndex !== null) {
            setColor(savedIndex);
            setActiveItem(savedIndex - 1);
        }

        $(".choose-item").on("click", function () {
            const index = $(this).index();
            setColor(index + 1);
            setActiveItem(index);
            localStorage.setItem(COLOR_KEY, index + 1);
        });

        function setColor(index) {
            $("body").attr("data-color-primary", "color-primary-" + index);
        }

        function setActiveItem(index) {
            $(".choose-item").removeClass("active").attr("aria-pressed", "false").eq(index).addClass("active").attr("aria-pressed", "true");
        }
    };
    /* Open Menu
    -------------------------------------------------------------------------*/
    var openMbMenu = () => {
        // Accessible dialog behaviour: focus moves into the menu, Tab stays inside,
        // Escape closes it, and focus returns to the button that opened it.
        var $panel = $(".offcanvas-menu");
        var $openBtn = $(".open-mb-menu");
        var focusable = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

        function openMenu() {
            $panel.addClass("show");
            $("body").addClass("overflow-hidden");
            $openBtn.attr("aria-expanded", "true");
            // The panel header fades in after 0.5s; focus once it is visible.
            var $close = $panel.find(".close-mb-menu").first();
            var tries = 0;
            (function focusClose() {
                $close.trigger("focus");
                if (document.activeElement !== $close[0] && tries++ < 20) setTimeout(focusClose, 50);
            })();
        }

        function closeMenu() {
            if (!$panel.hasClass("show")) return;
            $panel.removeClass("show");
            $("body").removeClass("overflow-hidden");
            $openBtn.attr("aria-expanded", "false").filter(":visible").first().trigger("focus");
        }

        $openBtn.on("click", function (e) {
            e.preventDefault();
            openMenu();
        });

        $(".close-mb-menu").on("click", closeMenu);
        $panel.on("click", ".mb-menu-link", closeMenu);

        $(document).on("keydown", function (e) {
            if (!$panel.hasClass("show")) return;
            if (e.key === "Escape") {
                closeMenu();
                return;
            }
            if (e.key !== "Tab") return;
            var $items = $panel.find(focusable).filter(":visible");
            if (!$items.length) return;
            var first = $items[0];
            var last = $items[$items.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        });
    };
    /* switchprice
    -------------------------------------------------------------------------*/
    var switchPrice = () => {
        function formatUSD(n) {
            return '£' + Number(n).toLocaleString('en-GB');
        }

        function updatePrices(isYearly) {
            $('.price-number').each(function() {
            const $p = $(this);
            const val = isYearly ? $p.data('year') : $p.data('month');
            $p.text(formatUSD(val));
            $p.next('.price-per').text(isYearly ? '/ year' : '/ month');
            });
            $('.pricing-period').text(isYearly ? 'annually' : 'monthly');
        }

        $('#pricingSwitch').on('change', function() {
            updatePrices(this.checked);
        });

        if ($('#pricingSwitch').is(':checked')) {
            updatePrices(true);
        } else {
            updatePrices(false);
        }
    };
    /* services_btn
    -------------------------------------------------------------------------*/
    var services_btn = () => {
        $('.services-image-btn').on('click', function(){
            if(!$(this).hasClass('active-img')) {
                $('.services-image-btn').removeClass('active-img');
                $(this).addClass('active-img');
    
                const newImg = $(this).data('img');
                $('.services-image').find('img').css('opacity', 0);
                setTimeout(() => {
                  $('.services-image').find('img').attr('src', newImg).css('opacity', 1);
                }, 200);
            }
        });
    };
    // counter
    var counter = function () {
        if (reduceMotion) {
          $(".counter .number").each(function () {
            $(this).text($(this).data("to"));
          });
          return;
        }
        if ($(document.body).hasClass("counter-scroll")) {
          var a = 0;
          $(window).scroll(function () {
            var oTop = $(".counter").offset().top - window.innerHeight;
            if (a == 0 && $(window).scrollTop() > oTop) {
              if ($().countTo) {
                $(".counter")
                  .find(".number")
                  .each(function () {
                    var to = $(this).data("to"),
                      speed = $(this).data("speed");
                    $(this).countTo({
                      to: to,
                      speed: speed,
                    });
                  });
              }
              a = 1;
            }
          });
        }
    };
    // dot
    var dot = function () {
        document.querySelectorAll(".pagi-dot").forEach(pagi => {
            const dots = pagi.querySelectorAll("span");
            const activeIndex = [...dots].findIndex(dot =>
                dot.classList.contains("active")
            );
            dots.forEach(dot => dot.classList.remove("active"));
            ScrollTrigger.create({
                trigger: pagi,
                start: "top 95%",
                once: true,
                onEnter: () => {
                    dots.forEach((dot, index) => {
                        if (index <= activeIndex) {
                            gsap.delayedCall(index * 0.4, () => {
                                dots.forEach(d => d.classList.remove("active"));
                                dot.classList.add("active");
                            });
                        }
                    });
                }
            });
        });
    };
    // viewbox
    var viewbox = function () {
        document.querySelectorAll("svg[data-viewbox-desktop]").forEach(svg => {
            const desktopViewBox = svg.dataset.viewboxDesktop;
            const mobileViewBox  = svg.dataset.viewboxMobile;
            const mq = window.matchMedia("(max-width: 767px)");
            const updateViewBox = e => {
                svg.setAttribute(
                    "viewBox",
                    e.matches ? mobileViewBox : desktopViewBox
                );
            };
            updateViewBox(mq);
            mq.addEventListener("change", updateViewBox);
        });
    };

    // Dom Ready
    $(function () {
        infiniteSlide();
        clickToLoad();
        keyboardButtons();
        updateClock();
        cursorTrail();
        goTop();
        settingColor();
        openMbMenu();
        switchPrice();
        services_btn();
        counter();
        dot();
        viewbox();
        refreshScrollTriggersOnLazyImages();
    });

    // Lazy-loaded images change the page height after GSAP has measured it.
    // Re-measure (debounced) so scroll-triggered animations stay aligned.
    function refreshScrollTriggersOnLazyImages() {
        if (typeof ScrollTrigger === "undefined") return;
        let timer;
        const refresh = () => {
            clearTimeout(timer);
            timer = setTimeout(() => ScrollTrigger.refresh(), 150);
        };
        document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
            if (!img.complete) img.addEventListener("load", refresh, { once: true });
        });
    }
})(jQuery);
