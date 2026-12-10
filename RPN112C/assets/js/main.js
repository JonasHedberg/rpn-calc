/* RPN 112C website — small progressive enhancements. No tracking, no third parties. */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  // ---- Mobile navigation ----------------------------------------------------
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.querySelector("use").setAttribute("href", "assets/img/icons.svg#" + (open ? "close" : "menu"));
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.querySelector("use").setAttribute("href", "assets/img/icons.svg#menu");
      }
    });
  }

  // ---- Reveal on scroll -----------------------------------------------------
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  // ---- Gallery arrows -------------------------------------------------------
  var gallery = document.querySelector(".gallery");
  if (gallery) {
    document.querySelectorAll("[data-gallery]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dir = btn.getAttribute("data-gallery") === "next" ? 1 : -1;
        gallery.scrollBy({ left: dir * 524, behavior: "smooth" });
      });
    });
  }

  // ---- Interactive RPN stack demo --------------------------------------------
  // Walks through (3 + 4) × 5 = 35 with the real four-level stack behaviour:
  // ENTER copies X into Y and the next digit replaces X; operations drop the stack.
  var demo = document.querySelector("[data-rpn-demo]");
  if (demo) {
    var steps = [
      { key: 0, stack: [0, 0, 0, 3], changed: ["x"], text: "Key in <b>3</b>. It appears in X, the display register." },
      { key: 1, stack: [0, 0, 3, 3], changed: ["y"], text: "<b>ENTER</b> copies 3 into Y. The next number you type will replace X." },
      { key: 2, stack: [0, 0, 3, 4], changed: ["x"], text: "Key in <b>4</b>. Now both operands are waiting on the stack." },
      { key: 3, stack: [0, 0, 0, 7], changed: ["x", "y"], text: "<b>+</b> adds Y and X. The result 7 lands in X and the stack drops." },
      { key: 4, stack: [0, 0, 7, 5], changed: ["x", "y"], text: "Key in <b>5</b>. The 7 lifts automatically into Y — no ENTER and no parentheses needed." },
      { key: 5, stack: [0, 0, 0, 35], changed: ["x", "y"], text: "<b>×</b> multiplies: (3 + 4) × 5 = <b>35</b>. Intermediate results stay on the stack." }
    ];
    var start = { stack: [0, 0, 0, 0], text: "Press <b>Step</b> to calculate (3 + 4) × 5 the RPN way — just like on the watch." };
    var keys = demo.querySelectorAll(".demo-keys .k");
    var rows = { t: demo.querySelector("[data-reg=t]"), z: demo.querySelector("[data-reg=z]"), y: demo.querySelector("[data-reg=y]"), x: demo.querySelector("[data-reg=x]") };
    var lcd = demo.querySelector("[data-lcd]");
    var caption = demo.querySelector(".demo-caption");
    var stepBtn = demo.querySelector("[data-demo=step]");
    var playBtn = demo.querySelector("[data-demo=play]");
    var resetBtn = demo.querySelector("[data-demo=reset]");
    var index = -1;
    var timer = null;

    function fmt(n) { return n.toFixed(2); }

    function render() {
      var s = index < 0 ? start : steps[index];
      var names = ["t", "z", "y", "x"];
      names.forEach(function (name, i) {
        var row = rows[name];
        row.querySelector(".val").textContent = fmt(s.stack[i]);
        row.classList.remove("changed");
        if (s.changed && s.changed.indexOf(name) !== -1) {
          void row.offsetWidth; // restart the flash animation
          row.classList.add("changed");
        }
      });
      lcd.textContent = fmt(s.stack[3]);
      caption.innerHTML = s.text;
      keys.forEach(function (k, i) {
        k.classList.toggle("done", index >= 0 && i < steps[index].key);
        k.classList.toggle("active", index >= 0 && i === steps[index].key);
      });
      stepBtn.disabled = index >= steps.length - 1;
    }

    function step() {
      if (index < steps.length - 1) { index++; render(); }
      if (index >= steps.length - 1) stop();
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      playBtn.querySelector("span").textContent = "Play";
    }

    stepBtn.addEventListener("click", function () { stop(); step(); });
    resetBtn.addEventListener("click", function () { stop(); index = -1; render(); });
    playBtn.addEventListener("click", function () {
      if (timer) { stop(); return; }
      if (index >= steps.length - 1) { index = -1; render(); }
      playBtn.querySelector("span").textContent = "Pause";
      step();
      timer = setInterval(step, 1700);
    });
    render();
  }

  // ---- Docs table of contents: highlight the current section ----------------
  var tocLinks = document.querySelectorAll(".toc a[href^='#']");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      var current = null;
      document.querySelectorAll("[data-spy]").forEach(function (el) {
        if (!current && visible[el.id]) current = el.id;
      });
      if (current) {
        tocLinks.forEach(function (a) { a.classList.remove("active"); });
        if (map[current]) map[current].classList.add("active");
      }
    }, { rootMargin: "-80px 0px -65% 0px" });
    document.querySelectorAll("[data-spy]").forEach(function (el) { spy.observe(el); });
  }
})();
