(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  var hasG = typeof window.gsap !== "undefined";
  var hasA = typeof window.anime !== "undefined";

  if (hasG && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (hasG && window.Flip) gsap.registerPlugin(Flip);

  var shim = {
    set: function (t, v) { apply(t, v); },
    to: function (t, v) { apply(t, v); return { kill: function () {} }; },
    from: function () { return { kill: function () {} }; },
    fromTo: function (t, a, b) { apply(t, b); return { kill: function () {} }; },
    timeline: function () {
      var o = { to: f, from: f, fromTo: f2, set: f, add: f, call: fc, kill: function () {}, eventCallback: function () { return o; } };
      function f(t, v) { apply(t, v); return o; }
      function f2(t, a, b) { apply(t, b); return o; }
      function fc(fn) { try { fn(); } catch (e) {} return o; }
      return o;
    },
    quickTo: function (t, p) { return function (v) { var o = {}; o[p] = v; apply(t, o); }; },
    utils: { toArray: function (x) { return typeof x === "string" ? Array.prototype.slice.call(document.querySelectorAll(x)) : (x && x.length !== undefined && !x.nodeType ? Array.prototype.slice.call(x) : [x]); } },
    killTweensOf: function () {}
  };
  function apply(t, v) {
    var els = typeof t === "string" ? document.querySelectorAll(t) : (t && t.nodeType ? [t] : (t && t.length !== undefined ? t : [t]));
    Array.prototype.forEach.call(els, function (el) {
      if (!el || !el.style) return;
      Object.keys(v).forEach(function (k) {
        if (["duration", "delay", "ease", "stagger", "onComplete", "onUpdate", "onStart", "overwrite", "repeat", "yoyo", "paused", "immediateRender", "clearProps"].indexOf(k) >= 0) return;
        if (k === "opacity") el.style.opacity = v[k];
        else if (k === "x") el.style.transform = "translateX(" + v[k] + "px)";
        else if (k === "y") el.style.transform = "translateY(" + v[k] + "px)";
        else if (k === "scale") el.style.transform = "scale(" + v[k] + ")";
        else if (k === "width") el.style.width = typeof v[k] === "number" ? v[k] + "px" : v[k];
        else if (typeof v[k] !== "object" && typeof v[k] !== "function") { try { el.style[k] = v[k]; } catch (e) {} }
      });
      if (v.onComplete) try { v.onComplete(); } catch (e) {}
    });
  }
  var g = hasG ? window.gsap : shim;

  function animeSafe(cfg) {
    if (!hasA) {
      if (cfg.complete) cfg.complete();
      return { pause: function () {}, play: function () {}, restart: function () {} };
    }
    return window.anime(cfg);
  }

  var MO = {
    g: g, reduce: reduce, coarse: coarse, hasG: hasG, hasA: hasA,

    dur: function (v) { return reduce ? 0.001 : v; },

    enter: function (root, opts) {
      opts = opts || {};
      if (!root) return;
      var items = root.querySelectorAll("[data-anim]");
      if (!items.length) items = root.children;
      g.set(items, { opacity: 0, y: reduce ? 0 : 22, filter: reduce ? "none" : "blur(6px)" });
      g.to(items, {
        opacity: 1, y: 0, filter: "blur(0px)",
        duration: MO.dur(0.68), ease: "expo.out",
        stagger: reduce ? 0 : { each: 0.045, from: "start" },
        delay: opts.delay || 0,
        clearProps: "filter"
      });
    },

    swap: function (container, render, dir) {
      var old = container.firstElementChild;
      var tl = g.timeline();
      if (old && !reduce) {
        tl.to(old, {
          opacity: 0, y: -14, scale: 0.985, filter: "blur(8px)",
          duration: MO.dur(0.26), ease: "power2.in"
        });
      }
      tl.call(function () {
        container.innerHTML = "";
        var node = render();
        if (node) container.appendChild(node);
        var sc = container.closest(".view-scroll");
        if (sc) sc.scrollTop = 0;
        MO.hydrate(container);
        MO.enter(node || container);
      });
      return tl;
    },

    count: function (el, to, opts) {
      opts = opts || {};
      var from = opts.from || 0;
      var fmt = opts.format || function (v) { return Math.round(v).toLocaleString("pt-BR"); };
      if (reduce) { el.textContent = fmt(to); return; }
      var o = { v: from };
      g.to(o, {
        v: to, duration: MO.dur(opts.duration || 1.25), ease: "expo.out", delay: opts.delay || 0,
        onUpdate: function () { el.textContent = fmt(o.v); },
        onComplete: function () { el.textContent = fmt(to); }
      });
    },

    ripple: function (el, ev) {
      if (reduce) return;
      var r = el.getBoundingClientRect();
      var size = Math.max(r.width, r.height) * 2.2;
      var sp = document.createElement("span");
      sp.className = "ripple";
      sp.style.width = sp.style.height = size + "px";
      sp.style.left = ((ev ? ev.clientX - r.left : r.width / 2) - size / 2) + "px";
      sp.style.top = ((ev ? ev.clientY - r.top : r.height / 2) - size / 2) + "px";
      el.appendChild(sp);
      g.fromTo(sp, { scale: 0, opacity: 0.3 }, {
        scale: 1, opacity: 0, duration: MO.dur(0.62), ease: "power2.out",
        onComplete: function () { sp.remove(); }
      });
    },

    press: function (el) {
      if (reduce) return;
      g.to(el, { scale: 0.962, duration: MO.dur(0.12), ease: "power2.out" });
    },
    release: function (el) {
      if (reduce) return;
      g.to(el, { scale: 1, duration: MO.dur(0.5), ease: "elastic.out(1, 0.45)" });
    },

    tilt: function (el, strength) {
      if (reduce || coarse) return;
      strength = strength || 7;
      var rx = g.quickTo(el, "rotationX", { duration: 0.5, ease: "power3.out" });
      var ry = g.quickTo(el, "rotationY", { duration: 0.5, ease: "power3.out" });
      var ty = g.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        rx(-py * strength); ry(px * strength); ty(-4);
        el.style.transformPerspective = "900px";
      });
      el.addEventListener("pointerleave", function () { rx(0); ry(0); ty(0); });
    },

    magnetic: function (el, k) {
      if (reduce || coarse) return;
      k = k || 0.28;
      var x = g.quickTo(el, "x", { duration: 0.55, ease: "power3.out" });
      var y = g.quickTo(el, "y", { duration: 0.55, ease: "power3.out" });
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * k);
        y((e.clientY - r.top - r.height / 2) * k);
      });
      el.addEventListener("pointerleave", function () { x(0); y(0); });
    },

    movePill: function (pill, target, first) {
      if (!pill || !target) return;
      var pr = pill.parentElement.getBoundingClientRect();
      var tr = target.getBoundingClientRect();
      var y = tr.top - pr.top;
      if (first || reduce) {
        g.set(pill, { y: y, height: tr.height, opacity: 1 });
        return;
      }
      g.to(pill, { y: y, height: tr.height, opacity: 1, duration: MO.dur(0.52), ease: "elastic.out(1, 0.74)" });
    },

    moveThumb: function (thumb, target, first) {
      if (!thumb || !target) return;
      var pr = thumb.parentElement.getBoundingClientRect();
      var tr = target.getBoundingClientRect();
      var cfg = { x: tr.left - pr.left - 3, width: tr.width };
      if (first || reduce) g.set(thumb, cfg);
      else g.to(thumb, Object.assign({ duration: MO.dur(0.5), ease: "elastic.out(1, 0.8)" }, cfg));
    },

    moveInk: function (ink, target, first) {
      if (!ink || !target) return;
      var pr = ink.parentElement.getBoundingClientRect();
      var tr = target.getBoundingClientRect();
      var cfg = { x: tr.left - pr.left + ink.parentElement.scrollLeft, width: tr.width };
      if (first || reduce) g.set(ink, cfg);
      else g.to(ink, Object.assign({ duration: MO.dur(0.46), ease: "power4.out" }, cfg));
    },

    drawPath: function (path, opts) {
      opts = opts || {};
      var len;
      try { len = path.getTotalLength(); } catch (e) { return; }
      if (!len) return;
      if (reduce) { path.style.strokeDasharray = ""; path.style.strokeDashoffset = 0; return; }
      g.set(path, { attr: { "stroke-dasharray": len, "stroke-dashoffset": len } });
      g.to(path, {
        attr: { "stroke-dashoffset": 0 },
        duration: MO.dur(opts.duration || 1.5), ease: opts.ease || "power3.inOut", delay: opts.delay || 0
      });
    },

    fillArea: function (el, opts) {
      opts = opts || {};
      if (reduce) { g.set(el, { opacity: 1 }); return; }
      g.fromTo(el, { opacity: 0, scaleY: 0.6, transformOrigin: "bottom" },
        { opacity: 1, scaleY: 1, duration: MO.dur(1.1), ease: "expo.out", delay: opts.delay || 0 });
    },

    bars: function (nodes, opts) {
      opts = opts || {};
      g.fromTo(nodes, { scaleY: 0, transformOrigin: "bottom" },
        { scaleY: 1, duration: MO.dur(0.86), ease: "expo.out", stagger: reduce ? 0 : 0.045, delay: opts.delay || 0 });
    },

    grow: function (node, pct, opts) {
      opts = opts || {};
      if (reduce) { node.style.width = pct + "%"; return; }
      g.fromTo(node, { width: "0%" }, { width: pct + "%", duration: MO.dur(opts.duration || 1.05), ease: "expo.out", delay: opts.delay || 0 });
    },

    ring: function (circle, pct, opts) {
      opts = opts || {};
      var r = parseFloat(circle.getAttribute("r"));
      var c = 2 * Math.PI * r;
      circle.setAttribute("stroke-dasharray", c);
      if (reduce) { circle.setAttribute("stroke-dashoffset", c * (1 - pct / 100)); return; }
      g.fromTo(circle, { attr: { "stroke-dashoffset": c } },
        { attr: { "stroke-dashoffset": c * (1 - pct / 100) }, duration: MO.dur(1.25), ease: "expo.out", delay: opts.delay || 0 });
    },

    marker: function (el, delay) {
      if (reduce) { g.set(el, { scaleX: 1 }); return; }
      g.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: MO.dur(0.75), ease: "power3.inOut", delay: delay || 0.3 });
    },

    heat: function (cells) {
      if (!cells.length) return;
      animeSafe({
        targets: cells, scale: [0.2, 1], opacity: [0, 1],
        delay: hasA ? window.anime.stagger(7, { grid: [26, Math.ceil(cells.length / 26)], from: "first" }) : 0,
        duration: reduce ? 1 : 620, easing: "easeOutElastic(1, .7)"
      });
    },

    pop: function (el, opts) {
      opts = opts || {};
      if (reduce) return;
      g.fromTo(el, { scale: 0.86, opacity: 0 },
        { scale: 1, opacity: 1, duration: MO.dur(0.6), ease: "elastic.out(1, 0.62)", delay: opts.delay || 0 });
    },

    shake: function (el) {
      if (reduce) return;
      animeSafe({ targets: el, translateX: [0, -7, 6, -4, 3, 0], duration: 420, easing: "easeInOutSine" });
    },

    pulse: function (el) {
      if (reduce) return;
      var ring = document.createElement("i");
      ring.className = "pulse-ring";
      el.appendChild(ring);
      g.fromTo(ring, { scale: 0.86, opacity: 0.9 }, {
        scale: 1.5, opacity: 0, duration: MO.dur(0.9), ease: "power2.out",
        onComplete: function () { ring.remove(); }
      });
    },

    checkmark: function (svgPath) {
      if (!svgPath) return;
      MO.drawPath(svgPath, { duration: 0.42, ease: "power2.out" });
    },

    openOverlay: function (node, kind) {
      var scrim = document.createElement("div");
      scrim.className = "scrim";
      document.body.appendChild(scrim);
      document.body.appendChild(node);
      g.to(scrim, { opacity: 1, duration: MO.dur(0.3), ease: "power2.out" });
      var sheet = kind === "modal" && window.innerWidth <= 680;
      if (kind === "drawer") {
        g.fromTo(node, { x: "100%" }, { x: "0%", duration: MO.dur(0.56), ease: "expo.out" });
      } else if (sheet) {
        g.fromTo(node, { y: "100%" }, { y: "0%", duration: MO.dur(0.5), ease: "expo.out" });
      } else if (kind === "palette") {
        g.fromTo(node, { opacity: 0, y: -16, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: MO.dur(0.44), ease: "expo.out" });
      } else {
        g.fromTo(node, { opacity: 0, scale: 0.94, y: 12 },
          { opacity: 1, scale: 1, y: 0, duration: MO.dur(0.5), ease: "expo.out" });
      }
      var body = node.querySelector(".drawer__body, .modal__body, .palette__list");
      if (body) MO.enter(body, { delay: 0.1 });
      function close() {
        g.to(scrim, { opacity: 0, duration: MO.dur(0.26), onComplete: function () { scrim.remove(); } });
        var cfg = kind === "drawer" ? { x: "100%" } : sheet ? { y: "100%" } : { opacity: 0, scale: 0.96, y: kind === "palette" ? -12 : 10 };
        g.to(node, Object.assign({ duration: MO.dur(0.3), ease: "power3.in", onComplete: function () { node.remove(); } }, cfg));
        document.removeEventListener("keydown", onKey);
      }
      function onKey(e) { if (e.key === "Escape") close(); }
      scrim.addEventListener("click", close);
      document.addEventListener("keydown", onKey);
      node.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", close); });
      return close;
    },

    toast: function (msg, kind) {
      kind = kind || "ok";
      var host = document.querySelector(".toasts");
      if (!host) { host = document.createElement("div"); host.className = "toasts"; document.body.appendChild(host); }
      var icons = {
        ok: '<path d="M20 6 9 17l-5-5"/>',
        info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>',
        warn: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
        danger: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>'
      };
      var tones = { ok: "var(--ok)", info: "var(--info)", warn: "var(--warn)", danger: "var(--danger)" };
      var soft = { ok: "var(--ok-soft)", info: "var(--info-soft)", warn: "var(--warn-soft)", danger: "var(--danger-soft)" };
      var el = document.createElement("div");
      el.className = "toast";
      el.innerHTML = '<span class="toast__icon" style="background:' + soft[kind] + ';color:' + tones[kind] + '">'
        + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + icons[kind] + '</svg></span><span>' + msg + '</span>';
      host.appendChild(el);
      g.fromTo(el, { opacity: 0, x: 40, scale: 0.92 },
        { opacity: 1, x: 0, scale: 1, duration: MO.dur(0.56), ease: "elastic.out(1, 0.68)" });
      var mark = el.querySelector("svg path");
      if (mark) MO.checkmark(mark);
      setTimeout(function () {
        g.to(el, { opacity: 0, x: 30, scale: 0.95, duration: MO.dur(0.32), ease: "power2.in", onComplete: function () { el.remove(); } });
      }, 3200);
    },

    themeSwap: function (origin, apply) {
      if (reduce || !document.documentElement.animate) { apply(); return; }
      var veil = document.createElement("div");
      var r = origin ? origin.getBoundingClientRect() : { left: innerWidth - 60, top: 30, width: 36, height: 36 };
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var max = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
      veil.style.cssText = "position:fixed;inset:0;z-index:200;pointer-events:none;backdrop-filter:blur(0px)";
      document.body.appendChild(veil);
      apply();
      veil.style.background = "radial-gradient(circle at " + cx + "px " + cy + "px, transparent 0, transparent 100%)";
      var o = { r: 0 };
      g.to(o, {
        r: max, duration: MO.dur(0.72), ease: "power2.inOut",
        onUpdate: function () {
          veil.style.boxShadow = "0 0 0 " + o.r + "px rgba(255,97,0,0.04)";
        },
        onComplete: function () { veil.remove(); }
      });
      var burst = document.createElement("div");
      burst.style.cssText = "position:fixed;left:" + cx + "px;top:" + cy + "px;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:99px;background:var(--brand);z-index:201;pointer-events:none";
      document.body.appendChild(burst);
      g.fromTo(burst, { scale: 0, opacity: 0.5 }, {
        scale: max / 5, opacity: 0, duration: MO.dur(0.8), ease: "power3.out",
        onComplete: function () { burst.remove(); }
      });
    },

    reveal: function (root) {
      if (!hasG || !window.ScrollTrigger || reduce) return;
      var sc = document.querySelector(".view-scroll");
      root.querySelectorAll("[data-reveal]").forEach(function (el) {
        g.fromTo(el, { opacity: 0, y: 30 }, {
          opacity: 1, y: 0, duration: 0.8, ease: "expo.out",
          scrollTrigger: { trigger: el, scroller: sc || window, start: "top 92%", once: true }
        });
      });
    },

    hydrate: function (root) {
      root = root || document;
      root.querySelectorAll(".btn, .profile, .icon-btn, .att__b, .nav-item, .seg button, .tabs button").forEach(function (el) {
        if (el.dataset.mo) return;
        el.dataset.mo = "1";
        el.addEventListener("pointerdown", function (e) { MO.press(el); if (el.classList.contains("btn") || el.classList.contains("profile")) MO.ripple(el, e); });
        el.addEventListener("pointerup", function () { MO.release(el); });
        el.addEventListener("pointerleave", function () { MO.release(el); });
      });
      if (!coarse) root.querySelectorAll("[data-tilt]").forEach(function (el) {
        if (el.dataset.moTilt) return;
        el.dataset.moTilt = "1";
        MO.tilt(el, parseFloat(el.dataset.tiltStrength) || 6);
      });
      if (!coarse) root.querySelectorAll("[data-magnetic]").forEach(function (el) {
        if (el.dataset.moMag) return;
        el.dataset.moMag = "1";
        MO.magnetic(el);
      });
      if (!coarse) root.querySelectorAll(".card.is-hoverable").forEach(function (el) {
        if (el.dataset.moHover) return;
        el.dataset.moHover = "1";
        el.addEventListener("pointerenter", function () { if (!reduce) g.to(el, { y: -4, duration: 0.42, ease: "power3.out" }); });
        el.addEventListener("pointerleave", function () { if (!reduce) g.to(el, { y: 0, duration: 0.55, ease: "elastic.out(1, .6)" }); });
      });
      root.querySelectorAll("[data-count]").forEach(function (el) {
        if (el.dataset.moCount) return;
        el.dataset.moCount = "1";
        var to = parseFloat(el.dataset.count);
        var suffix = el.dataset.suffix || "";
        var prefix = el.dataset.prefix || "";
        var dec = parseInt(el.dataset.dec || "0", 10);
        MO.count(el, to, {
          delay: parseFloat(el.dataset.delay || "0.1"),
          format: function (v) {
            return prefix + v.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
          }
        });
      });
      root.querySelectorAll("[data-grow]").forEach(function (el) {
        if (el.dataset.moGrow) return;
        el.dataset.moGrow = "1";
        MO.grow(el, parseFloat(el.dataset.grow), { delay: parseFloat(el.dataset.delay || "0.2") });
      });
      root.querySelectorAll("[data-ring]").forEach(function (el) {
        if (el.dataset.moRing) return;
        el.dataset.moRing = "1";
        MO.ring(el, parseFloat(el.dataset.ring), { delay: parseFloat(el.dataset.delay || "0.2") });
      });
      root.querySelectorAll("[data-draw]").forEach(function (el) {
        if (el.dataset.moDraw) return;
        el.dataset.moDraw = "1";
        MO.drawPath(el, { delay: parseFloat(el.dataset.delay || "0.18"), duration: parseFloat(el.dataset.dur || "1.4") });
      });
      root.querySelectorAll("[data-area]").forEach(function (el) {
        if (el.dataset.moArea) return;
        el.dataset.moArea = "1";
        MO.fillArea(el, { delay: parseFloat(el.dataset.delay || "0.3") });
      });
      root.querySelectorAll("[data-barset]").forEach(function (el) {
        if (el.dataset.moBars) return;
        el.dataset.moBars = "1";
        MO.bars(el.children, { delay: parseFloat(el.dataset.delay || "0.2") });
      });
      root.querySelectorAll(".heat").forEach(function (el) {
        if (el.dataset.moHeat) return;
        el.dataset.moHeat = "1";
        MO.heat(Array.prototype.slice.call(el.children));
      });
      root.querySelectorAll(".marker-hl").forEach(function (el) {
        if (el.dataset.moMark) return;
        el.dataset.moMark = "1";
        MO.marker(el, 0.45);
      });
      MO.reveal(root);
    }
  };

  window.MO = MO;
})();
