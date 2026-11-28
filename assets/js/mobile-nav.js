/**
 * MotoCraft SLT — accessible mobile navigation.
 *
 * The desktop navigation is static HTML on every page. This script clones its
 * links into a modal-style mobile panel so the links, relative paths, and
 * current-page state stay consistent everywhere (including /policies/ pages).
 */

(function () {
  "use strict";

  function initMobileNav() {
    const toggle = document.getElementById("navToggle");
    const desktopLinks = document.querySelectorAll(".nav-links a");

    if (!toggle || desktopLinks.length === 0 || document.getElementById("mobileNav")) {
      return;
    }

    const overlay = document.createElement("div");
    overlay.className = "mobile-nav";
    overlay.id = "mobileNav";
    overlay.setAttribute("aria-hidden", "true");
    overlay.setAttribute("inert", "");
    overlay.innerHTML = `
      <div class="mobile-nav__backdrop" data-nav-close></div>
      <div class="mobile-nav__panel" role="dialog" aria-modal="true" aria-label="Site navigation">
        <div class="mobile-nav__head">
          <span class="brand-text">MotoCraft <span>SLT</span></span>
          <button class="mobile-nav__close" type="button" data-nav-close aria-label="Close navigation menu">&times;</button>
        </div>
        <ul class="mobile-nav__links"></ul>
        <div class="mobile-nav__footer">
          <a class="btn btn-whatsapp btn-block" href="https://wa.me/message/E7TKUN2VND7MM1" target="_blank" rel="noopener noreferrer">WhatsApp us</a>
          <a class="btn btn-outline btn-block" href="tel:+8801350590514">Call 01350-590514</a>
        </div>
      </div>
    `;

    const linkList = overlay.querySelector(".mobile-nav__links");
    desktopLinks.forEach(function (link) {
      const item = document.createElement("li");
      item.appendChild(link.cloneNode(true));
      linkList.appendChild(item);
    });

    document.body.appendChild(overlay);

    const panel = overlay.querySelector(".mobile-nav__panel");
    const closeButton = overlay.querySelector(".mobile-nav__close");
    const desktopBreakpoint = window.matchMedia("(min-width: 961px)");
    let lastFocusedElement = null;

    toggle.setAttribute("aria-controls", "mobileNav");
    toggle.setAttribute("aria-haspopup", "dialog");

    function isOpen() {
      return overlay.classList.contains("is-open");
    }

    function getFocusableElements() {
      return Array.from(
        panel.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter(function (element) {
        return element.getClientRects().length > 0;
      });
    }

    function openNav() {
      // Always restore focus to the toggle: a pointer click may not focus it
      // consistently across browsers, and the toggle is the control that owns
      // the dialog.
      lastFocusedElement = toggle;
      overlay.classList.add("is-open");
      overlay.setAttribute("aria-hidden", "false");
      overlay.removeAttribute("inert");
      document.body.classList.add("nav-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close navigation menu");

      // Move focus into the dialog immediately. The fallback covers browsers
      // that need a frame before the newly visible panel can receive focus.
      closeButton.focus({ preventScroll: true });
      window.requestAnimationFrame(function () {
        if (document.activeElement !== closeButton) {
          closeButton.focus({ preventScroll: true });
        }
      });
    }

    function closeNav(restoreFocus) {
      if (!isOpen()) {
        return;
      }

      overlay.classList.remove("is-open");
      overlay.setAttribute("aria-hidden", "true");
      overlay.setAttribute("inert", "");
      document.body.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");

      if (restoreFocus !== false && lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      }
      lastFocusedElement = null;
    }

    toggle.addEventListener("click", function () {
      if (isOpen()) {
        closeNav();
      } else {
        openNav();
      }
    });

    overlay.addEventListener("click", function (event) {
      if (event.target.closest("[data-nav-close]")) {
        closeNav();
      }
    });

    overlay.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeNav(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (!isOpen()) {
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        closeNav();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusable = getFocusableElements();
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!panel.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
        return;
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    function handleBreakpointChange(event) {
      if (event.matches) {
        closeNav(false);
      }
    }

    if (typeof desktopBreakpoint.addEventListener === "function") {
      desktopBreakpoint.addEventListener("change", handleBreakpointChange);
    } else if (typeof desktopBreakpoint.addListener === "function") {
      desktopBreakpoint.addListener(handleBreakpointChange);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMobileNav();

    document.querySelectorAll("[data-current-year]").forEach(function (element) {
      element.textContent = String(new Date().getFullYear());
    });
  });
})();
