/* ============================================================
   main.js — theme toggle, typing effect, scroll reveals,
   animated counters, fake terminal with real commands
   ============================================================ */

(function () {
  "use strict";

  /* ---------- theme toggle ---------- */

  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (toggle) toggle.textContent = theme === "dark" ? "☀️" : "🌙";
    try {
      localStorage.setItem("tv-theme", theme);
    } catch (e) { /* private mode */ }
  }

  const saved = (function () {
    try { return localStorage.getItem("tv-theme"); } catch (e) { return null; }
  })();

  if (saved === "light" || saved === "dark") {
    applyTheme(saved);
  } else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
    applyTheme("light");
  } else {
    applyTheme("dark");
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  }

  /* ---------- sticky nav ---------- */

  const nav = document.getElementById("nav");
  window.addEventListener("scroll", function () {
    if (!nav) return;
    if (window.scrollY > 24) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }, { passive: true });

  /* ---------- typing effect ---------- */

  const phrases = [
    "a vanilla server doing non-vanilla things.",
    "100% hand-rolled HTML, CSS and JS. zero frameworks.",
    "no build step. no node_modules. no regrets.",
    "particles, terminals and one very good gradient.",
  ];

  const typingEl = document.getElementById("typing");
  if (typingEl) {
    let pi = 0, ci = 0, deleting = false;

    function tick() {
      const current = phrases[pi];
      if (!deleting) {
        ci++;
        if (ci === current.length) {
          deleting = true;
          setTimeout(tick, 2200);
          return;
        }
      } else {
        ci--;
        if (ci === 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;
        }
      }
      typingEl.textContent = current.slice(0, ci);
      setTimeout(tick, deleting ? 22 : 45);
    }
    tick();
  }

  /* ---------- scroll reveal ---------- */

  const revealables = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealables.length) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- animated counters ---------- */

  const counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute("data-count"), 10);
        const dur = 1400;
        const start = performance.now();
        function frame(now) {
          const t = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * eased).toLocaleString();
          if (t < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
        cio.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- fake terminal ---------- */

  const term = document.getElementById("terminal-body");
  const termInput = document.getElementById("terminal-input");

  const COMMANDS = {
    help: function () {
      return [
        "available commands:",
        "  help       show this message",
        "  about      who is totemvanilla",
        "  skills     what runs on this box",
        "  uptime     server uptime (mock)",
        "  whoami     identify yourself",
        "  neofetch   system summary",
        "  clear      clear the terminal",
      ].join("\n");
    },
    about: function () {
      return "totemvanilla — a personal server and static playground.\nplain files, plain hosting, plain fun.";
    },
    skills: function () {
      return [
        "stack:",
        "  • static hosting      (nginx-ready)",
        "  • vanilla JS          (es5/6, no deps)",
        "  • canvas2d            (particles)",
        "  • git + gh-pages      (deploy)",
      ].join("\n");
    },
    uptime: function () {
      const up = Math.floor(Math.random() * 360) + 120;
      return "up " + up + " days, load average: 0.0" + (Math.floor(Math.random() * 9) + 1);
    },
    whoami: function () {
      return "guest — welcome to totemvanilla.";
    },
    neofetch: function () {
      const art = [
        "        ,----,         guest@totemvanilla",
        "      ,'   ,',|        ------------------",
        "    ,'    ,',' |       os:      Linux (vanilla)",
        "   /      ,'   |       host:    totemvanilla",
        "  ;      ,'    |       shell:   /bin/fake-bash",
        "  |     ,'     |       deps:    0",
        "  ;    ,'      |       build:   none needed",
        "   \\  ,'       |       site:    100% vanilla",
        "    \\/,        |",
        "     ||        |",
      ].join("\n");
      return art;
    },
    clear: function () {
      term.innerHTML = "";
      return null;
    },
  };

  function print(text, cls) {
    const div = document.createElement("div");
    div.className = "line " + (cls || "out");
    div.textContent = text;
    term.appendChild(div);
    term.scrollTop = term.scrollHeight;
  }

  function printMulti(text) {
    text.split("\n").forEach(function (line) { print(line, "out"); });
  }

  if (term && termInput) {
    print("totemvanilla shell v1.0 — type 'help' to begin", "out");

    termInput.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const raw = termInput.value.trim();
      termInput.value = "";

      print("$ " + raw, "in");

      if (!raw) return;

      const cmd = raw.toLowerCase().split(/\s+/)[0];
      const fn = COMMANDS[cmd];

      if (fn) {
        const out = fn();
        if (out) printMulti(out);
      } else {
        print("command not found: " + cmd + " — try 'help'", "err");
      }
    });

    // click anywhere on terminal focuses input
    document.getElementById("terminal").addEventListener("click", function () {
      termInput.focus();
    });
  }

  /* ---------- smooth-scroll active link highlight ---------- */

  const sections = document.querySelectorAll("section[id]");
  const navAnchors = document.querySelectorAll(".nav-links a");

  if (sections.length && navAnchors.length && "IntersectionObserver" in window) {
    const sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(function (a) {
          a.classList.toggle(
            "active",
            a.getAttribute("href") === "#" + entry.target.id
          );
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { sio.observe(s); });
  }
})();
