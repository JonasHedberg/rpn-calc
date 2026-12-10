/* RPN 1xC — website script. No dependencies, no tracking, no cookies. */

/* ==========================================================================
   THE ONE PLACE TO EDIT: paste the App Store link here when the app is live,
   e.g. "https://apps.apple.com/app/rpn-1xc/id1234567890".
   While it is empty, every App Store button reads "Coming Soon".
   ========================================================================== */
const APP_STORE_URL = "https://apps.apple.com/app/rpn-1xc/id6843621122";

(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.remove("no-js");

  /* ---------- App Store buttons ---------- */

  $$("[data-appstore]").forEach((el) => {
    if (APP_STORE_URL) {
      el.href = APP_STORE_URL;
      el.rel = "noopener";
    } else {
      el.classList.add("is-soon");
      el.removeAttribute("href");
      el.setAttribute("aria-disabled", "true");
      const small = $("small", el);
      if (small) small.textContent = "Coming soon to the";
    }
  });

  /* ---------- Header ---------- */

  const header = $(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const toggle = $(".nav-toggle");
  const links = $(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */

  // Elements fade in once they come into view. A plain position check on
  // load, scroll and resize is used so that content can never stay hidden.
  let reveals = $$(".reveal");
  if (reducedMotion) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    let queued = false;
    const check = () => {
      queued = false;
      const limit = window.innerHeight * 0.94;
      reveals = reveals.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < limit && r.bottom > 0 || r.bottom < 0) { el.classList.add("in"); return false; }
        return true;
      });
      if (!reveals.length) {
        window.removeEventListener("scroll", queue);
        window.removeEventListener("resize", queue);
      }
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("load", check);
    check();
  }

  /* ---------- Tabs ---------- */

  $$("[role=tablist]").forEach((list) => {
    const tabs = $$("[role=tab]", list);
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        const next = tabs[(i + d + tabs.length) % tabs.length];
        next.focus();
        select(next);
      });
    });
  });

  /* ---------- Lightbox ---------- */

  const lightbox = $("#lightbox");
  if (lightbox && typeof lightbox.showModal === "function") {
    const img = $("img", lightbox);
    const cap = $(".lb-cap", lightbox);
    let group = [];
    let index = 0;

    const show = (i) => {
      index = (i + group.length) % group.length;
      const item = group[index];
      img.src = item.dataset.full;
      img.alt = item.dataset.caption || "";
      cap.textContent = item.dataset.caption || "";
    };

    $$("[data-full]").forEach((item) => {
      item.addEventListener("click", () => {
        group = $$("[data-full]", item.closest("[data-gallery]") || document);
        show(group.indexOf(item));
        lightbox.showModal();
      });
    });

    $(".lb-close", lightbox).addEventListener("click", () => lightbox.close());
    $(".lb-prev", lightbox).addEventListener("click", () => show(index - 1));
    $(".lb-next", lightbox).addEventListener("click", () => show(index + 1));
    lightbox.addEventListener("click", (e) => { if (e.target.classList.contains("stage")) lightbox.close(); });
    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") show(index + 1);
      if (e.key === "ArrowLeft") show(index - 1);
    });
    lightbox.addEventListener("close", () => { img.removeAttribute("src"); });
  }

  /* ---------- Seven-segment calculator demo ---------- */

  const demo = $("#demo");
  if (demo) initDemo(demo);

  function initDemo(root) {
    const CELLS = 11;            // sign position + ten digits, as on the originals
    const PITCH = 36;
    const SEGMENTS = {
      "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd",
      "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", "-": "g", " ": "",
      "A": "abcefg", "b": "cdefg", "C": "adef", "d": "bcdeg", "E": "adefg", "F": "aefg",
      "h": "cefg", "o": "cdeg", "r": "eg", "P": "abefg", "n": "ceg", "u": "cde"
    };

    // Geometry of one digit cell, before the italic skew.
    const t = 5.2, x0 = 5, w = 23, top = t / 2 + 3, bot = 58 - t / 2, mid = (top + bot) / 2;
    const L = x0 + t / 2, R = x0 + w - t / 2, gap = 1.2;
    const hseg = (y, x1, x2) => `${x1},${y} ${x1 + t / 2},${y - t / 2} ${x2 - t / 2},${y - t / 2} ${x2},${y} ${x2 - t / 2},${y + t / 2} ${x1 + t / 2},${y + t / 2}`;
    const vseg = (x, y1, y2) => `${x},${y1} ${x + t / 2},${y1 + t / 2} ${x + t / 2},${y2 - t / 2} ${x},${y2} ${x - t / 2},${y2 - t / 2} ${x - t / 2},${y1 + t / 2}`;
    const SEG_POINTS = {
      a: hseg(top, L + gap, R - gap), g: hseg(mid, L + gap, R - gap), d: hseg(bot, L + gap, R - gap),
      f: vseg(L, top + gap, mid - gap), b: vseg(R, top + gap, mid - gap),
      e: vseg(L, mid + gap, bot - gap), c: vseg(R, mid + gap, bot - gap)
    };

    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${CELLS * PITCH + 6} 70`);
    svg.setAttribute("aria-hidden", "true");
    const g = document.createElementNS(NS, "g");
    g.setAttribute("transform", "translate(8 0) skewX(-7)");
    svg.appendChild(g);

    const cells = [];
    for (let i = 0; i < CELLS; i++) {
      const cg = document.createElementNS(NS, "g");
      cg.setAttribute("transform", `translate(${i * PITCH} 0)`);
      const cell = {};
      const add = (name, el) => {
        // Faint unlit segments, as on a real LCD; the comma tail has none.
        if (name !== "comma") {
          const ghost = el.cloneNode();
          ghost.setAttribute("class", "ghost");
          cg.appendChild(ghost);
        }
        el.setAttribute("class", "seg");
        cg.appendChild(el);
        cell[name] = el;
      };
      for (const [name, pts] of Object.entries(SEG_POINTS)) {
        const p = document.createElementNS(NS, "polygon");
        p.setAttribute("points", pts);
        add(name, p);
      }
      const dp = document.createElementNS(NS, "rect");
      dp.setAttribute("x", x0 + w + 2.5); dp.setAttribute("y", bot - 2.6);
      dp.setAttribute("width", 5.2); dp.setAttribute("height", 5.2);
      add("dp", dp);
      const tail = document.createElementNS(NS, "polygon");
      tail.setAttribute("points", `${x0 + w + 2.5},${bot + 3.4} ${x0 + w + 7.7},${bot + 3.4} ${x0 + w + 2},${bot + 11} ${x0 + w - 0.5},${bot + 11}`);
      add("comma", tail);
      g.appendChild(cg);
      cells.push(cell);
    }
    $(".lcd", root).prepend(svg);

    const lcdLabel = $(".lcd-text", root);

    // "-1,580.17" -> [{ch:"-"}, {ch:"1", comma:true}, ...]
    function parse(text) {
      const out = [];
      for (const ch of text) {
        if ((ch === "." || ch === ",") && out.length) {
          const last = out[out.length - 1];
          if (ch === ".") last.dp = true; else last.comma = true;
        } else {
          out.push({ ch });
        }
      }
      return out;
    }

    function show(text, align) {
      let chars = parse(text);
      let layout = new Array(CELLS).fill(null);
      if (align === "right") {
        chars = chars.slice(-CELLS);
        chars.forEach((c, i) => { layout[CELLS - chars.length + i] = c; });
      } else {
        // The sign has its own position at the far left; the digits follow it.
        if (chars.length && chars[0].ch === "-") { layout[0] = chars.shift(); }
        chars.slice(0, CELLS - 1).forEach((c, i) => { layout[i + 1] = c; });
      }
      layout.forEach((c, i) => {
        const cell = cells[i];
        const on = c ? (SEGMENTS[c.ch] || "") : "";
        for (const s of "abcdefg") cell[s].classList.toggle("on", on.includes(s));
        cell.dp.classList.toggle("on", Boolean(c && (c.dp || c.comma)));
        cell.comma.classList.toggle("on", Boolean(c && c.comma));
      });
      if (lcdLabel) lcdLabel.textContent = text;
    }

    const annun = {};
    $$(".annun span", root).forEach((s) => { annun[s.dataset.a] = s; });
    const setAnnun = (list) => Object.entries(annun).forEach(([k, el]) => el.classList.toggle("on", list.includes(k)));

    // Each demo is a list of phases. A key is [label, style, display after the key].
    const DEMOS = {
      "12c": {
        align: "left", start: "0.00",
        phases: [
          { note: "Clear the financial registers.", keys: [["f", "f"], ["FIN", "", "0.00"]] },
          { note: "30 years of monthly payments: 360 periods.", keys: [["3", "", "3."], ["0", "", "30."], ["g", "g"], ["12×", "", "360.00"]] },
          { note: "6.5 % a year is 0.54 % a month.", keys: [["6", "", "6."], [".", "", "6."], ["5", "", "6.5"], ["g", "g"], ["12÷", "", "0.54"]] },
          { note: "Borrow 250,000.", keys: [["2", "", "2."], ["5", "", "25."], ["0", "", "250."], ["0", "", "2,500."], ["0", "", "25,000."], ["0", "", "250,000."], ["PV", "", "250,000.00"]] },
          { note: "The monthly payment of the mortgage.", keys: [["PMT", "", "-1,580.17"]] }
        ]
      },
      "15c": {
        align: "left", start: "0.0000",
        phases: [
          { note: "Show nine decimals.", keys: [["f", "f"], ["FIX", ""], ["9", "", "0.000000000"]] },
          { note: "The square root of 2, to all ten digits.", keys: [["2", "", "2"], ["√x", "", "1.414213562"]] },
          { note: "Back to four decimals. The full number is kept inside.", keys: [["f", "f"], ["FIX", ""], ["4", "", "1.4142"]] }
        ]
      },
      "16c": {
        align: "right", start: "0 h",
        phases: [
          { note: "Hexadecimal, 16-bit words, 2's complement.", keys: [["HEX", "", "0 h"], ["F", "", "F h"], ["F", "", "FF h"], ["0", "", "FF0 h"], ["0", "", "FF00 h"], ["ENTER", "", "FF00 h"]] },
          { note: "Key in the low byte.", keys: [["3", "", "3 h"], ["3", "", "33 h"]] },
          { note: "Bitwise OR combines the two words.", keys: [["f", "f"], ["OR", "", "FF33 h"]] }
        ]
      }
    };
    const ORDER = ["12c", "15c", "16c"];

    const keysEl = $(".demo-keys", root);
    const noteEl = $(".demo-caption p", root);
    const stepEl = $(".demo-caption .step", root);
    const buttons = $$(".demo-badge button", root);

    let model = "12c";
    let timer = null;
    let running = false;
    let visible = true;

    const wait = (ms) => new Promise((res) => { timer = setTimeout(res, ms); });
    let token = 0;

    function selectModel(m) {
      model = m;
      root.dataset.model = m;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.model === m)));
    }

    function renderPhase(phase, i, total) {
      keysEl.innerHTML = "";
      phase.keys.forEach(([label, style]) => {
        const k = document.createElement("span");
        k.className = `key pending ${style || ""}`.trim();
        k.textContent = label;
        keysEl.appendChild(k);
      });
      noteEl.textContent = phase.note;
      stepEl.textContent = `${model.toUpperCase()} · step ${i + 1} of ${total}`;
      return $$(".key", keysEl);
    }

    function showFinal(m) {
      const d = DEMOS[m];
      const last = d.phases[d.phases.length - 1];
      const els = renderPhase(last, d.phases.length - 1, d.phases.length);
      els.forEach((e) => e.classList.remove("pending"));
      const finalDisplay = [...d.phases.flatMap((p) => p.keys)].reverse().find((k) => k[2]);
      show(finalDisplay ? finalDisplay[2] : d.start, d.align);
      setAnnun([]);
    }

    async function play(m) {
      const my = ++token;
      selectModel(m);
      const d = DEMOS[m];
      show(d.start, d.align);
      setAnnun([]);
      await wait(700);
      for (let i = 0; i < d.phases.length; i++) {
        const phase = d.phases[i];
        const els = renderPhase(phase, i, d.phases.length);
        await wait(650);
        for (let k = 0; k < phase.keys.length; k++) {
          if (my !== token) return;
          while (!visible) { await wait(400); if (my !== token) return; }
          const [label, style, disp] = phase.keys[k];
          const el = els[k];
          el.classList.remove("pending");
          el.classList.add("press");
          if (style === "f" || style === "g") setAnnun([style]);
          await wait(170);
          el.classList.remove("press");
          if (style !== "f" && style !== "g") setAnnun([]);
          if (disp) show(disp, d.align);
          await wait(/^[0-9A-F.]$/.test(label) ? 260 : 520);
          if (my !== token) return;
        }
        await wait(1500);
        if (my !== token) return;
      }
      await wait(2200);
      if (my !== token) return;
      play(ORDER[(ORDER.indexOf(m) + 1) % ORDER.length]);
    }

    buttons.forEach((b) => b.addEventListener("click", () => {
      clearTimeout(timer);
      if (reducedMotion) { token++; selectModel(b.dataset.model); showFinal(b.dataset.model); }
      else play(b.dataset.model);
    }));

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => { visible = entries[0].isIntersecting && !document.hidden; }).observe(root);
    }
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; });

    if (reducedMotion) {
      selectModel("12c");
      showFinal("12c");
    } else if (!running) {
      running = true;
      play("12c");
    }
  }

  /* ---------- Help page: platform switch ---------- */

  const platformButtons = $$("[data-set-platform]");
  if (platformButtons.length) {
    const KEY = "rpn1xc-platform";
    const detect = () => {
      const ua = navigator.userAgent;
      const isMac = /Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) < 2;
      return isMac ? "mac" : "ios";
    };
    const fromQuery = new URLSearchParams(location.search).get("platform");
    let stored = null;
    try { stored = localStorage.getItem(KEY); } catch (_) { /* private mode */ }
    const apply = (p, save) => {
      document.body.dataset.platform = p;
      platformButtons.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.setPlatform === p)));
      if (save) { try { localStorage.setItem(KEY, p); } catch (_) { /* ignore */ } }
      document.dispatchEvent(new CustomEvent("platformchange"));
    };
    apply(["ios", "mac"].includes(fromQuery) ? fromQuery : stored || detect(), false);
    platformButtons.forEach((b) => b.addEventListener("click", () => apply(b.dataset.setPlatform, true)));
  }

  /* ---------- Docs: search filter and table of contents ---------- */

  const docs = $(".docs-main");
  const toc = $(".toc");
  if (docs && toc) {
    const sections = $$(":scope > section[id]", docs);
    const tocLinks = new Map($$("a[href^='#']", toc).map((a) => [a.getAttribute("href").slice(1), a]));

    const search = $("#help-search");
    const empty = $(".no-results");
    if (search) {
      const run = () => {
        const q = search.value.trim().toLowerCase();
        let shown = 0;
        sections.forEach((s) => {
          const hit = !q || s.textContent.toLowerCase().includes(q);
          s.hidden = !hit;
          const a = tocLinks.get(s.id);
          if (a) a.hidden = !hit;
          if (hit) shown++;
        });
        if (empty) empty.classList.toggle("show", shown === 0);
      };
      search.addEventListener("input", run);
      search.addEventListener("keydown", (e) => { if (e.key === "Escape") { search.value = ""; run(); } });
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          tocLinks.forEach((a) => a.classList.remove("active"));
          const a = tocLinks.get(entry.target.id);
          if (a) a.classList.add("active");
        });
      }, { rootMargin: "-90px 0px -70% 0px" });
      sections.forEach((s) => io.observe(s));
    }
  }
})();
