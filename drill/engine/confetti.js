/* Confetti burst for a right answer. Canvas overlay, no library. Honors reduced motion. */
(function (root) {
  "use strict";
  function burst(colors, originEl, opts) {
    opts = opts || {};
    var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      if (originEl) { originEl.classList.add("pop"); setTimeout(function () { originEl.classList.remove("pop"); }, 900); }
      return;
    }
    var cv = document.createElement("canvas"), dpr = Math.min(root.devicePixelRatio || 1, 2);
    var W = root.innerWidth, H = root.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50";
    cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
    var r = originEl ? originEl.getBoundingClientRect() : { left: W / 2, top: H / 3, width: 0, height: 0 };
    var ox = r.left + Math.min(r.width, 160) / 2, oy = r.top + r.height / 2;
    var n = opts.count || 150, parts = [];
    colors = colors && colors.length ? colors : ["#e4572e", "#2e86de", "#f2a541", "#27ae60", "#8e44ad", "#d63384"];
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3, sp = 7 + Math.random() * 9;
      parts.push({ x: ox, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, w: 6 + Math.random() * 6, h: 4 + Math.random() * 5,
        rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.4, c: colors[i % colors.length], round: Math.random() < 0.3 });
    }
    var t0 = performance.now(), life = 1900;
    function frame(t) {
      var k = (t - t0) / life;
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - k * k); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.h / 1.6, 0, 6.283); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (k < 1) root.requestAnimationFrame(frame); else cv.remove();
    }
    root.requestAnimationFrame(frame);
  }
  root.DrillConfetti = { burst: burst };
})(this);
