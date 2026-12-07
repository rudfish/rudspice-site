(function () {
  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header turns solid after the hero logo scrolls away.
  var bar = document.querySelector("[data-bar]");
  var heroLogo = document.querySelector(".hero-logo");
  function onScroll() {
    var limit = heroLogo ? heroLogo.getBoundingClientRect().bottom : 40;
    bar.classList.toggle("is-solid", limit < 70 || window.scrollY > window.innerHeight * 0.6);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Intro.
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      root.classList.add("is-in");
      if (!reduced) setTimeout(function () { root.classList.add("is-idle"); }, 1400);
    });
  });

  // Reveal on scroll.
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Gentle parallax on the spice band. Transform only, no layout work.
  var band = document.querySelector("[data-parallax]");
  if (band && !reduced) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var r = band.parentNode.parentNode.getBoundingClientRect();
      var vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / (vh + r.height);
      band.style.transform = "translate3d(0," + (p * -9).toFixed(2) + "%,0)";
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  // Shake the bottle: a short burst of spice dust.
  var btn = document.querySelector("[data-shake]");
  var canvas = document.querySelector("[data-dust]");
  if (!btn || !canvas) return;
  var ctx = canvas.getContext("2d");
  var parts = [];
  var running = false;
  var colors = ["rgb(196,58,26)", "rgb(240,120,48)", "rgb(150,52,22)", "rgb(226,86,40)", "rgb(243,236,222)"];

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burst() {
    size();
    var c = canvas.getBoundingClientRect();
    var b = btn.getBoundingClientRect();
    var x = b.left - c.left + b.width / 2;
    var y = b.top - c.top + b.height * 0.06;
    for (var i = 0; i < 90; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      var s = 2 + Math.random() * 5;
      parts.push({ x: x + (Math.random() - 0.5) * b.width * 0.5, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 0.8 + Math.random() * 2.2, life: 1, c: colors[(Math.random() * colors.length) | 0] });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function tick() {
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.vy += 0.16; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.life -= 0.012;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    if (parts.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, w, h); }
  }

  btn.addEventListener("click", function () {
    if (reduced) return;
    btn.classList.remove("is-shaking");
    void btn.offsetWidth;
    btn.classList.add("is-shaking");
    setTimeout(burst, 120);
  });
  btn.addEventListener("animationend", function (e) {
    if (e.animationName === "shake") btn.classList.remove("is-shaking");
  });
})();
