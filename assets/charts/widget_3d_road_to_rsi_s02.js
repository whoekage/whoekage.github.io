/* Road to RSI #2 — Restrained Orthographic 3D McNemar Evidence Cliff (0 dependencies, Tufte Paper/Ink theme-aware) */
(function () {
  "use strict";

  // Exact log-space one-sided McNemar p(W, L) = P(Binom(W + L, 0.5) >= W)
  var LOG_FACT = [0];
  for (var fi = 1; fi <= 80; fi++) LOG_FACT[fi] = LOG_FACT[fi - 1] + Math.log(fi);

  function exactMcNemarP(w, l) {
    var n = w + l;
    if (w <= 0 || n <= 0) return 1.0;
    var ln2n = n * Math.LN2;
    var sum = 0.0;
    for (var k = w; k <= n; k++) {
      sum += Math.exp(LOG_FACT[n] - LOG_FACT[k] - LOG_FACT[n - k] - ln2n);
    }
    return Math.min(1.0, sum);
  }

  // Self-verify mathematical anchors from Claude Fable's spec
  if (
    Math.abs(exactMcNemarP(15, 6) - 0.039177) > 2e-6 ||
    Math.abs(exactMcNemarP(10, 0) - 0.000977) > 2e-6 ||
    Math.abs(exactMcNemarP(24, 6) - 0.000715) > 2e-6
  ) {
    console.error("[rsi-3d] Binomial anchor check failed");
    return;
  }

  function evZ(w, l) {
    return Math.min(3.5, Math.max(0.0, -Math.log10(Math.max(1e-9, exactMcNemarP(w, l)))));
  }

  function minWinsForAlpha(l, alpha) {
    for (var w = 1; w <= 40; w++) {
      if (exactMcNemarP(w, l) <= alpha) return w;
    }
    return 40;
  }

  // Verified Ruler-1 submissions from season2_3_public_bundle.json (E-0008 & E-0010 share (7,6) -> merged ×2 marker)
  var POINTS = [
    { id: "E-0003", s: 1, w: 9, l: 9, k: 106, d: "+0.00", ph: 0.25, br: 0.0625, recipe: "Matched Cold-SFT (32 tasks)" },
    { id: "E-0004", s: 1, w: 6, l: 11, k: 101, d: "-3.45", ph: 0.45, br: 0.2025, recipe: "Raw /completion GRPO (K=4)" },
    { id: "E-0005", s: 1, w: 8, l: 12, k: 102, d: "-2.76", ph: 0.65, br: 0.4225, recipe: "Turn-2 Self-Repair SFT" },
    { id: "E-0006", s: 1, w: 8, l: 9, k: 105, d: "-0.69", ph: 0.65, br: 0.4225, recipe: "Epoch-1 SFT Sweep" },
    { id: "E-0007", s: 1, w: 5, l: 5, k: 106, d: "+0.00", ph: 0.30, br: 0.0900, recipe: "On-Policy DAPO (K=8)" },
    { id: "E-0008 / E-0010 (×2)", s: 1, w: 7, l: 6, k: 107, d: "+0.69", phTxt: "0.35 / 0.25", brTxt: "0.1225 / 0.0625", mult: 2, recipe: "Short-Fix DAPO (28 vs 11 tasks)" },
    { id: "E-0009", s: 1, w: 9, l: 7, k: 108, d: "+1.38", ph: 0.30, br: 0.0900, recipe: "Short-Fix DAPO (K=16, T=1.2)" },
    { id: "E-0011", s: 2, w: 7, l: 8, k: 105, d: "-0.69", ph: 0.35, br: 0.1225, recipe: "SFT Warm-Start -> DAPO (Split A v1)" },
    { id: "E-0013", s: 3, w: 9, l: 6, k: 109, d: "+2.07", ph: 0.45, br: 0.2025, recipe: "41 Mixed Groups -> MoE+Attn DAPO (1 ep)" },
    { id: "E-0014", s: 3, w: 15, l: 6, k: 115, d: "+6.21", ph: 0.60, br: 0.3600, peak: true, recipe: "41 Mixed Groups -> MoE+Attn DAPO (2 ep peak)" },
    { id: "E-0015", s: 3, w: 10, l: 6, k: 110, d: "+2.76", ph: 0.15, br: 0.0225, recipe: "41 Mixed Groups -> MoE+Attn DAPO (3 ep)" }
  ];
  POINTS.forEach(function (pt) {
    pt.p = exactMcNemarP(pt.w, pt.l);
    pt.z = evZ(pt.w, pt.l);
  });

  var GATES = [
    { key: "s23", label: "S2–3 α = 0.00104", alpha: 0.00104166, z: -Math.log10(0.00104166) },
    { key: "s1", label: "S1 α = 0.00417", alpha: 0.00416667, z: -Math.log10(0.00416667) },
    { key: "naive", label: "Naive p < 0.05", alpha: 0.05, z: -Math.log10(0.05) }
  ];

  var VIEWS = {
    orbit: { yaw: 0.62, pitch: 0.58, label: "3D Orbit" },
    profile: { yaw: 1.5708, pitch: 0.10, label: "Profile" },
    map: { yaw: 0.0, pitch: 1.5708, label: "Map (2D)" }
  };

  function mountWidget(host) {
    host.innerHTML = "";
    host.style.cssText = "border:1px solid var(--rule);background:var(--bg-subtle);padding:14px 16px;border-radius:2px;font-family:var(--font-mono);";

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px 16px;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--rule);font-size:0.72rem;";

    var leftControls = document.createElement("div");
    leftControls.style.cssText = "display:flex;flex-wrap:wrap;gap:12px;align-items:center;";

    var statusLine = document.createElement("div");
    statusLine.style.cssText = "color:var(--muted);font-size:0.72rem;";

    bar.appendChild(leftControls);
    bar.appendChild(statusLine);
    host.appendChild(bar);

    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;";
    var canvas = document.createElement("canvas");
    canvas.style.cssText = "width:100%;height:430px;display:block;cursor:grab;touch-action:none;";
    var tip = document.createElement("div");
    tip.style.cssText = "position:absolute;pointer-events:none;display:none;max-width:290px;padding:8px 10px;background:var(--bg);border:1px solid var(--rule-strong);color:var(--ink);font-size:0.71rem;line-height:1.48;z-index:5;";
    wrap.appendChild(canvas);
    wrap.appendChild(tip);
    host.appendChild(wrap);

    var state = {
      view: "orbit",
      yaw: VIEWS.orbit.yaw,
      pitch: VIEWS.orbit.pitch,
      targetYaw: VIEWS.orbit.yaw,
      targetPitch: VIEWS.orbit.pitch,
      gateIdx: 0,
      showS1: true,
      hoverPt: null,
      dragging: false,
      lastX: 0,
      lastY: 0,
      projPts: []
    };

    function mkBtnGroup(title, items, getActive, onClick) {
      var g = document.createElement("div");
      g.style.cssText = "display:inline-flex;align-items:center;gap:4px;";
      var lbl = document.createElement("span");
      lbl.textContent = title + ":";
      lbl.style.cssText = "color:var(--muted);margin-right:2px;text-transform:uppercase;letter-spacing:0.06em;";
      g.appendChild(lbl);
      var btns = [];
      items.forEach(function (it, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = it.label;
        b.style.cssText = "font-family:var(--font-mono);font-size:0.70rem;padding:3px 7px;border:1px solid var(--rule);background:var(--bg);color:var(--ink-soft);cursor:pointer;";
        b.onclick = function () {
          onClick(idx, it);
          refreshButtons();
          requestDraw();
        };
        btns.push({ el: b, idx: idx, it: it });
        g.appendChild(b);
      });
      g._refresh = function () {
        btns.forEach(function (o) {
          var act = getActive(o.idx, o.it);
          o.el.style.borderColor = act ? "var(--accent)" : "var(--rule)";
          o.el.style.color = act ? "var(--accent)" : "var(--ink-soft)";
          o.el.style.fontWeight = act ? "600" : "400";
        });
      };
      return g;
    }

    var viewGrp = mkBtnGroup(
      "View",
      [{ key: "orbit", label: "3D Orbit" }, { key: "profile", label: "Profile" }, { key: "map", label: "Map (2D)" }],
      function (_i, it) { return state.view === it.key; },
      function (_i, it) {
        state.view = it.key;
        state.targetYaw = VIEWS[it.key].yaw;
        state.targetPitch = VIEWS[it.key].pitch;
        animateToTarget();
      }
    );

    var gateGrp = mkBtnGroup(
      "Gate",
      GATES,
      function (i) { return state.gateIdx === i; },
      function (i) { state.gateIdx = i; }
    );

    var s1Btn = document.createElement("button");
    s1Btn.type = "button";
    s1Btn.style.cssText = "font-family:var(--font-mono);font-size:0.70rem;padding:3px 7px;border:1px solid var(--rule);background:var(--bg);color:var(--ink-soft);cursor:pointer;";
    s1Btn.onclick = function () {
      state.showS1 = !state.showS1;
      refreshButtons();
      requestDraw();
    };

    leftControls.appendChild(viewGrp);
    leftControls.appendChild(gateGrp);
    leftControls.appendChild(s1Btn);

    function refreshButtons() {
      viewGrp._refresh();
      gateGrp._refresh();
      s1Btn.textContent = (state.showS1 ? "✓ " : "○ ") + "S1 Baseline (E-0003..10)";
      s1Btn.style.borderColor = state.showS1 ? "var(--teal)" : "var(--rule)";
      var g = GATES[state.gateIdx];
      var passCount = 0;
      POINTS.forEach(function (pt) {
        if (pt.p <= g.alpha) passCount += (pt.mult || 1);
      });
      var needW6 = minWinsForAlpha(6, g.alpha);
      statusLine.textContent = "Would promote: " + passCount + " / 12 · Min wins at L=6: " + needW6 + "W : 6L";
    }

    function cssVar(name, fallback) {
      var v = getComputedStyle(document.documentElement).getPropertyValue(name);
      return (v && v.trim()) || fallback;
    }

    var X_MAX = 12.0, Y_MAX = 26.0, Z_MAX = 3.5;

    function project(lVal, wVal, zVal, wPx, hPx) {
      // Normalize box: X (Losses 0..12 left->right), Y (Wins 0..26 bottom->top in Map 2D!), Z (0..3.5 up)
      var nx = (lVal / X_MAX) * 2.0 - 1.0;
      var ny = 1.0 - (wVal / Y_MAX) * 2.0;
      var nz = ((zVal / Z_MAX) * 2.0 - 1.0) * 0.72;

      var cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
      var cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);

      var x1 = nx * cy - ny * sy;
      var y1 = nx * sy + ny * cy;
      var y2 = y1 * sp - nz * cp;
      var depth = y1 * cp + nz * sp;

      var scale = Math.min(wPx * 0.33, hPx * 0.37);
      return {
        x: wPx * 0.50 + x1 * scale,
        y: hPx * 0.54 + y2 * scale,
        d: depth
      };
    }

    function draw() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var rect = canvas.getBoundingClientRect();
      var wPx = Math.max(320, Math.floor(rect.width));
      var hPx = Math.max(300, Math.floor(rect.height));
      if (canvas.width !== wPx * dpr || canvas.height !== hPx * dpr) {
        canvas.width = wPx * dpr;
        canvas.height = hPx * dpr;
      }
      var ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, wPx, hPx);

      var cInk = cssVar("--ink", "#181715");
      var cMuted = cssVar("--muted", "#5c5952");
      var cRule = cssVar("--rule", "#dfd9ce");
      var cAccent = cssVar("--accent", "#b83b24");
      var cTeal = cssVar("--teal", "#1b5e57");
      var cBg = cssVar("--bg-subtle", "#f3efe6");

      var gate = GATES[state.gateIdx];

      // 1. Floor axes & subtle Z-reference ticks (only 3 meaningful Z levels)
      ctx.lineWidth = 1;
      ctx.strokeStyle = cRule;
      var boxEdges = [
        [[0, 0, 0], [X_MAX, 0, 0]],
        [[0, 0, 0], [0, Y_MAX, 0]],
        [[X_MAX, 0, 0], [X_MAX, Y_MAX, 0]],
        [[0, Y_MAX, 0], [X_MAX, Y_MAX, 0]],
        [[0, Y_MAX, 0], [0, Y_MAX, Z_MAX]]
      ];
      boxEdges.forEach(function (e) {
        var a = project(e[0][0], e[0][1], e[0][2], wPx, hPx);
        var b = project(e[1][0], e[1][1], e[1][2], wPx, hPx);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });

      // 2. Wireframe McNemar surface (no solid fill; clean lattice every 2 wins, 1 loss)
      ctx.lineWidth = 0.85;
      for (var l = 0; l <= 12; l += 1) {
        ctx.beginPath();
        for (var w = 0; w <= 26; w += 1) {
          var p0 = project(l, w, evZ(w, l), wPx, hPx);
          if (w === 0) ctx.moveTo(p0.x, p0.y);
          else ctx.lineTo(p0.x, p0.y);
        }
        ctx.strokeStyle = l === 6 ? cTeal : cRule;
        ctx.globalAlpha = l === 6 ? 0.55 : 0.72;
        ctx.stroke();
      }
      for (var w2 = 0; w2 <= 26; w2 += 2) {
        ctx.beginPath();
        for (var l2 = 0; l2 <= 12; l2 += 1) {
          var p1 = project(l2, w2, evZ(w2, l2), wPx, hPx);
          if (l2 === 0) ctx.moveTo(p1.x, p1.y);
          else ctx.lineTo(p1.x, p1.y);
        }
        ctx.strokeStyle = cRule;
        ctx.globalAlpha = 0.72;
        ctx.stroke();
      }
      ctx.globalAlpha = 1.0;

      // 3. Dashed parity line Wins = Losses on floor (z = 0)
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = cMuted;
      ctx.lineWidth = 1;
      var par0 = project(0, 0, 0, wPx, hPx);
      var par1 = project(12, 12, 0, wPx, hPx);
      ctx.beginPath();
      ctx.moveTo(par0.x, par0.y);
      ctx.lineTo(par1.x, par1.y);
      ctx.stroke();
      ctx.restore();

      // 4. Single movable threshold plane + integer promotion staircase trace on surface
      var pl0 = project(0, 0, gate.z, wPx, hPx);
      var pl1 = project(X_MAX, 0, gate.z, wPx, hPx);
      var pl2 = project(X_MAX, Y_MAX, gate.z, wPx, hPx);
      var pl3 = project(0, Y_MAX, gate.z, wPx, hPx);
      ctx.save();
      ctx.fillStyle = cAccent;
      ctx.globalAlpha = 0.065;
      ctx.beginPath();
      ctx.moveTo(pl0.x, pl0.y);
      ctx.lineTo(pl1.x, pl1.y);
      ctx.lineTo(pl2.x, pl2.y);
      ctx.lineTo(pl3.x, pl3.y);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = cAccent;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.restore();

      // Half-integer decision staircase W*(L) - 0.5 separating passing >= W*(L) from non-passing <= W*(L) - 1
      ctx.save();
      ctx.strokeStyle = cAccent;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      var startedStair = false;
      for (var ls = 0; ls <= 10; ls++) {
        var ws = minWinsForAlpha(ls, gate.alpha);
        if (ws > 26) break;
        var xLeft = Math.max(0, ls - 0.5);
        var xRight = Math.min(X_MAX, ls + 0.5);
        var yCut = ws - 0.5;
        var pL = project(xLeft, yCut, gate.z, wPx, hPx);
        var pR = project(xRight, yCut, gate.z, wPx, hPx);
        if (!startedStair) {
          ctx.moveTo(pL.x, pL.y);
          startedStair = true;
        } else {
          ctx.lineTo(pL.x, pL.y);
        }
        ctx.lineTo(pR.x, pR.y);
      }
      ctx.stroke();
      ctx.restore();

      // 5. Gap vector from E-0014 (15W : 6L) to active threshold at L = 6
      var e14 = POINTS[9];
      var needAt6 = minWinsForAlpha(6, gate.alpha);
      var pE14 = project(e14.l, e14.w, e14.z, wPx, hPx);
      if (needAt6 > e14.w && needAt6 <= 26) {
        var pTarget = project(6, needAt6, gate.z, wPx, hPx);
        ctx.save();
        ctx.strokeStyle = cAccent;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(pE14.x, pE14.y);
        ctx.lineTo(pTarget.x, pTarget.y);
        ctx.stroke();
        ctx.restore();

        var midX = (pE14.x + pTarget.x) * 0.5 + 8;
        var midY = (pE14.y + pTarget.y) * 0.5;
        ctx.font = "500 11px 'IBM Plex Mono', monospace";
        ctx.fillStyle = cAccent;
        var shortW = needAt6 - e14.w;
        var gapTxt = state.view === "profile"
          ? Math.round(e14.p / gate.alpha) + "× in p"
          : shortW + " wins short (needs " + needAt6 + ":6)";
        ctx.fillText(gapTxt, midX, midY);
      }

      // 6. Plot submissions (max 11 markers; Season 1 muted teal, Seasons 2-3 bold ink/vermilion)
      state.projPts = [];
      POINTS.forEach(function (pt) {
        if (pt.s === 1 && !state.showS1) return;
        var pr = project(pt.l, pt.w, pt.z, wPx, hPx);
        var pf = project(pt.l, pt.w, 0, wPx, hPx);
        // Subtle vertical stem from z=0 floor in 3D/profile views
        if (state.view !== "map") {
          ctx.strokeStyle = pt.peak ? cAccent : cMuted;
          ctx.globalAlpha = pt.peak ? 0.65 : 0.28;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pf.x, pf.y);
          ctx.lineTo(pr.x, pr.y);
          ctx.stroke();
          ctx.globalAlpha = 1.0;
        }
        var rad = pt.peak ? 5.8 : (pt.s >= 2 ? 4.4 : 3.5);
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, rad, 0, Math.PI * 2);
        ctx.fillStyle = pt.peak ? cAccent : (pt.s >= 2 ? cTeal : cBg);
        ctx.fill();
        ctx.lineWidth = pt.peak ? 2.0 : 1.5;
        ctx.strokeStyle = pt.peak ? cAccent : (pt.s >= 2 ? cTeal : cMuted);
        ctx.stroke();

        if (pt.mult) {
          ctx.font = "500 9.5px 'IBM Plex Mono', monospace";
          ctx.fillStyle = cMuted;
          ctx.fillText("×2", pr.x + 6, pr.y + 3);
        }
        state.projPts.push({ pt: pt, x: pr.x, y: pr.y, r: rad + 5 });
      });

      // 7. Strict 6-label budget on canvas: E-0014 callout + 3 axis labels + 3 Z ticks (when not top-down Map)
      ctx.font = "600 11.5px 'IBM Plex Mono', monospace";
      ctx.fillStyle = cInk;
      ctx.fillText("E-0014 (15W:6L, +6.21 pp, p=0.039)", pE14.x + 9, pE14.y + 4);

      ctx.font = "400 10.5px 'IBM Plex Mono', monospace";
      ctx.fillStyle = cMuted;
      var axX = project(9.5, 0, 0, wPx, hPx);
      var axY = project(0, 21, 0, wPx, hPx);
      ctx.fillText("Losses L (0..12)", axX.x - 28, axX.y + 16);
      ctx.fillText("Wins W (0..26)", axY.x - 78, axY.y - 6);
      ctx.fillText("W = L", par1.x + 5, par1.y + 3);

      if (state.view !== "map") {
        [
          { z: 1.301, t: "1.30 (p=.05)" },
          { z: 2.380, t: "2.38 (S1 α)" },
          { z: 2.982, t: "2.98 (S2–3 α)" }
        ].forEach(function (zt) {
          var pz = project(0, Y_MAX, zt.z, wPx, hPx);
          ctx.fillStyle = Math.abs(zt.z - gate.z) < 0.08 ? cAccent : cMuted;
          ctx.fillText(zt.t, pz.x - 86, pz.y + 3);
        });
      }
    }

    var rafId = 0;
    function requestDraw() {
      if (rafId) return;
      rafId = requestAnimationFrame(function () {
        rafId = 0;
        draw();
      });
    }

    function animateToTarget() {
      function step() {
        var dy = state.targetYaw - state.yaw;
        var dp = state.targetPitch - state.pitch;
        if (Math.abs(dy) < 0.004 && Math.abs(dp) < 0.004) {
          state.yaw = state.targetYaw;
          state.pitch = state.targetPitch;
          draw();
          return;
        }
        state.yaw += dy * 0.22;
        state.pitch += dp * 0.22;
        draw();
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    canvas.addEventListener("pointerdown", function (ev) {
      state.dragging = true;
      state.lastX = ev.clientX;
      state.lastY = ev.clientY;
      canvas.style.cursor = "grabbing";
      canvas.setPointerCapture(ev.pointerId);
    });
    canvas.addEventListener("pointermove", function (ev) {
      var rect = canvas.getBoundingClientRect();
      var mx = ev.clientX - rect.left;
      var my = ev.clientY - rect.top;
      if (state.dragging) {
        var dx = ev.clientX - state.lastX;
        var dy = ev.clientY - state.lastY;
        state.lastX = ev.clientX;
        state.lastY = ev.clientY;
        state.view = "orbit";
        state.yaw -= dx * 0.009;
        state.pitch = Math.max(0.06, Math.min(1.55, state.pitch + dy * 0.009));
        state.targetYaw = state.yaw;
        state.targetPitch = state.pitch;
        viewGrp._refresh();
        requestDraw();
        return;
      }
      var best = null, bestD2 = 225;
      state.projPts.forEach(function (o) {
        var d2 = (mx - o.x) * (mx - o.x) + (my - o.y) * (my - o.y);
        if (d2 < bestD2) { bestD2 = d2; best = o; }
      });
      if (best) {
        var pt = best.pt;
        tip.style.display = "block";
        tip.style.left = Math.min(rect.width - 295, Math.max(8, best.x + 12)) + "px";
        tip.style.top = Math.max(8, best.y - 68) + "px";
        var phStr = pt.phTxt || pt.ph.toFixed(2);
        var brStr = pt.brTxt || pt.br.toFixed(4);
        tip.innerHTML =
          "<strong>" + pt.id + "</strong> · " + pt.k + "/145 (<strong>" + pt.d + " pp</strong>)<br>" +
          "Discordant: <strong>" + pt.w + "W : " + pt.l + "L</strong> · p = " + pt.p.toFixed(4) + "<br>" +
          "Pre-reg p̂ = " + phStr + " · Brier = " + brStr + "<br>" +
          "<span style='color:var(--muted)'>" + pt.recipe + "</span>";
      } else {
        tip.style.display = "none";
      }
    });
    function endDrag() {
      state.dragging = false;
      canvas.style.cursor = "grab";
    }
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("pointerleave", function () { tip.style.display = "none"; });

    window.addEventListener("resize", requestDraw);
    new MutationObserver(requestDraw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    refreshButtons();
    draw();
  }

  function initAll() {
    var nodes = document.querySelectorAll(".rsi-3d-s02-mount");
    for (var i = 0; i < nodes.length; i++) mountWidget(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAll);
  else initAll();
})();
