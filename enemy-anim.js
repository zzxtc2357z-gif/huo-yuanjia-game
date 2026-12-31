/* enemy-anim.js — 敵人出招「三格動畫」＋玩家受擊反應（可重用元件）
 *
 * 取代先前的「前景來拳疊圖」做法：不再另外畫手，而是讓出招的敵人自己演三段：
 *   1. 前搖（windup）  2. 出招（strike，沿用原本的招式圖）  3. 打向玩家（lunge，朝鏡頭伸出）
 * 只負責「選圖、縮放、描邊、光環、印章、受擊暗角」，完全不改任何判定時間。
 * 所有進度都由關卡傳入的 atk.t / atk.telegraph 推算。
 *
 * 用法（關卡端）：
 *   const anim = HYJ.enemyAttackAnim.create({ base: "assets/stage02/", moves: { clawL: {...} }, sweetLead: 0.36 });
 *   anim.sync(state.atk, dt)                 // 每幀一次（update 內）
 *   anim.noteOutcome(atk, "parry"|"block"|"dodge"|"hit")   // 在判定處呼叫
 *   const f = anim.frame(state.atk, state.enemyPose)       // 畫敵人前：取得這一格要用的圖與縮放
 *   anim.drawGlow(ctx, img, w, h, f)         // 在敵人圖之下畫朱砂描邊／重招紅黑煞氣
 *   anim.drawMarks(ctx, state.atk, anchor)   // 畫敵人後：小光環＋小印章
 *
 *   const hit = HYJ.hitReaction.create();
 *   hit.trigger("left"|"right"|"low"|"heavy"|"center")
 *   hit.update(dt); hit.tilt()  // 低掃時鏡頭傾斜角
 *   hit.draw(ctx, W, H, canvas) // 畫在場景之後
 *
 * 每一招設定 moves[type]：
 *   frames: { windup: "檔名.webp", strike: "檔名.webp", lunge: "檔名.webp" }
 *   side:  "left" | "right" | "center"     （以畫面而言：敵人的哪一側來招）
 *   level: "high" | "mid" | "low"
 *   seal:  小印章文字，如「左」「右」「下盤」「上段」「重」
 *   heavy: true = 不可硬擋的重招（紅黑煞氣）
 *   splits: [前搖結束, 出招結束]（預設 [0.40, 0.70]；實際會往前調，讓第 3 格在完美窗開啟前就開始）
 *   ring:  [x, y] 光環中心相對敵人框的位置（0~1，預設依 side/level）
 *   lungeScale: 第 3 格結束時額外放大倍率（預設 0.26）
 *   strikeAnchor: 對齊方式 "feet"（預設，以腳底對齊）
 */
