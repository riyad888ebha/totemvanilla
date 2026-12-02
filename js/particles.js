/* ============================================================
   particles.js — canvas constellation background
   floating nodes + connecting lines + mouse repulsion
   theme-aware, resize-safe, respects reduced motion
   ============================================================ */

(function () {
  "use strict";

  const canvas = document.getElementById("particles");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let W = 0, H = 0, dpr = 1;
  let nodes = [];
  let mouse = { x: null, y: null };
  let raf = null;

  const CONFIG = {
    density: 12000,        // px² per node — scales with screen size
    maxLinkDist: 130,      // px — max distance to draw a line
    mouseRadius: 140,      // px — repulsion radius
    speed: 0.35,
  };

  function accentColor() {
    return getComputedStyle(document.body).getPropertyValue("--accent").trim() || "#6ee7b7";
  }

  function accentRgb() {
    const m = accentColor().match(/^#(..)(..)(..)$/);
    if (!m) return "110, 231, 183";
    return [
      parseInt(m[1], 16),
      parseInt(m[2], 16),
      parseInt(m[3], 16),
    ].join(", ");
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.offsetWidth;
    H = canvas.offsetHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    spawn();
  }

  function spawn() {
    const count = Math.min(160, Math.floor((W * H) / CONFIG.density));
    nodes = Array.from({ length: count }, function () {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * CONFIG.speed,
        vy: (Math.random() - 0.5) * CONFIG.speed,
        r: Math.random() * 1.8 + 0.6,
      };
    });
  }

  function step() {
    const rgb = accentRgb();
    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];

      // gentle mouse repulsion
      if (mouse.x !== null) {
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < CONFIG.mouseRadius * CONFIG.mouseRadius && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const force = (CONFIG.mouseRadius - d) / CONFIG.mouseRadius;
          n.vx += (dx / d) * force * 0.4;
          n.vy += (dy / d) * force * 0.4;
        }
      }

      n.x += n.vx;
      n.y += n.vy;

      // soft velocity damping so repulsion settles
      n.vx *= 0.985;
      n.vy *= 0.985;
      // keep a minimum drift
      if (Math.abs(n.vx) < 0.05) n.vx += (Math.random() - 0.5) * 0.1;
      if (Math.abs(n.vy) < 0.05) n.vy += (Math.random() - 0.5) * 0.1;

      // wrap around edges
      if (n.x < -20) n.x = W + 20;
      if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20;
      if (n.y > H + 20) n.y = -20;

      // links
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.maxLinkDist) {
          const alpha = (1 - dist / CONFIG.maxLinkDist) * 0.35;
          ctx.strokeStyle = "rgba(" + rgb + "," + alpha.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }

      // node
      ctx.fillStyle = "rgba(" + rgb + ", 0.8)";
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    raf = requestAnimationFrame(step);
  }

  function start() {
    if (raf) cancelAnimationFrame(raf);
    if (reducedMotion) {
      // render a single static frame
      stepOneFrame();
      return;
    }
    raf = requestAnimationFrame(step);
  }

  function stepOneFrame() {
    const rgb = accentRgb();
    ctx.clearRect(0, 0, W, H);
    nodes.forEach(function (n) {
      ctx.fillStyle = "rgba(" + rgb + ", 0.8)";
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // events
  window.addEventListener("resize", function () {
    clearTimeout(window.__ptResize);
    window.__ptResize = setTimeout(resize, 150);
  });

  canvas.addEventListener("mousemove", function (e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.addEventListener("mouseleave", function () {
    mouse.x = null;
    mouse.y = null;
  });

  // re-render on theme change
  const observer = new MutationObserver(function () {
    if (reducedMotion) stepOneFrame();
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  resize();
  start();
})();
