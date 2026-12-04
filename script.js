/* Murali AI Labs — Zero-cookie, zero-tracking flagship interactivity */
(function () {
  "use strict";

  var SUPPORT_EMAIL = "support@muraliailabs.com";
  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("js-ready");

  // 1. In-memory Theme Toggle (zero cookies / zero localStorage)
  var themeToggle = document.getElementById("theme-toggle");
  var sunIcon = document.getElementById("icon-sun");
  var moonIcon = document.getElementById("icon-moon");

  function getActiveTheme() {
    var explicit = document.documentElement.getAttribute("data-theme");
    if (explicit === "dark" || explicit === "light") return explicit;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function syncThemeIcons() {
    if (!sunIcon || !moonIcon) return;
    var isDark = getActiveTheme() === "dark";
    sunIcon.style.display = isDark ? "block" : "none";
    moonIcon.style.display = isDark ? "none" : "block";
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme"
      );
    }
  }

  if (themeToggle) {
    syncThemeIcons();
    themeToggle.addEventListener("click", function () {
      var next = getActiveTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      syncThemeIcons();
    });
    if (window.matchMedia) {
      var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
      if (darkQuery.addEventListener) {
        darkQuery.addEventListener("change", syncThemeIcons);
      }
    }
  }

  // 2. Mobile Navigation Drawer
  var menuToggle = document.getElementById("menu-toggle");
  var mobileDrawer = document.getElementById("mobile-drawer");

  function closeDrawer() {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function () {
      var isOpen = mobileDrawer.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeDrawer);
    });
  }

  // 3. Scroll Progress Hairline + Sticky Header Elevation + Active Nav Tracking
  var progressBar = document.getElementById("scroll-progress");
  var siteHeader = document.querySelector(".site-header");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a[href^='#']"));
  var observedSections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  function onScroll() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) + "%";
    }
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollTop > 12);
    }
    var activeId = "";
    for (var i = 0; i < observedSections.length; i++) {
      var rect = observedSections[i].getBoundingClientRect();
      if (rect.top <= 140) {
        activeId = "#" + observedSections[i].id;
      }
    }
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === activeId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 4. Staggered Scroll Reveal (progressive enhancement)
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // 5. Subtle Cursor Spotlight on Bento & Showcase Cards (Desktop Pointer Only)
  if (!prefersReducedMotion && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    var glowCards = document.querySelectorAll(".glow-card");
    glowCards.forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - rect.left + "px");
        card.style.setProperty("--my", e.clientY - rect.top + "px");
      });
    });
  }

  // 6. Interactive RoleTime Screenshot Switcher + Auto-Cycle + Fullscreen Lightbox
  var previewTabs = Array.prototype.slice.call(document.querySelectorAll(".preview-tab"));
  var previewImg = document.getElementById("roletime-preview-img");
  var previewCaption = document.getElementById("roletime-preview-caption");
  var previewFrame = document.querySelector(".preview-frame");
  var previewStage = document.getElementById("preview-stage");
  var previewProgressBar = document.getElementById("preview-progress-bar");

  var activeTabIndex = 0;
  var cycleDuration = 5500;
  var cycleStart = Date.now();
  var isPaused = false;
  var userSelectedManually = false;

  function activateTab(index, animateFade) {
    if (!previewTabs[index]) return;
    activeTabIndex = index;
    var tab = previewTabs[index];
    var src = tab.getAttribute("data-src");
    var alt = tab.getAttribute("data-alt");
    var caption = tab.getAttribute("data-caption");

    previewTabs.forEach(function (t, i) {
      var active = i === index;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });

    if (previewImg && src) {
      if (animateFade && !prefersReducedMotion) {
        previewImg.classList.add("is-fading");
        setTimeout(function () {
          previewImg.setAttribute("src", src);
          if (alt) previewImg.setAttribute("alt", alt);
          previewImg.classList.remove("is-fading");
        }, 120);
      } else {
        previewImg.setAttribute("src", src);
        if (alt) previewImg.setAttribute("alt", alt);
      }
    }

    if (previewCaption && caption) {
      previewCaption.textContent = caption;
    }

    cycleStart = Date.now();
    if (previewProgressBar) {
      previewProgressBar.style.width = "0%";
    }
  }

  previewTabs.forEach(function (tab, idx) {
    tab.addEventListener("click", function () {
      userSelectedManually = true;
      activateTab(idx, true);
      if (previewProgressBar) previewProgressBar.style.width = "100%";
    });
  });

  if (previewFrame) {
    previewFrame.addEventListener("mouseenter", function () {
      isPaused = true;
    });
    previewFrame.addEventListener("mouseleave", function () {
      isPaused = false;
      cycleStart = Date.now();
    });
  }

  if (!prefersReducedMotion && previewTabs.length > 1) {
    setInterval(function () {
      if (isPaused || userSelectedManually) return;
      var elapsed = Date.now() - cycleStart;
      var pct = Math.min(100, (elapsed / cycleDuration) * 100);
      if (previewProgressBar) {
        previewProgressBar.style.width = pct + "%";
      }
      if (elapsed >= cycleDuration) {
        activateTab((activeTabIndex + 1) % previewTabs.length, true);
      }
    }, 80);
  }

  // Lightbox Modal for crisp full-size screenshot inspection
  var lightbox = document.getElementById("screenshot-lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxTitle = document.getElementById("lightbox-title");
  var lightboxClose = document.getElementById("lightbox-close");

  function openLightbox() {
    if (!lightbox || !lightboxImg || !previewImg) return;
    lightboxImg.setAttribute("src", previewImg.getAttribute("src") || "");
    lightboxImg.setAttribute("alt", previewImg.getAttribute("alt") || "");
    if (lightboxTitle && previewCaption) {
      lightboxTitle.textContent = previewCaption.textContent;
    }
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    isPaused = true;
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    isPaused = false;
  }

  if (previewStage) {
    previewStage.addEventListener("click", openLightbox);
    previewStage.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox();
      }
    });
  }

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeDrawer();
      closeLightbox();
    }
  });

  // 7. Copy Support Email
  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone, function () {
        fallbackCopy(text, onDone);
      });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
    } catch (err) {
      // Ignore copy fallback errors
    }
    document.body.removeChild(area);
    if (onDone) onDone();
  }

  var copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", function () {
      copyText(SUPPORT_EMAIL, function () {
        var prev = copyEmailBtn.textContent;
        copyEmailBtn.textContent = "Copied!";
        setTimeout(function () {
          copyEmailBtn.textContent = prev;
        }, 1800);
      });
    });
  }
})();
