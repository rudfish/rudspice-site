(function () {
  var header = document.querySelector("[data-header]");
  var nav = document.querySelector("[data-nav]");
  var indicator = document.querySelector("[data-indicator]");
  var menu = document.querySelector("[data-menu]");
  var openButton = document.querySelector("[data-menu-button]");
  var closeButton = document.querySelector("[data-menu-close]");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var easeTimer = 0;

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-compact", window.scrollY > 12);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function navReady() {
    return nav && indicator && nav.getClientRects().length > 0;
  }

  function place(link, animate) {
    if (!navReady() || !link) return;
    var navBox = nav.getBoundingClientRect();
    var box = link.getBoundingClientRect();
    var pad = 14;
    var x = box.left - navBox.left + pad;
    var width = Math.max(16, box.width - pad * 2);
    indicator.style.transition = animate && !reduced ? "" : "none";
    indicator.style.transform = "translateX(" + x + "px)";
    indicator.style.width = width + "px";
    if (!animate || reduced) {
      indicator.getBoundingClientRect();
      indicator.style.transition = "";
    }
  }

  if (nav) {
    var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
    var current = links.filter(function (link) {
      return link.getAttribute("aria-current") === "page";
    })[0] || links[0];
    var key = "rudspice-nav";
    var prev = Number(window.sessionStorage.getItem(key));
    var currentIndex = links.indexOf(current);
    if (currentIndex > -1) window.sessionStorage.setItem(key, String(currentIndex));

    function settle() {
      if (!navReady()) return;
      var from = links[prev];
      if (!reduced && from && from !== current && prev > -1) {
        place(from, false);
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () {
            place(current, true);
          });
        });
      } else {
        place(current, false);
      }
    }

    settle();
    window.addEventListener("resize", function () {
      place(current, false);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        place(current, false);
      });
    }

    links.forEach(function (link) {
      link.addEventListener("mouseenter", function () {
        place(link, true);
      });
      link.addEventListener("focus", function () {
        place(link, true);
      });
    });
    nav.addEventListener("mouseleave", function () {
      place(current, true);
    });
    nav.addEventListener("focusout", function (event) {
      if (!nav.contains(event.relatedTarget)) place(current, true);
    });
  }

  var lastFocus = null;

  function tabbables() {
    return Array.prototype.slice.call(
      menu.querySelectorAll("a[href], button:not([disabled])")
    );
  }

  function onMenuKey(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      return;
    }
    if (event.key !== "Tab") return;
    var items = tabbables();
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openMenu() {
    if (!menu || !openButton) return;
    lastFocus = document.activeElement;
    menu.hidden = false;
    window.requestAnimationFrame(function () {
      menu.classList.add("is-open");
    });
    openButton.setAttribute("aria-expanded", "true");
    document.body.classList.add("menu-open");
    document.addEventListener("keydown", onMenuKey);
    if (closeButton) closeButton.focus();
  }

  function closeMenu() {
    if (!menu || !openButton || menu.hidden) return;
    menu.classList.remove("is-open");
    openButton.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    document.removeEventListener("keydown", onMenuKey);
    var finish = function () {
      menu.hidden = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    if (reduced) {
      finish();
      return;
    }
    window.clearTimeout(easeTimer);
    easeTimer = window.setTimeout(finish, 280);
  }

  if (openButton) openButton.addEventListener("click", openMenu);
  if (closeButton) closeButton.addEventListener("click", closeMenu);
  if (menu) {
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });
  }

  var nodes = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    nodes.forEach(function (node) {
      node.classList.add("is-in");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    nodes.forEach(function (node) {
      observer.observe(node);
    });
  }

  var form = document.querySelector("[data-notify]");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var note = form.querySelector("[data-note]");
      if (!note) return;
      note.textContent = "Not sent. Email rudspice@gmail.com and ask to be added when ordering opens.";
      note.focus();
    });
  }
})();
