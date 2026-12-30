/* 《津門止戈》共用腳本：關卡資料、進度、水墨畫卷、音效、提示 */
(function (global) {
  "use strict";

  const HYJ_STAGES = [
    { id: "01", title: "序戰-上高台", file: "stage01.html", tag: "踏樁抗風・登頂高台" },
    { id: "02", title: "兒時敵手-趙健", file: "stage02.html", tag: "虎爪對決・高台邊緣" },
    { id: "03", title: "雨中擂台", file: "stage03.html", tag: "鎖右手撐傘・單手配全腳法" },
    { id: "04", title: "秦爺壽宴", file: "stage04.html", tag: "持劍→斷劍過場・絕殺破刀" },
    { id: "05", title: "苗寨插秧", file: "stage05.html", tag: "察風觀波・九成心靜判定" },
    { id: "06", title: "迎戰泰拳", file: "stage06.html", tag: "先閃後戰・收力／黑化分歧" },
    { id: "07", title: "力克大力士", file: "stage07.html", tag: "借力破防・騰空掙脫雙踢" },
    { id: "08", title: "四國車輪", file: "stage08.html", tag: "三兵器切換・蹲低破西洋劍" },
    { id: "09", title: "自強不息", file: "stage09.html", tag: "毒茶模糊・鎖空中跳・收手止戈" }
  ];

  /* 每關完整評價階梯（由低至高），確保較高評價永不被較低評價覆蓋 */
  const STAGE_RANK_TIERS = {
    "01": ["高手", "宗師"],
    "02": ["高手", "宗師"],
    "03": ["險勝", "精進", "高手", "宗師", "雨中無痕"],
    "04": ["險勝", "精進", "高手", "宗師", "酒樓無雙"],
    "05": ["心平氣和", "心靜如水", "心靜"],
    "06": ["入魔", "精進", "高手", "宗師", "止戈"],
    "07": ["險勝", "精進", "高手", "宗師", "以武會友"],
    "08": ["險勝", "精進", "高手", "宗師", "連克三傑"],
    "09": ["精進", "高手", "宗師", "自強不息"]
  };

  /* 十幅水墨畫卷資料（電影原片台詞） */
  const HYJ_GALLERY = [
    {
      id: "01",
      stageId: "01",
      num: "第一卷",
      name: "登峰誓志",
      title: "第一卷・登峰誓志",
      unlockRank: "宗師",
      speaker: "霍元甲",
      quote: "我一定會做到津門第一！",
      img: "assets/gallery/scroll_01.webp",
      thumb: "assets/gallery/scroll_01_thumb.webp"
    },
    {
      id: "02",
      stageId: "02",
      num: "第二卷",
      name: "宿敵再逢",
      title: "第二卷・宿敵再逢",
      unlockRank: "宗師",
      speaker: "霍元甲",
      quote: "好，我就給你一個機會……輸！",
      img: "assets/gallery/scroll_02.webp",
      thumb: "assets/gallery/scroll_02_thumb.webp"
    },
    {
      id: "03",
      stageId: "03",
      num: "第三卷",
      name: "雨傘群雄",
      title: "第三卷・雨傘群雄",
      unlockRank: "雨中無痕",
      speaker: "霍元甲",
      quote: "所有簽了生死狀的，一起上！",
      img: "assets/gallery/scroll_03.webp",
      thumb: "assets/gallery/scroll_03_thumb.webp"
    },
    {
      id: "04",
      stageId: "04",
      num: "第四卷",
      name: "壽宴立狀",
      title: "第四卷・壽宴立狀",
      unlockRank: "酒樓無雙",
      speaker: "霍元甲",
      quote: "我霍元甲今天就是來討個公道。",
      img: "assets/gallery/scroll_04.webp",
      thumb: "assets/gallery/scroll_04_thumb.webp"
    },
    {
      id: "05",
      stageId: "05",
      num: "第五卷",
      name: "田間悟心",
      title: "第五卷・田間悟心",
      unlockRank: "心靜",
      speaker: "月慈",
      quote: "就像我們人，生活中要懂得互相尊重，這樣大家才能活得平安快樂。",
      img: "assets/gallery/scroll_05.webp",
      thumb: "assets/gallery/scroll_05_thumb.webp"
    },
    {
      id: "06",
      stageId: "06",
      num: "第六卷",
      name: "崖邊止戈",
      title: "第六卷・崖邊止戈",
      unlockRank: "止戈",
      speaker: "苗寨婆婆",
      quote: "你不願傷別人的命，你也不能讓別人傷了你的命啊，孩子！",
      img: "assets/gallery/scroll_06.webp",
      thumb: "assets/gallery/scroll_06_thumb.webp"
    },
    {
      id: "07",
      stageId: "07",
      num: "第七卷",
      name: "以武會友",
      title: "第七卷・以武會友",
      unlockRank: "以武會友",
      speaker: "霍元甲",
      quote: "在擂台上以命相搏，是中國歷來的陋習。可我們有另一種傳統，叫『以武會友』！",
      img: "assets/gallery/scroll_07.webp",
      thumb: "assets/gallery/scroll_07_thumb.webp"
    },
    {
      id: "08",
      stageId: "08",
      num: "第八卷",
      name: "孤身連戰",
      title: "第八卷・孤身連戰",
      unlockRank: "連克三傑",
      speaker: "霍元甲",
      quote: "為了精武體操會，我別無選擇。",
      img: "assets/gallery/scroll_08.webp",
      thumb: "assets/gallery/scroll_08_thumb.webp"
    },
    {
      id: "09",
      stageId: "09",
      num: "第九卷",
      name: "品茶論武",
      title: "第九卷・品茶論武",
      unlockRank: "自強不息",
      speaker: "霍元甲",
      quote: "世上的武術確實沒有高低之分，只有習武的人才有強弱之別。",
      img: "assets/gallery/scroll_09.webp",
      thumb: "assets/gallery/scroll_09_thumb.webp"
    },
    {
      id: "10",
      stageId: null,
      hidden: true,
      num: "第十卷",
      name: "精武傳薪",
      title: "第十卷・精武傳薪",
      unlockRank: "精武三育",
      speaker: "精武體操會會規",
      quote: "精武體操會，崇尚三育：育體、育智、育德！",
      img: "assets/gallery/scroll_10.webp",
      thumb: "assets/gallery/scroll_10_thumb.webp"
    }
  ];

  const PROGRESS_KEY = "hyj_progress_v1";
  const GALLERY_KEY = "hyj_gallery_v1";
  const SFX_KEY = "hyj_sfx_on";
  const BGM_KEY = "hyj_bgm_on";

  function safeParse(raw) {
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  const RANK_VALUES = {
    "險勝": 1,
    "入魔": 1,
    "心平氣和": 1,
    "精進": 2,
    "心靜如水": 3,
    "高手": 3,
    "宗師": 4,
    "雨中無痕": 5,
    "酒樓無雙": 5,
    "心靜": 5,
    "止戈": 5,
    "以武會友": 5,
    "連克三傑": 5,
    "自強不息": 5
  };

  function rankValue(rank, stageId) {
    if (!rank || typeof rank !== "string") return 0;
    const r = rank.trim();
    if (stageId) {
      const id = String(stageId).padStart(2, "0");
      const tiers = STAGE_RANK_TIERS[id];
      if (tiers) {
        const idx = tiers.indexOf(r);
        if (idx >= 0) return idx + 1;
      }
    }
    return RANK_VALUES[r] || 2;
  }

  function getTopRank(stageId) {
    const id = String(stageId).padStart(2, "0");
    const tiers = STAGE_RANK_TIERS[id];
    return tiers ? tiers[tiers.length - 1] : null;
  }

  function isTopRank(stageId, rank) {
    const top = getTopRank(stageId);
    return !!(top && typeof rank === "string" && rank.trim() === top);
  }

  function readRawProgressStages() {
    const data = safeParse(localStorage.getItem(PROGRESS_KEY) || "{}") || {};
    const stages = {};
    HYJ_STAGES.forEach(function (s) {
      const v = data[s.id];
      if (typeof v === "string" && v.trim()) stages[s.id] = v.trim();
    });
    // One-time migration for Stage 03 exact rank stored before multi-tier support
    const s3Exact = localStorage.getItem("hyj_stage03_best_rank");
    if (s3Exact && !localStorage.getItem("hyj_s3_rank_migrated")) {
      stages["03"] = s3Exact;
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(stages));
      localStorage.setItem("hyj_s3_rank_migrated", "1");
    }
    return stages;
  }

  function readGalleryIds() {
    const raw = safeParse(localStorage.getItem(GALLERY_KEY) || "[]");
    const set = {};
    if (Array.isArray(raw)) {
      raw.forEach(function (id) {
        if (typeof id === "string" && id.trim()) set[id.trim()] = true;
      });
    }
    return set;
  }

  function writeGalleryIds(set) {
    const ordered = HYJ_GALLERY
      .map(function (g) { return g.id; })
      .filter(function (id) { return !!set[id]; });
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(ordered));
    } catch (e) {}
    return ordered;
  }

  function syncGalleryFromProgress(stages) {
    const set = readGalleryIds();
    let changed = false;
    HYJ_STAGES.forEach(function (s) {
      if (stages[s.id] && isTopRank(s.id, stages[s.id]) && !set[s.id]) {
        set[s.id] = true;
        changed = true;
      }
    });
    const hasAllNine = HYJ_STAGES.every(function (s) { return !!set[s.id]; });
    if (hasAllNine && !set["10"]) {
      set["10"] = true;
      changed = true;
    }
    if (changed) writeGalleryIds(set);
    return set;
  }

  function getGallery() {
    const stages = readRawProgressStages();
    const set = syncGalleryFromProgress(stages);
    const unlockedIds = HYJ_GALLERY
      .map(function (g) { return g.id; })
      .filter(function (id) { return !!set[id]; });
    const baseCount = HYJ_STAGES.filter(function (s) { return !!set[s.id]; }).length;
    return {
      items: HYJ_GALLERY.map(function (g) {
        return Object.assign({}, g, { unlocked: !!set[g.id] });
      }),
      unlockedIds: unlockedIds,
      unlockedMap: set,
      count: baseCount,
      total: 9,
      hiddenUnlocked: !!set["10"]
    };
  }

  function loadProgress() {
    const stages = readRawProgressStages();
    syncGalleryFromProgress(stages);
    const cleared = Object.keys(stages).length;
    return { stages: stages, cleared: cleared, total: HYJ_STAGES.length };
  }

  function saveStageClear(stageId, rank) {
    const id = String(stageId).padStart(2, "0");
    const nextRank = (typeof rank === "string" && rank.trim()) ? rank.trim() : "高手";
    const prog = loadProgress();
    const prev = prog.stages[id];
    if (!prev || rankValue(nextRank, id) >= rankValue(prev, id)) {
      prog.stages[id] = nextRank;
    }
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(prog.stages));

    // Permanent gallery unlock when achieving stage's top rank
    if (isTopRank(id, nextRank)) {
      const set = readGalleryIds();
      const hadHidden = !!set["10"];
      set[id] = true;
      const hasAllNine = HYJ_STAGES.every(function (s) { return !!set[s.id]; });
      let hiddenJustUnlocked = false;
      if (hasAllNine && !hadHidden) {
        set["10"] = true;
        hiddenJustUnlocked = true;
      }
      writeGalleryIds(set);

      const scroll = HYJ_GALLERY.find(function (g) { return g.id === id; });
      if (hiddenJustUnlocked) {
        showMicroHint("九卷集齊・第十卷《精武傳薪》已開啟", 4400);
      } else if (scroll) {
        showMicroHint("已收藏水墨畫卷・" + scroll.num + "《" + scroll.name + "》", 3400);
      }
    }

    return loadProgress();
  }

  function clearProgress() {
    localStorage.removeItem(PROGRESS_KEY);
    return loadProgress();
  }

  function readFlag(key, fallback) {
    const v = localStorage.getItem(key);
    if (v === null) return fallback;
    return v === "1";
  }
  function writeFlag(key, on) {
    localStorage.setItem(key, on ? "1" : "0");
  }

  /* ---------- Web Audio ---------- */
  const hyjAudio = {
    ctx: null,
    sfxOn: readFlag(SFX_KEY, true),
    bgmOn: readFlag(BGM_KEY, false),
    bgmTimer: null,
    bgmNodes: [],
    buffers: {},
    master: null,

    ensure: function () {
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.9;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },

    setSfx: function (on) {
      this.sfxOn = !!on;
      writeFlag(SFX_KEY, this.sfxOn);
    },
    toggleSfx: function () {
      this.setSfx(!this.sfxOn);
      return this.sfxOn;
    },
    setBgm: function (on) {
      this.bgmOn = !!on;
      writeFlag(BGM_KEY, this.bgmOn);
      if (this.bgmOn) this.startBgm();
      else this.stopBgm();
    },
    toggleBgm: function () {
      this.setBgm(!this.bgmOn);
      return this.bgmOn;
    },

    envGain: function (t0, peak, attack, decay) {
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
      g.connect(this.master);
      return g;
    },

    tone: function (freq, dur, type, peak, when) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + (when || 0);
      const osc = ctx.createOscillator();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, t0);
      const g = this.envGain(t0, peak || 0.18, 0.008, dur);
      osc.connect(g);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    },

    noiseBurst: function (dur, peak, filterFreq, type, when) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + (when || 0);
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = type || "bandpass";
      filt.frequency.value = filterFreq || 800;
      filt.Q.value = 0.8;
      const g = this.envGain(t0, peak || 0.2, 0.01, dur);
      src.connect(filt);
      filt.connect(g);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    },

    // 若日後放入 assets/audio/*.mp3，可呼叫 hyjAudio.enableOptionalMp3(["thud","whoosh","bgm"])
    // 預設不探測，避免尚未放入檔案時產生 404。
    optionalNames: null,
    enableOptionalMp3: function (names) {
      this.optionalNames = names || [];
    },
    playOptional: function (name) {
      const self = this;
      if (!this.optionalNames || this.optionalNames.indexOf(name) < 0) return false;
      if (this.buffers[name] === null) return false;
      if (this.buffers[name]) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.buffers[name];
        src.connect(this.master);
        src.start();
        return true;
      }
      const url = "assets/audio/" + name + ".mp3";
      fetch(url).then(function (res) {
        if (!res.ok) { self.buffers[name] = null; return null; }
        return res.arrayBuffer();
      }).then(function (ab) {
        if (!ab) return;
        return self.ctx.decodeAudioData(ab);
      }).then(function (buf) { if (buf) self.buffers[name] = buf; })
        .catch(function () { self.buffers[name] = null; });
      return false;
    },

    thud: function () {
      if (!this.sfxOn) return;
      this.ensure();
      if (this.playOptional("thud")) return;
      this.tone(92, 0.16, "sine", 0.32);
      this.tone(58, 0.22, "triangle", 0.22);
      this.noiseBurst(0.12, 0.16, 240, "lowpass");
    },
    whoosh: function () {
      if (!this.sfxOn) return;
      this.ensure();
      if (this.playOptional("whoosh")) return;
      const ctx = this.ctx;
      if (!ctx) return;
      const t0 = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.38);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.setValueAtTime(420, t0);
      filt.frequency.exponentialRampToValueAtTime(1800, t0 + 0.22);
      const g = this.envGain(t0, 0.16, 0.02, 0.34);
      src.connect(filt);
      filt.connect(g);
      src.start(t0);
    },
    drum: function () {
      if (!this.sfxOn) return;
      this.ensure();
      if (this.playOptional("drum")) return;
      this.tone(78, 0.28, "sine", 0.38);
      this.tone(140, 0.12, "triangle", 0.12);
      this.noiseBurst(0.08, 0.12, 180, "lowpass");
    },
    gong: function () {
      if (!this.sfxOn) return;
      this.ensure();
      if (this.playOptional("gong")) return;
      const ctx = this.ctx;
      if (!ctx) return;
      [196, 294, 392, 523].forEach(function (f, i) {
        hyjAudio.tone(f, 1.4 - i * 0.15, "sine", 0.12 - i * 0.015, i * 0.01);
      });
      this.noiseBurst(0.5, 0.06, 1200, "highpass");
    },
    wind: function (strength) {
      if (!this.sfxOn) return;
      this.ensure();
      const s = Math.min(1, Math.abs(strength || 0.4));
      this.noiseBurst(0.7, 0.05 + s * 0.08, 600 + s * 500, "bandpass");
    },
    cheer: function () {
      if (!this.sfxOn) return;
      this.ensure();
      this.noiseBurst(0.9, 0.12, 1400, "bandpass");
      this.tone(330, 0.25, "triangle", 0.05, 0.05);
      this.tone(392, 0.3, "triangle", 0.05, 0.18);
      this.tone(494, 0.35, "triangle", 0.04, 0.32);
    },
    gasp: function () {
      if (!this.sfxOn) return;
      this.ensure();
      this.noiseBurst(0.28, 0.1, 900, "bandpass");
      this.tone(220, 0.18, "sine", 0.05);
    },
    boo: function () {
      if (!this.sfxOn) return;
      this.ensure();
      this.tone(110, 0.45, "sawtooth", 0.06);
      this.tone(98, 0.5, "triangle", 0.08, 0.05);
      this.noiseBurst(0.45, 0.08, 300, "lowpass");
    },
    perfect: function () {
      if (!this.sfxOn) return;
      this.ensure();
      this.gong();
      this.tone(660, 0.35, "sine", 0.08, 0.05);
    },

    startBgm: function () {
      const self = this;
      this.stopBgm();
      if (!this.bgmOn) return;
      const ctx = this.ensure();
      if (!ctx) return;
      // optional mp3, otherwise synthesized drum / guqin pulse
      if (this.optionalNames && this.optionalNames.indexOf("bgm") >= 0) {
        fetch("assets/audio/bgm.mp3").then(function (res) {
          if (!self.bgmOn) return;
          if (res.ok) {
            const audio = new Audio("assets/audio/bgm.mp3");
            audio.loop = true;
            audio.volume = 0.35;
            self._bgmEl = audio;
            audio.play().catch(function () { self._pulse(); });
          } else {
            self._pulse();
          }
        }).catch(function () { if (self.bgmOn) self._pulse(); });
      } else {
        this._pulse();
      }
    },

    _pulse: function () {
      const self = this;
      if (!this.bgmOn || this.bgmTimer) return;
      let step = 0;
      const notes = [146.8, 174.6, 196.0, 220.0, 196.0, 174.6];
      this.bgmTimer = setInterval(function () {
        if (!self.bgmOn) return;
        const ctx = self.ensure();
        if (!ctx) return;
        // soft drum
        if (step % 2 === 0) {
          const t0 = ctx.currentTime;
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(72, t0);
          osc.frequency.exponentialRampToValueAtTime(46, t0 + 0.18);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
          osc.connect(g); g.connect(self.master);
          osc.start(t0); osc.stop(t0 + 0.32);
        }
        // guqin-like pluck
        const t1 = ctx.currentTime;
        const o2 = ctx.createOscillator();
        o2.type = "triangle";
        o2.frequency.value = notes[step % notes.length];
        const g2 = ctx.createGain();
        g2.gain.setValueAtTime(0.0001, t1);
        g2.gain.exponentialRampToValueAtTime(0.035, t1 + 0.02);
        g2.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.7);
        o2.connect(g2); g2.connect(self.master);
        o2.start(t1); o2.stop(t1 + 0.75);
        step++;
      }, 720);
    },

    stopBgm: function () {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (this._bgmEl) {
        try { this._bgmEl.pause(); } catch (e) {}
        this._bgmEl = null;
      }
    }
  };

  let toastTimer = null;
  function showMicroHint(text, durationMs) {
    let el = document.getElementById("hyjToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "hyjToast";
      el.className = "hyj-toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, durationMs || 1800);
  }

  function bindAudioButtons(sfxBtn, bgmBtn) {
    function refresh() {
      if (sfxBtn) {
        sfxBtn.textContent = hyjAudio.sfxOn ? "音效：開" : "音效：關";
        sfxBtn.setAttribute("aria-pressed", hyjAudio.sfxOn ? "true" : "false");
      }
      if (bgmBtn) {
        bgmBtn.textContent = hyjAudio.bgmOn ? "古鼓配樂：開" : "古鼓配樂：關";
        bgmBtn.setAttribute("aria-pressed", hyjAudio.bgmOn ? "true" : "false");
      }
    }
    if (sfxBtn) {
      sfxBtn.addEventListener("click", function () {
        hyjAudio.ensure();
        hyjAudio.toggleSfx();
        if (hyjAudio.sfxOn) hyjAudio.drum();
        refresh();
      });
    }
    if (bgmBtn) {
      bgmBtn.addEventListener("click", function () {
        hyjAudio.ensure();
        hyjAudio.toggleBgm();
        refresh();
      });
    }
    refresh();
    // resume bgm only after a gesture if it was left on
    const unlock = function () {
      if (hyjAudio.bgmOn) {
        hyjAudio.ensure();
        hyjAudio.startBgm();
      }
      global.removeEventListener("pointerdown", unlock);
      global.removeEventListener("keydown", unlock);
    };
    global.addEventListener("pointerdown", unlock);
    global.addEventListener("keydown", unlock);
  }

  global.HYJ_STAGES = HYJ_STAGES;
  global.HYJ_GALLERY = HYJ_GALLERY;
  global.HYJ = {
    STAGES: HYJ_STAGES,
    GALLERY: HYJ_GALLERY,
    STAGE_RANK_TIERS: STAGE_RANK_TIERS,
    rankValue: rankValue,
    getTopRank: getTopRank,
    isTopRank: isTopRank,
    loadProgress: loadProgress,
    saveStageClear: saveStageClear,
    clearProgress: clearProgress,
    getGallery: getGallery,
    hyjAudio: hyjAudio,
    showMicroHint: showMicroHint,
    bindAudioButtons: bindAudioButtons
  };
  global.hyjAudio = hyjAudio;
  global.showMicroHint = showMicroHint;
  global.loadProgress = loadProgress;
  global.saveStageClear = saveStageClear;
  global.clearProgress = clearProgress;
  global.getGallery = getGallery;
})(window);