(function (global) {
  "use strict";
  const HYJ = global.HYJ || (global.HYJ = {});

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeIn(p) { p = clamp(p, 0, 1); return p * p * (0.55 + 0.45 * p); }

  function loadImages(base, moves) {
    const imgs = {};
    Object.keys(moves).forEach(function (k) {
      const fr = moves[k].frames || {};
      Object.keys(fr).forEach(function (f) {
        const url = base + fr[f];
        if (!imgs[url]) { const im = new Image(); im.src = url; imgs[url] = im; }
      });
    });
    return imgs;
  }

  function createAnim(opts) {
    opts = opts || {};
    const base = opts.base || "";
    const moves = opts.moves || {};
    const sweetLead = opts.sweetLead == null ? 0.36 : opts.sweetLead;
    const imgs = loadImages(base, moves);
    let cur = null; // { atk, outcome, rt, wasResolved }

    function cfgFor(atk) { return atk ? moves[atk.type] : null; }

    // 分格點：第 3 格要在完美窗開啟時或稍早開始
    function splits(atk, cfg) {
      const s = (cfg && cfg.splits) || [0.40, 0.70];
      const tele = atk.telegraph || 1;
      const sweetStart = clamp((tele - sweetLead) / tele, 0, 1);
      const f3 = Math.min(s[1], Math.max(0.2, sweetStart - 0.02));
      const f2 = Math.min(s[0], f3 * (s[0] / s[1]));
      return [f2, f3, sweetStart];
    }

    function sync(atk, dt) {
      if (!atk) { cur = null; return; }
      if (!cur || cur.atk !== atk) cur = { atk: atk, outcome: null, rt: 0, wasResolved: !!atk.resolved };
      if (atk.resolved) cur.rt += dt || 0;
    }

    function noteOutcome(atk, outcome) {
      if (!atk) return;
      if (!cur || cur.atk !== atk) cur = { atk: atk, outcome: null, rt: 0, wasResolved: false };
      cur.outcome = outcome;
    }

    function img(cfg, key) {
      const url = base + cfg.frames[key];
      const im = imgs[url];
      return im && im.complete && im.naturalWidth ? im : null;
    }

    // 回傳 null 表示不介入（沿用關卡原本的圖）
    function frame(atk, enemyPose) {
      const cfg = cfgFor(atk);
      if (!atk || !cfg || !cur || cur.atk !== atk) return null;
      const tele = atk.telegraph || 1;
      const sp = splits(atk, cfg);
      const p = clamp(atk.t / tele, 0, 1.5);
      const out = {
        img: null, frame: 0, phase: "", scale: 1, dx: 0, dy: 0, rot: 0, alpha: 1,
        glow: 0, heavy: !!cfg.heavy, p: p, splits: sp, outcome: cur.outcome, attacking: true
      };
      if (!atk.resolved) {
        if (p < sp[0]) { out.frame = 1; out.phase = "windup"; out.img = img(cfg, "windup"); out.glow = 0.45 + 0.35 * (p / Math.max(sp[0], 0.01)); out.scale = 1 - 0.035 * (p / Math.max(sp[0], 0.01)); }
        else if (p < sp[1]) { out.frame = 2; out.phase = "strike"; out.img = img(cfg, "strike"); out.glow = 0.8; }
        else {
          out.frame = 3; out.phase = "lunge"; out.img = img(cfg, "lunge"); out.glow = 1;
          const q = clamp((p - sp[1]) / Math.max(1 - sp[1], 0.01), 0, 1);
          out.lungeQ = q;
          out.scale = 1 + (cfg.lungeScale == null ? 0.26 : cfg.lungeScale) * easeIn(q);
        }
        out.inSweet = atk.t >= tele - sweetLead;
        return out;
      }
      // 已判定
      const oc = cur.outcome;
      if (oc === "dodge") {
        // 第 3 格揮空掠過：往來招方向外側滑出並淡出
        out.frame = 3; out.phase = "whiff"; out.img = img(cfg, "lunge");
        const q = clamp(cur.rt / 0.30, 0, 1);
        const dir = cfg.side === "left" ? -1 : (cfg.side === "right" ? 1 : (cfg.level === "low" ? 1 : -1));
        out.scale = 1 + (cfg.lungeScale == null ? 0.26 : cfg.lungeScale) + 0.10 * q;
        out.dx = dir * 0.22 * q;
        out.dy = cfg.level === "low" ? 0.06 * q : 0.02 * q;
        out.rot = dir * 0.10 * q;
        out.alpha = 1 - 0.75 * q;
        out.glow = 0;
        if (q >= 1) return null;
        return out;
      }
      if (oc === "hit") {
        // 被擊中：維持第 3 格（打向玩家）直到這一招結束，避免瞬間跳回出招圖
        out.frame = 3; out.phase = "hitHold"; out.img = img(cfg, "lunge");
        out.scale = 1 + (cfg.lungeScale == null ? 0.26 : cfg.lungeScale);
        out.glow = 0;
        return out;
      }
      // 被格擋／完美化勁：交給關卡原本的受擊、破綻圖
      return null;
    }

    function drawGlow(ctx, image, w, h, f) {
      if (!f || !image || f.glow <= 0) return;
      ctx.save();
      const heavy = f.heavy;
      ctx.shadowColor = heavy ? "rgba(90, 6, 6, 0.95)" : "rgba(196, 42, 30, 0.95)";
      ctx.shadowBlur = (heavy ? 34 : 22) * f.glow;
      ctx.globalAlpha = (heavy ? 0.95 : 0.8) * f.glow;
      // 多次描繪讓輪廓清楚
      for (let i = 0; i < 3; i++) ctx.drawImage(image, -w * 0.5, -h * 0.5, w, h);
      if (heavy) {
        ctx.shadowColor = "rgba(150, 14, 10, 0.9)";
        ctx.shadowBlur = 60 * f.glow;
        ctx.drawImage(image, -w * 0.5, -h * 0.5, w, h);
      }
      ctx.restore();
    }

    function ringAnchor(cfg, box) {
      if (cfg.ring) return [box.x + cfg.ring[0] * box.w, box.y + cfg.ring[1] * box.h];
      let ax = 0.5, ay = 0.30;
      if (cfg.side === "left") ax = 0.30;
      if (cfg.side === "right") ax = 0.70;
      if (cfg.level === "low") { ay = 0.80; ax = 0.5; }
      if (cfg.level === "high") ay = 0.16;
      return [box.x + ax * box.w, box.y + ay * box.h];
    }

    // box: { x, y, w, h } 敵人目前繪製框（左上角與寬高）
    function drawMarks(ctx, atk, box, view) {
      const cfg = cfgFor(atk);
      if (!atk || !cfg || atk.resolved || !box) return null;
      const tele = atk.telegraph || 1;
      const p = clamp(atk.t / tele, 0, 1);
      const sp = splits(atk, cfg);
      const [rx, ry] = ringAnchor(cfg, box);
      const unit = Math.min(view.W, view.H);
      const target = unit * 0.045;
      const r = target * (1 + 1.6 * (1 - p));
      const sweet = atk.t >= tele - sweetLead;
      ctx.save();
      // 小光環：收縮到目標圈，命中瞬間合上
      ctx.strokeStyle = cfg.heavy ? "rgba(120, 10, 8, 0.95)" : (sweet ? "rgba(168, 41, 33, 0.96)" : "rgba(40, 34, 28, 0.75)");
      ctx.lineWidth = sweet ? 3.2 : 2.2;
      ctx.beginPath(); ctx.arc(rx, ry, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = cfg.heavy ? "rgba(40, 6, 6, 0.8)" : "rgba(168, 41, 33, 0.55)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(rx, ry, target, 0, Math.PI * 2); ctx.stroke();

      // 小印章：放在光環外側
      if (cfg.seal) {
        const fs = Math.round(clamp(unit * 0.034, 13, 22));
        ctx.font = "900 " + fs + "px serif";
        const tw = ctx.measureText(cfg.seal).width;
        const sw = tw + fs * 0.55, sh = fs * 1.35;
        let sx = rx + r + sw * 0.5 + 6;
        if (cfg.side === "right") sx = rx - r - sw * 0.5 - 6;
        let sy = ry - r * 0.2;
        if (cfg.level === "low") sy = ry - r - sh * 0.5 - 4, sx = rx;
        sx = clamp(sx, sw * 0.5 + 4, view.W - sw * 0.5 - 4);
        sy = clamp(sy, sh * 0.5 + 4, view.H - sh * 0.5 - 4);
        ctx.translate(sx, sy);
        ctx.rotate(-0.06);
        ctx.fillStyle = cfg.heavy ? "rgba(40, 8, 6, 0.92)" : "rgba(168, 41, 33, 0.92)";
        ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);
        ctx.strokeStyle = "rgba(244, 239, 228, 0.85)";
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-sw * 0.5 + 2, -sh * 0.5 + 2, sw - 4, sh - 4);
        ctx.fillStyle = "rgba(248, 242, 230, 0.98)";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(cfg.seal, 0, 1);
      }
      ctx.restore();
      return { ringRadius: r, ringTarget: target, ringClosed: Math.abs(r - target) < 0.5, frame: p < sp[0] ? 1 : (p < sp[1] ? 2 : 3), splits: sp, p: p };
    }

    return {
      sync: sync, noteOutcome: noteOutcome, frame: frame, drawGlow: drawGlow, drawMarks: drawMarks,
      splits: function (atk) { const c = cfgFor(atk); return c ? splits(atk, c) : null; },
      images: imgs
    };
  }

  function createHit() {
    let fx = null; // { kind, t, dur }
    function trigger(kind) {
      const dur = kind === "heavy" ? 0.95 : 0.65;
      fx = { kind: kind || "center", t: 0, dur: dur };
    }
    function update(dt) {
      if (!fx) return;
      fx.t += dt;
      if (fx.t >= fx.dur) fx = null;
    }
    function tilt() {
      if (!fx || fx.kind !== "low") return 0;
      const p = fx.t / fx.dur;
      return Math.sin(p * Math.PI) * 0.07 * (1 - p * 0.3);
    }
    function active() { return !!fx; }
    function draw(ctx, W, H, canvas) {
      if (!fx) return;
      const p = clamp(fx.t / fx.dur, 0, 1);
      // 快速壓黑、慢慢退回
      const a = p < 0.12 ? p / 0.12 : Math.pow(1 - (p - 0.12) / 0.88, 1.4);
      ctx.save();
      if (fx.kind === "heavy") {
        // 一瞬間全黑，再退回，並有短暫疊影
        const black = p < 0.16 ? 0.92 : 0.92 * Math.pow(1 - (p - 0.16) / 0.84, 1.6);
        ctx.fillStyle = "rgba(6, 4, 4, " + clamp(black, 0, 1) + ")";
        ctx.fillRect(0, 0, W, H);
        if (canvas && p > 0.14 && p < 0.8) {
          const g = (1 - (p - 0.14) / 0.66) * 0.38;
          const off = W * 0.018 * (1 - p);
          ctx.globalAlpha = g;
          try { ctx.drawImage(canvas, off, off * 0.4, W, H); ctx.drawImage(canvas, -off, -off * 0.4, W, H); } catch (e) {}
          ctx.globalAlpha = 1;
        }
        const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
        vg.addColorStop(0, "rgba(120, 16, 12, 0)");
        vg.addColorStop(1, "rgba(120, 16, 12, " + 0.45 * a + ")");
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      } else if (fx.kind === "low") {
        const g = ctx.createLinearGradient(0, H, 0, H * 0.38);
        g.addColorStop(0, "rgba(8, 6, 5, " + 0.82 * a + ")");
        g.addColorStop(0.7, "rgba(8, 6, 5, " + 0.45 * a + ")");
        g.addColorStop(1, "rgba(8, 6, 5, 0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const e = ctx.createLinearGradient(0, H, 0, H * 0.86);
        e.addColorStop(0, "rgba(168, 41, 33, " + 0.45 * a + ")");
        e.addColorStop(1, "rgba(168, 41, 33, 0)");
        ctx.fillStyle = e; ctx.fillRect(0, 0, W, H);
      } else if (fx.kind === "left" || fx.kind === "right") {
        const left = fx.kind === "left";
        const g = ctx.createLinearGradient(left ? 0 : W, 0, left ? W * 0.62 : W * 0.38, 0);
        g.addColorStop(0, "rgba(6, 4, 4, " + 0.84 * a + ")");
        g.addColorStop(0.65, "rgba(6, 4, 4, " + 0.42 * a + ")");
        g.addColorStop(1, "rgba(6, 4, 4, 0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const e = ctx.createLinearGradient(left ? 0 : W, 0, left ? W * 0.10 : W * 0.90, 0);
        e.addColorStop(0, "rgba(168, 41, 33, " + 0.5 * a + ")");
        e.addColorStop(1, "rgba(168, 41, 33, 0)");
        ctx.fillStyle = e; ctx.fillRect(0, 0, W, H);
      } else {
        const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.7);
        vg.addColorStop(0, "rgba(6, 4, 4, 0)");
        vg.addColorStop(1, "rgba(6, 4, 4, " + 0.7 * a + ")");
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    }
    return { trigger: trigger, update: update, tilt: tilt, draw: draw, active: active, info: function () { return fx ? { kind: fx.kind, t: fx.t } : null; } };
  }

  HYJ.enemyAttackAnim = { create: createAnim };
  HYJ.hitReaction = { create: createHit };
})(window);
