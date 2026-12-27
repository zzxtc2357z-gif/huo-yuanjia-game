const HYJ_STAGES = [
  { id: 1, code: "01", title: "序戰-上高台", tag: "木樁節奏", file: "stage01.html" },
  { id: 2, code: "02", title: "兒時敵手-趙健", tag: "虎爪邊緣", file: "stage02.html" },
  { id: 3, code: "03", title: "雨中擂台", tag: "撐傘群戰", file: "stage03.html" },
  { id: 4, code: "04", title: "秦爺壽宴", tag: "斷劍換鍵", file: "stage04.html" },
  { id: 5, code: "05", title: "苗寨插秧", tag: "水波時機", file: "stage05.html" },
  { id: 6, code: "06", title: "迎戰泰拳", tag: "跳閃轉戰", file: "stage06.html" },
  { id: 7, code: "07", title: "力克大力士", tag: "重拳破防", file: "stage07.html" },
  { id: 8, code: "08", title: "四國車輪", tag: "兵器切換", file: "stage08.html" },
  { id: 9, code: "09", title: "自強不息", tag: "毒茶模糊", file: "stage09.html" }
];

const STORAGE_KEY = "hyj_progress_v1";
const AUDIO_KEY = "hyj_audio_enabled_v1";

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveStageClear(stageId, rank = "武者") {
  const data = loadProgress();
  data[stageId] = { cleared: true, rank, updatedAt: Date.now() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function isAudioEnabled() {
  const v = localStorage.getItem(AUDIO_KEY);
  return v === null ? true : v === "true";
}

function setAudioEnabled(enabled) {
  localStorage.setItem(AUDIO_KEY, String(enabled));
}

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.bgmEl = null;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  playTone(freq = 220, duration = 0.12, type = "triangle", gainVal = 0.08) {
    if (!isAudioEnabled()) return;
    this.ensureCtx();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  toggleHomeBgm(src = "assets/home/bgm_home.mp3") {
    if (!this.bgmEl) {
      this.bgmEl = new Audio(src);
      this.bgmEl.loop = true;
      this.bgmEl.volume = 0.45;
    }
    if (!isAudioEnabled()) {
      this.bgmEl.pause();
      return false;
    }
    if (this.bgmEl.paused) {
      this.bgmEl.play().catch(() => {});
      return true;
    } else {
      this.bgmEl.pause();
      return false;
    }
  }
}

const hyjAudio = new SoundEngine();

function showMicroHint(text, ms = 1800) {
  let el = document.getElementById("hyjMicroHint");
  if (!el) {
    el = document.createElement("div");
    el.id = "hyjMicroHint";
    el.className = "hint-banner";
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), ms);
}

/**
 * 單擊 / 雙擊 / 長按 骨架
 * options: { doubleTapMs, holdMs, onTap, onDoubleTap, onHoldStart, onHoldEnd, disabled }
 */
function attachGesturePad(el, options = {}) {
  const doubleTapMs = options.doubleTapMs ?? 220;
  const holdMs = options.holdMs ?? 320;
  let lastTapTime = 0;
  let tapTimer = null;
  let holdTimer = null;
  let isHolding = false;
  let pointerActive = false;

  el.style.touchAction = "none";

  el.addEventListener("pointerdown", (e) => {
    if (options.disabled || el.disabled) return;
    e.preventDefault();
    pointerActive = true;
    isHolding = false;
    const now = performance.now();

    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      if (!pointerActive) return;
      isHolding = true;
      clearTimeout(tapTimer);
      options.onHoldStart?.();
    }, holdMs);

    if (now - lastTapTime <= doubleTapMs) {
      clearTimeout(tapTimer);
      clearTimeout(holdTimer);
      lastTapTime = 0;
      options.onDoubleTap?.();
    } else {
      lastTapTime = now;
      tapTimer = setTimeout(() => {
        if (!isHolding && pointerActive) {
          options.onTap?.();
        }
      }, doubleTapMs);
    }
  });

  const finishPointer = () => {
    if (!pointerActive) return;
    pointerActive = false;
    clearTimeout(holdTimer);
    if (isHolding) {
      isHolding = false;
      options.onHoldEnd?.();
    }
  };

  el.addEventListener("pointerup", finishPointer);
  el.addEventListener("pointercancel", finishPointer);
  el.addEventListener("pointerleave", finishPointer);
}