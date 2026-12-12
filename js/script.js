/* ============================================================
   CALENDARIO DE ADVIENTO 3D PARA JHADE
   Lógica principal: escenario Three.js, puertas, audio,
   sorpresas, confeti y experiencia de introducción.
   ============================================================ */

(() => {
  "use strict";

  /* ---------- Utilidades generales ---------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const rand = (min, max) => min + Math.random() * (max - min);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function readJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* El calendario sigue funcionando aunque localStorage esté bloqueado. */
    }
  }

  function readSet(key) {
    const list = readJSON(key, []);
    if (!Array.isArray(list)) return new Set();
    return new Set(list.filter((value) => Number.isInteger(value)));
  }

  function writeSet(key, set) {
    writeJSON(key, Array.from(set));
  }

  function readBool(key) {
    return readJSON(key, false) === true;
  }

  function writeBool(key, value) {
    writeJSON(key, Boolean(value));
  }

  const THREE = window.THREE;
  const isCoarse = window.matchMedia("(pointer: coarse)").matches;
  const isMobile = isCoarse || window.innerWidth < 760;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Temporada y almacenamiento ---------- */
  function getSeasonYear() {
    const now = new Date();
    return now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  }

  const SEASON_YEAR = getSeasonYear();
  const KEYS = {
    opened: "jhade-advent-opened-" + SEASON_YEAR,
    redeemed: "jhade-advent-redeemed-" + SEASON_YEAR,
    test: "jhade-advent-test-" + SEASON_YEAR,
    music: "jhade-advent-music"
  };

  const state = {
    testMode: readBool(KEYS.test),
    opened: readSet(KEYS.opened),
    redeemed: readSet(KEYS.redeemed),
    musicWanted: readBool(KEYS.music),
    introActive: true,
    activeDoor: null,
    hoveredDoor: null,
    modalOpen: false,
    currentSurprise: null,
    pointer: { x: 0, y: 0 },
    pointerClient: { x: 0, y: 0 },
    openTimer: null,
    surpriseTimers: [],
    hintHidden: false
  };

  /* ---------- Referencias del DOM ---------- */
  const dom = {
    scene: $("#scene"),
    intro: $("#intro"),
    introSnow: $("#introSnow"),
    startBtn: $("#startBtn"),
    musicBtn: $("#musicBtn"),
    testBtn: $("#testBtn"),
    resetBtn: $("#resetBtn"),
    progressFill: $("#progressFill"),
    progressText: $("#progressText"),
    hint: $("#hint"),
    tooltip: $("#tooltip"),
    toast: $("#toast"),
    modal: $("#modal"),
    surpriseContent: $("#surpriseContent"),
    closeModal: $("#closeModal"),
    confetti: $("#confetti")
  };

  const FALLBACK_IMAGE =
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#3a2148"/><stop offset="1" stop-color="#8e2340"/>' +
        "</linearGradient></defs>" +
        '<rect width="800" height="600" fill="url(#g)"/>' +
        '<circle cx="400" cy="290" r="160" fill="#ff9ec7" opacity=".14"/>' +
        '<path d="M400 430c-80-60-140-110-140-180 0-52 42-82 82-82 30 0 50 16 58 36 8-20 28-36 58-36 40 0 82 30 82 82 0 70-60 120-140 180z" fill="#ff9ec7" opacity=".9"/>' +
        "</svg>"
    );

  /* ---------- Fecha de desbloqueo ---------- */
  function isUnlocked(day) {
    if (state.testMode) return true;
    const now = new Date();
    const season = getSeasonYear();

    if (now.getFullYear() > season) return true;
    if (now.getFullYear() < season) return false;
    if (now.getMonth() < 11) return false;
    return now.getDate() >= day;
  }

  function unlockText(day) {
    return "Se abre el " + day + " de diciembre";
  }

  /* ---------- Toast ---------- */
  let toastTimer = null;

  function showToast(message, duration = 3200) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      dom.toast.classList.remove("is-visible");
    }, duration);
  }

  function hideToast() {
    if (!dom.toast) return;
    window.clearTimeout(toastTimer);
    dom.toast.classList.remove("is-visible");
  }

  function hideHint() {
    if (state.hintHidden || !dom.hint) return;
    state.hintHidden = true;
    dom.hint.classList.add("is-hidden");
  }

  function updateProgress() {
    const count = Array.from(state.opened).filter((day) => day >= 1 && day <= 24).length;
    if (dom.progressText) dom.progressText.textContent = count + " / 24";
    if (dom.progressFill) dom.progressFill.style.width = (count / 24) * 100 + "%";
  }

  /* ---------- Confeti de corazones ---------- */
  const Confetti = (() => {
    const canvas = dom.confetti;
    if (!canvas) return { spawn() {}, celebrate() {} };

    const ctx = canvas.getContext("2d");
    let particles = [];
    let rafId = null;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const COLORS = ["#ff9ec7", "#f7c873", "#c73b5a", "#fff6ec", "#6fb08a", "#ffd6e7"];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resize, { passive: true });
    resize();

    function drawHeart(size, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, size * 0.58);
      ctx.bezierCurveTo(-size * 1.15, -size * 0.2, -size * 0.58, -size * 0.98, 0, -size * 0.32);
      ctx.bezierCurveTo(size * 0.58, -size * 0.98, size * 1.15, -size * 0.2, 0, size * 0.58);
      ctx.fill();
    }

    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vy += p.gravity;
        p.vx *= 0.994;
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 0.65;
        p.y += p.vy;
        p.rotation += p.spin;
        p.life -= p.decay;

        if (p.life <= 0 || p.y > window.innerHeight + 80 || p.x < -120 || p.x > window.innerWidth + 120) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = clamp(p.life, 0, 1);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.shape === "heart") {
          drawHeart(p.size, p.color);
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.62);
        }

        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }

    function spawn(count, origin) {
      const startX = origin && typeof origin.x === "number" ? origin.x : window.innerWidth / 2;
      const startY = origin && typeof origin.y === "number" ? origin.y : window.innerHeight * 0.35;
      const amount = prefersReducedMotion ? Math.ceil(count * 0.3) : count;

      for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3.5 + Math.random() * 9;
        particles.push({
          x: startX + (Math.random() - 0.5) * 28,
          y: startY + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed * (0.4 + Math.random() * 0.8),
          vy: Math.sin(angle) * speed - 2.2,
          gravity: 0.11 + Math.random() * 0.09,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.32,
          size: 5 + Math.random() * 9,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          shape: Math.random() < 0.58 ? "heart" : "rect",
          life: 1,
          decay: 0.005 + Math.random() * 0.006,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.05 + Math.random() * 0.08
        });
      }

      if (particles.length > 420) particles = particles.slice(-420);
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    }

    function celebrate() {
      spawn(90, { x: window.innerWidth * 0.5, y: window.innerHeight * 0.38 });
      window.setTimeout(() => spawn(60, { x: window.innerWidth * 0.18, y: window.innerHeight * 0.3 }), 320);
      window.setTimeout(() => spawn(60, { x: window.innerWidth * 0.82, y: window.innerHeight * 0.3 }), 640);
      window.setTimeout(() => spawn(50, { x: window.innerWidth * 0.5, y: window.innerHeight * 0.24 }), 1050);
    }

    return { spawn, celebrate };
  })();

  /* ---------- Motor de música generativa (Web Audio) ---------- */
  const MusicEngine = (() => {
    let ctx = null;
    let master = null;
    let bgGain = null;
    let bgTimer = null;
    let bgPlaying = false;
    let songGain = null;
    let songTimer = null;
    let songEndCallback = null;

    const NOTE_INDEX = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };

    const MELODIES = {
      background: {
        tempo: 0.44,
        gain: 0.05,
        type: "triangle",
        notes: [
          ["F4", 1], ["A4", 1], ["C5", 1], ["A4", 1],
          ["D5", 1], ["C5", 1], ["A4", 1], ["F4", 1],
          ["G4", 1], ["A#4", 1], ["D5", 1], ["A#4", 1],
          ["C5", 1], ["A4", 1], ["F4", 2],
          ["F4", 1], ["A4", 1], ["C5", 1], ["A4", 1],
          ["D5", 1], ["F5", 1], ["E5", 1], ["C5", 1],
          ["D5", 1], ["C5", 1], ["A#4", 1], ["G4", 1],
          ["F4", 2], ["rest", 2]
        ]
      },
      nuestra: {
        tempo: 0.5,
        gain: 0.075,
        type: "sine",
        notes: [
          ["C4", 1], ["E4", 1], ["G4", 1], ["B4", 1],
          ["A4", 1], ["G4", 1], ["E4", 1], ["C4", 1],
          ["F4", 1], ["A4", 1], ["C5", 1], ["E5", 1],
          ["D5", 1], ["C5", 1], ["A4", 1], ["F4", 1],
          ["G4", 1], ["B4", 1], ["D5", 1], ["G5", 1],
          ["F5", 1], ["E5", 1], ["D5", 1], ["B4", 1],
          ["C5", 2], ["G4", 1], ["E4", 1],
          ["C4", 3], ["rest", 1]
        ]
      },
      jingle: {
        tempo: 0.35,
        gain: 0.07,
        type: "triangle",
        notes: [
          ["E4", 1], ["E4", 1], ["E4", 2],
          ["E4", 1], ["E4", 1], ["E4", 2],
          ["E4", 1], ["G4", 1], ["C4", 1], ["D4", 1],
          ["E4", 4],
          ["F4", 1], ["F4", 1], ["F4", 1], ["F4", 1],
          ["F4", 1], ["E4", 1], ["E4", 1], ["E4", 1],
          ["E4", 1], ["D4", 1], ["D4", 1], ["E4", 1],
          ["D4", 2], ["G4", 2]
        ]
      }
    };

    function noteToFrequency(note) {
      const match = /^([A-G]#?)(\d)$/.exec(note);
      if (!match) return 0;
      const midi = (parseInt(match[2], 10) + 1) * 12 + NOTE_INDEX[match[1]];
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    function ensure() {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;

      if (!ctx) {
        ctx = new AudioCtor();
        master = ctx.createGain();
        master.gain.value = 0.72;
        master.connect(ctx.destination);
      }

      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }

      return ctx;
    }

    function playTone(frequency, start, duration, options) {
      const settings = options || {};
      const type = settings.type || "sine";
      const gainValue = settings.gain || 0.08;
      const destination = settings.destination || master;
      const release = settings.release || 0.35;
      const attack = settings.attack || 0.012;

      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(gainValue, start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration + release);

      oscillator.connect(gain);
      gain.connect(destination);
      oscillator.start(start);
      oscillator.stop(start + duration + release + 0.06);
    }

    function scheduleMelody(melody, startTime, destination, volumeScale) {
      let time = startTime;
      const scale = volumeScale || 1;
      const beat = melody.tempo;

      for (let i = 0; i < melody.notes.length; i++) {
        const note = melody.notes[i][0];
        const beats = melody.notes[i][1];

        if (note !== "rest") {
          const frequency = noteToFrequency(note);
          const duration = beats * beat;

          if (frequency > 0) {
            playTone(frequency, time, duration * 0.88, {
              type: melody.type,
              gain: melody.gain * scale,
              destination,
              release: Math.max(0.16, duration * 0.5)
            });

            if (beats >= 2) {
              playTone(frequency * 2, time, duration * 0.8, {
                type: "sine",
                gain: melody.gain * 0.22 * scale,
                destination,
                release: Math.max(0.2, duration * 0.6)
              });
            }
          }
        }

        time += beats * beat;
      }

      return time - startTime;
    }

    function duckBackground(shouldDuck) {
      if (!ctx || !bgGain) return;
      const now = ctx.currentTime;
      const target = shouldDuck ? 0.032 : 0.16;
      bgGain.gain.cancelScheduledValues(now);
      bgGain.gain.setValueAtTime(Math.max(bgGain.gain.value, 0.0001), now);
      bgGain.gain.exponentialRampToValueAtTime(target, now + 0.6);
    }

    function startBackground() {
      if (!ensure()) return false;
      if (bgPlaying) return true;

      bgPlaying = true;
      bgGain = ctx.createGain();
      bgGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      bgGain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 1.6);
      bgGain.connect(master);

      const loop = () => {
        if (!bgPlaying || !ctx) return;
        const start = ctx.currentTime + 0.08;
        const duration = scheduleMelody(MELODIES.background, start, bgGain, 1);
        bgTimer = window.setTimeout(loop, Math.max(1200, (duration - 0.18) * 1000));
      };

      loop();
      return true;
    }

    function stopBackground() {
      bgPlaying = false;
      if (bgTimer) {
        window.clearTimeout(bgTimer);
        bgTimer = null;
      }

      if (bgGain && ctx) {
        const gain = bgGain;
        const now = ctx.currentTime;
        bgGain = null;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
        window.setTimeout(() => {
          try { gain.disconnect(); } catch (error) { /* ignorar */ }
        }, 950);
      }
    }

    function stopSong() {
      if (songTimer) {
        window.clearTimeout(songTimer);
        songTimer = null;
      }

      songEndCallback = null;
      duckBackground(false);

      if (songGain && ctx) {
        const gain = songGain;
        const now = ctx.currentTime;
        songGain = null;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        window.setTimeout(() => {
          try { gain.disconnect(); } catch (error) { /* ignorar */ }
        }, 650);
      }
    }

    function playSong(name, onEnd) {
      if (!ensure()) return false;
      stopSong();

      const melody = MELODIES[name] || MELODIES.nuestra;
      songGain = ctx.createGain();
      songGain.gain.setValueAtTime(0.85, ctx.currentTime);
      songGain.connect(master);
      duckBackground(true);

      const start = ctx.currentTime + 0.08;
      const duration = scheduleMelody(melody, start, songGain, 1.35);
      songEndCallback = typeof onEnd === "function" ? onEnd : null;

      songTimer = window.setTimeout(() => {
        const callback = songEndCallback;
        songEndCallback = null;
        songTimer = null;

        if (songGain && ctx) {
          const gain = songGain;
          songGain = null;
          window.setTimeout(() => {
            try { gain.disconnect(); } catch (error) { /* ignorar */ }
          }, 500);
        }

        duckBackground(false);
        if (callback) callback();
      }, Math.max(1200, duration * 1000 + 350));

      return true;
    }

    function toggleBackground(force) {
      const want = typeof force === "boolean" ? force : !bgPlaying;
      let success = true;

      if (want) {
        success = startBackground();
      } else {
        stopBackground();
      }

      if (success) {
        state.musicWanted = want;
        writeBool(KEYS.music, want);
        if (dom.musicBtn) dom.musicBtn.setAttribute("aria-pressed", String(want));
      }

      return success;
    }

    return {
      toggleBackground,
      playSong,
      stopSong,
      isBackgroundPlaying: () => bgPlaying
    };
  })();

  /* ---------- Mundo 3D ---------- */
  const world = {
    scene: null,
    camera: null,
    renderer: null,
    clock: null,
    doors: [],
    doorMeshes: [],
    bulbs: [],
    ornamentMats: [],
    hearts: [],
    snow: null,
    snowSpeeds: null,
    stars: null,
    sparkles: null,
    basePos: null,
    baseLook: null,
    goalPos: null,
    goalLook: null,
    currentLook: null,
    tmpVec: null,
    maxAnisotropy: 1,
    glowTexture: null,
    heartTexture: null,
    cavityTexture: null
  };

  let raycaster = null;

  const DOOR_PALETTES = [
    ["#b93a56", "#7a1f3a"],
    ["#e58ab1", "#b34f7e"],
    ["#3f7d61", "#245040"],
    ["#d9a441", "#a8761f"]
  ];

  /* ---------- Texturas dibujadas en canvas ---------- */
  function drawHeartCanvas(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.92);
    ctx.bezierCurveTo(-size * 1.62, -size * 0.28, -size * 0.9, -size * 1.5, 0, -size * 0.52);
    ctx.bezierCurveTo(size * 0.9, -size * 1.5, size * 1.62, -size * 0.28, 0, size * 0.92);
    ctx.fill();
    ctx.restore();
  }

  function createRadialTexture(size) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const half = size / 2;
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.35, "rgba(255,255,255,.75)");
    gradient.addColorStop(0.7, "rgba(255,255,255,.18)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function createHeartTexture() {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(34, 28, 94, 100);
    gradient.addColorStop(0, "#ffe4ef");
    gradient.addColorStop(0.55, "#ff9ec7");
    gradient.addColorStop(1, "#c73b5a");
    ctx.shadowColor = "rgba(255,158,199,.9)";
    ctx.shadowBlur = 18;
    drawHeartCanvas(ctx, size / 2, size / 2 - 2, 32, gradient);

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function createCavityTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 192;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(128, 92, 8, 128, 96, 140);
    gradient.addColorStop(0, "#ffe0a0");
    gradient.addColorStop(0.32, "#ffb85c");
    gradient.addColorStop(0.66, "#b73353");
    gradient.addColorStop(1, "#4a1128");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 192);

    ctx.globalAlpha = 0.9;
    for (let i = 0; i < 18; i++) {
      const x = rand(18, 238);
      const y = rand(18, 174);
      const radius = rand(1, 3.4);
      ctx.fillStyle = i % 3 === 0 ? "#fff6ec" : "#ffe7b0";
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.shadowColor = "rgba(255,246,236,.9)";
    ctx.shadowBlur = 20;
    drawHeartCanvas(ctx, 128, 96, 22, "rgba(255,246,236,.92)");
    ctx.shadowBlur = 0;

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = world.maxAnisotropy;
    return texture;
  }

  function makeDoorTexture(day, locked, opened) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 192;
    const ctx = canvas.getContext("2d");
    const palette = day === 24 ? ["#d9a441", "#8e5a13"] : DOOR_PALETTES[(day - 1) % DOOR_PALETTES.length];

    const background = ctx.createLinearGradient(0, 0, 256, 192);
    background.addColorStop(0, palette[0]);
    background.addColorStop(1, palette[1]);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 256, 192);

    ctx.fillStyle = "rgba(255,255,255,.07)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(256, 0);
    ctx.lineTo(0, 192);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(255,232,180,.92)";
    ctx.lineWidth = 7;
    ctx.strokeRect(10, 10, 236, 172);
    ctx.strokeStyle = "rgba(255,255,255,.2)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 216, 152);

    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,246,236,.78)";
    ctx.font = "600 15px Georgia, serif";
    ctx.fillText("DICIEMBRE", 128, 45);

    ctx.fillStyle = "#fff6ec";
    ctx.font = "bold 80px Georgia, serif";
    ctx.shadowColor = "rgba(0,0,0,.35)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillText(String(day), 128, 132);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    drawHeartCanvas(ctx, 128, 160, 7, "rgba(255,232,180,.88)");

    ctx.fillStyle = "rgba(255,246,236,.7)";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(30 + i * 3, 176 - i * 2, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    if (locked) {
      ctx.fillStyle = "rgba(12,9,22,.64)";
      ctx.fillRect(0, 0, 256, 192);

      ctx.strokeStyle = "#ffd6e7";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(128, 92, 14, Math.PI, 0);
      ctx.stroke();

      ctx.fillStyle = "#ffd6e7";
      ctx.fillRect(110, 92, 36, 28);
      ctx.fillStyle = "#7a1f3a";
      ctx.beginPath();
      ctx.arc(128, 104, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(126.5, 104, 3, 8);

      ctx.fillStyle = "#ffd6e7";
      ctx.font = "600 14px 'Segoe UI', sans-serif";
      ctx.fillText("MUY PRONTO", 128, 151);
    } else if (opened) {
      ctx.fillStyle = "rgba(20,12,30,.6)";
      ctx.beginPath();
      ctx.arc(220, 44, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffe7b0";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(212, 44);
      ctx.lineTo(218, 50);
      ctx.lineTo(229, 37);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = world.maxAnisotropy;
    return texture;
  }

  function createStarGeometry(outer, inner, depth) {
    const shape = new THREE.Shape();
    const points = 10;
    for (let i = 0; i < points; i++) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = (i / points) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false });
  }

  /* ---------- Construcción del escenario ---------- */
  function buildSky(scene) {
    const geometry = new THREE.SphereGeometry(92, 32, 24);
    const material = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x0a0d2a) },
        bottomColor: { value: new THREE.Color(0x6b3053) },
        offset: { value: 14 },
        exponent: { value: 0.82 }
      },
      vertexShader:
        "varying vec3 vWorldPosition;" +
        "void main() {" +
        "  vec4 worldPosition = modelMatrix * vec4(position, 1.0);" +
        "  vWorldPosition = worldPosition.xyz;" +
        "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);" +
        "}",
      fragmentShader:
        "uniform vec3 topColor;" +
        "uniform vec3 bottomColor;" +
        "uniform float offset;" +
        "uniform float exponent;" +
        "varying vec3 vWorldPosition;" +
        "void main() {" +
        "  float h = normalize(vWorldPosition + offset).y;" +
        "  gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);" +
        "}"
    });

    const sky = new THREE.Mesh(geometry, material);
    scene.add(sky);
  }

  function buildLights(scene) {
    scene.add(new THREE.HemisphereLight(0xffd9ec, 0x241a38, 0.6));
    scene.add(new THREE.AmbientLight(0x5c3b6b, 0.2));

    const moonLight = new THREE.DirectionalLight(0xcfe0ff, 0.9);
    moonLight.position.set(-16, 24, 18);
    moonLight.castShadow = true;
    const shadowSize = isMobile ? 1024 : 2048;
    moonLight.shadow.mapSize.set(shadowSize, shadowSize);
    moonLight.shadow.camera.near = 1;
    moonLight.shadow.camera.far = 80;
    moonLight.shadow.camera.left = -26;
    moonLight.shadow.camera.right = 26;
    moonLight.shadow.camera.top = 28;
    moonLight.shadow.camera.bottom = -16;
    moonLight.shadow.bias = -0.0005;
    scene.add(moonLight);
    scene.add(moonLight.target);

    const warm = new THREE.PointLight(0xffb26b, 0.5, 26, 2);
    warm.position.set(0, 5, 10);
    scene.add(warm);

    const porch = new THREE.PointLight(0xffa85c, 0.75, 13, 2);
    porch.position.set(0, 2.4, 5.6);
    scene.add(porch);

    const rim = new THREE.PointLight(0xff9ec7, 0.38, 34, 2);
    rim.position.set(-12, 9, -8);
    scene.add(rim);
  }

  function buildGround(scene) {
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0xd8cae2,
      roughness: 0.95,
      metalness: 0.02
    });

    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 64), groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.03;
    ground.receiveShadow = true;
    scene.add(ground);

    const path = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 9),
      new THREE.MeshStandardMaterial({ color: 0xc9b9d8, roughness: 0.97 })
    );
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.005, 7.4);
    path.receiveShadow = true;
    scene.add(path);
  }

  function buildStars(scene) {
    const count = isMobile ? 520 : 900;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = rand(0, Math.PI * 2);
      const phi = rand(0, Math.PI * 0.53);
      const radius = rand(46, 80);
      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.cos(phi) * radius;
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xfff4dc,
      size: 0.34,
      map: world.glowTexture,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
      fog: false
    });

    world.stars = new THREE.Points(geometry, material);
    scene.add(world.stars);
  }

  function buildMoon(scene) {
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff3d0, fog: false })
    );
    moon.position.set(20, 22, -38);
    scene.add(moon);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: world.glowTexture,
        color: 0xffe9b8,
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      })
    );
    glow.scale.set(21, 21, 1);
    glow.position.copy(moon.position);
    scene.add(glow);
  }

  function buildSnow(scene) {
    const count = isMobile ? 760 : 1500;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = rand(-20, 20);
      positions[i * 3 + 1] = rand(0, 22);
      positions[i * 3 + 2] = rand(-12, 15);
      speeds[i] = rand(0.6, 2.3);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.17,
      map: world.glowTexture,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });

    world.snow = new THREE.Points(geometry, material);
    world.snowSpeeds = speeds;
    scene.add(world.snow);
  }

  function buildHearts(scene) {
    const count = isMobile ? 10 : 18;

    for (let i = 0; i < count; i++) {
      const material = new THREE.SpriteMaterial({
        map: world.heartTexture,
        color: 0xffb7d4,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      const sprite = new THREE.Sprite(material);
      sprite.position.set(rand(-16, 16), rand(0.5, 14), rand(-8, 10));
      sprite.scale.setScalar(rand(0.34, 0.74));
      sprite.userData = {
        speed: rand(0.16, 0.52),
        sway: rand(0, Math.PI * 2),
        swaySpeed: rand(0.3, 0.8),
        baseOpacity: rand(0.25, 0.55)
      };

      world.hearts.push(sprite);
      scene.add(sprite);
    }
  }

  function buildSnowMounds(scene) {
    const material = new THREE.MeshStandardMaterial({ color: 0xf7effa, roughness: 0.95 });
    const geometry = new THREE.SphereGeometry(1, 18, 12);
    const data = [
      [-8.2, 5.2, 2.6, 1.2],
      [8.4, 5.8, 2.4, 1.15],
      [0, 8.8, 3.2, 1.3],
      [-11.5, -2.5, 2.2, 1.0],
      [11.8, -3.2, 2.4, 1.05],
      [-3.5, 9.5, 1.8, 0.9]
    ];

    data.forEach((item) => {
      const mound = new THREE.Mesh(geometry, material);
      mound.scale.set(item[2], 0.32, item[3]);
      mound.position.set(item[0], 0.12, item[1]);
      mound.receiveShadow = true;
      mound.castShadow = true;
      scene.add(mound);
    });
  }

  function buildGroundSparkles(scene) {
    const count = isMobile ? 90 : 170;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = rand(-15, 15);
      positions[i * 3 + 1] = rand(0.05, 0.7);
      positions[i * 3 + 2] = rand(-7, 13);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xffe7b0,
      size: 0.15,
      map: world.glowTexture,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });

    world.sparkles = new THREE.Points(geometry, material);
    scene.add(world.sparkles);
  }

  function createTree(scene, x, z, scale) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.scale.setScalar(scale);
    group.rotation.y = rand(0, Math.PI * 2);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.34, 1.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x5a3a2f, roughness: 0.9 })
    );
    trunk.position.y = 0.75;
    trunk.castShadow = true;
    group.add(trunk);

    const greenMaterial = new THREE.MeshStandardMaterial({ color: 0x1f5a44, roughness: 0.85 });
    const snowMaterial = new THREE.MeshStandardMaterial({ color: 0xf3e4ef, roughness: 0.92 });
    const layers = [
      { radius: 1.7, height: 2.4, y: 2.0 },
      { radius: 1.35, height: 2.1, y: 3.4 },
      { radius: 1.0, height: 1.9, y: 4.7 }
    ];

    layers.forEach((layer) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(layer.radius, layer.height, 18),
        greenMaterial
      );
      cone.position.y = layer.y;
      cone.castShadow = true;
      cone.receiveShadow = true;
      group.add(cone);

      const snow = new THREE.Mesh(
        new THREE.ConeGeometry(layer.radius * 0.72, layer.height * 0.34, 18),
        snowMaterial
      );
      snow.position.y = layer.y + layer.height * 0.32;
      snow.castShadow = true;
      group.add(snow);

      for (let i = 0; i < 5; i++) {
        const angle = rand(0, Math.PI * 2);
        const radius = layer.radius * rand(0.35, 0.72);
        const ornament = new THREE.Mesh(
          new THREE.SphereGeometry(0.09, 8, 8),
          world.ornamentMats[Math.floor(rand(0, world.ornamentMats.length))]
        );
        ornament.position.set(
          Math.cos(angle) * radius,
          layer.y + rand(-layer.height * 0.28, layer.height * 0.24),
          Math.sin(angle) * radius
        );
        ornament.scale.setScalar(rand(0.8, 1.5));
        group.add(ornament);
      }
    });

    const star = new THREE.Mesh(
      createStarGeometry(0.44, 0.19, 0.12),
      new THREE.MeshStandardMaterial({
        color: 0xffd166,
        emissive: 0xffb03a,
        emissiveIntensity: 1.3,
        metalness: 0.6,
        roughness: 0.3
      })
    );
    star.position.y = 6.25;
    star.castShadow = true;
    group.add(star);

    scene.add(group);
  }

  function buildTrees(scene) {
    world.ornamentMats = [
      new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb03a, emissiveIntensity: 0.6, roughness: 0.35, metalness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0xe8556d, emissive: 0xc73b5a, emissiveIntensity: 0.5, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0xffd6e7, emissive: 0xff9ec7, emissiveIntensity: 0.5, roughness: 0.4 })
    ];

    const positions = [
      [-9, 2, 1.15],
      [-10.5, -4, 0.9],
      [9, 1.5, 1.05],
      [10.5, -5, 0.85],
      [-5, -9, 0.95],
      [5.5, -9.5, 0.8],
      [12.5, 4, 0.7],
      [-12.5, 5, 0.65]
    ];

    positions.forEach((item) => createTree(scene, item[0], item[1], item[2]));
  }

  function createGift(x, z, size, boxColor, ribbonColor, rotation) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotation;

    const box = new THREE.Mesh(
      new THREE.BoxGeometry(size, size * 0.82, size),
      new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.62, metalness: 0.05 })
    );
    box.position.y = size * 0.41;
    box.castShadow = true;
    box.receiveShadow = true;
    group.add(box);

    const ribbonMaterial = new THREE.MeshStandardMaterial({
      color: ribbonColor,
      roughness: 0.38,
      metalness: 0.28,
      emissive: ribbonColor,
      emissiveIntensity: 0.12
    });

    const ribbonA = new THREE.Mesh(new THREE.BoxGeometry(size * 0.16, size * 0.84, size * 1.03), ribbonMaterial);
    ribbonA.position.y = size * 0.41;
    ribbonA.castShadow = true;
    group.add(ribbonA);

    const ribbonB = new THREE.Mesh(new THREE.BoxGeometry(size * 1.03, size * 0.84, size * 0.16), ribbonMaterial);
    ribbonB.position.y = size * 0.41;
    ribbonB.castShadow = true;
    group.add(ribbonB);

    const bow = new THREE.Mesh(new THREE.SphereGeometry(size * 0.14, 10, 8), ribbonMaterial);
    bow.scale.set(1.5, 0.7, 1);
    bow.position.y = size * 0.86;
    bow.castShadow = true;
    group.add(bow);

    world.scene.add(group);
  }

  function buildGifts(scene) {
    createGift(4.2, 6.3, 0.9, 0xc73b5a, 0xf7c873, 0.3);
    createGift(5.5, 6.9, 0.7, 0xff9ec7, 0xfff6ec, -0.2);
    createGift(3.4, 7.2, 0.6, 0x2f6b52, 0xf7c873, 0.5);
    createGift(-4.6, 6.6, 0.8, 0xffd6e7, 0xc73b5a, -0.3);
    createGift(-5.6, 7.2, 0.55, 0xf7c873, 0x8e2340, 0.2);
    createGift(6.4, 5.8, 0.5, 0x8e2340, 0xffd6e7, 0.8);
    void scene;
  }

  function buildSnowman(scene) {
    const group = new THREE.Group();
    group.position.set(-7.8, 0, 6.8);

    const snowMaterial = new THREE.MeshStandardMaterial({ color: 0xf3e4ef, roughness: 0.9 });
    const spheres = [
      { radius: 0.9, y: 0.9 },
      { radius: 0.66, y: 1.95 },
      { radius: 0.46, y: 2.78 }
    ];

    spheres.forEach((item) => {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(item.radius, 20, 16), snowMaterial);
      sphere.position.y = item.y;
      sphere.castShadow = true;
      sphere.receiveShadow = true;
      group.add(sphere);
    });

    const coalMaterial = new THREE.MeshStandardMaterial({ color: 0x24101c, roughness: 0.7 });
    const eyeA = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), coalMaterial);
    eyeA.position.set(-0.16, 2.9, 0.42);
    group.add(eyeA);

    const eyeB = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), coalMaterial);
    eyeB.position.set(0.16, 2.9, 0.42);
    group.add(eyeB);

    const carrot = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.38, 10),
      new THREE.MeshStandardMaterial({ color: 0xe8833f, roughness: 0.7 })
    );
    carrot.position.set(0, 2.74, 0.48);
    carrot.rotation.x = Math.PI / 2;
    group.add(carrot);

    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.09, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0xc73b5a, roughness: 0.75 })
    );
    scarf.position.set(0, 2.38, 0);
    scarf.rotation.x = Math.PI / 2;
    group.add(scarf);

    const hat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.32, 0.42, 14),
      new THREE.MeshStandardMaterial({ color: 0x24101c, roughness: 0.7 })
    );
    hat.position.set(0, 3.22, 0);
    group.add(hat);

    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.06, 16),
      new THREE.MeshStandardMaterial({ color: 0x24101c, roughness: 0.7 })
    );
    brim.position.set(0, 3.02, 0);
    group.add(brim);

    scene.add(group);
  }

  function addWindow(parent, x, y, z, rotationY, width, height) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotationY;

    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ color: 0xf2a94f })
    );
    pane.position.z = 0.01;
    group.add(pane);

    const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x5a2438, roughness: 0.6, metalness: 0.2 });
    const vertical = new THREE.Mesh(new THREE.BoxGeometry(0.08, height + 0.16, 0.08), frameMaterial);
    vertical.position.z = 0.07;
    group.add(vertical);

    const horizontal = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.08, 0.08), frameMaterial);
    horizontal.position.z = 0.07;
    group.add(horizontal);

    const borderTop = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.1, 0.1), frameMaterial);
    borderTop.position.set(0, height / 2 + 0.07, 0.07);
    group.add(borderTop);

    const borderBottom = borderTop.clone();
    borderBottom.position.y = -height / 2 - 0.07;
    group.add(borderBottom);

    const borderLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, height + 0.24, 0.1), frameMaterial);
    borderLeft.position.set(-width / 2 - 0.07, 0, 0.07);
    group.add(borderLeft);

    const borderRight = borderLeft.clone();
    borderRight.position.x = width / 2 + 0.07;
    group.add(borderRight);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: world.glowTexture,
        color: 0xffb26b,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    glow.scale.set(width * 2.6, height * 2.6, 1);
    glow.position.z = 0.12;
    group.add(glow);

    parent.add(group);
  }

  function addStringLights(parent) {
    const colors = [0xffd98e, 0xff9ec7, 0xc73b5a, 0x9be0b5];
    const materials = colors.map((color) => new THREE.MeshBasicMaterial({ color }));

    for (let i = 0; i < 19; i++) {
      const t = i / 18;
      const x = -7 + 14 * t;
      const y = 7.08 - Math.sin(t * Math.PI) * 0.22;
      const z = 4.62;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), materials[i % materials.length]);
      bulb.position.set(x, y, z);
      bulb.userData.phase = i * 0.7;
      parent.add(bulb);
      world.bulbs.push(bulb);
    }
  }

  function addDoors(house) {
    const doorWidth = 1.24;
    const doorHeight = 0.94;
    const gapX = 0.2;
    const gapY = 0.2;
    const columns = 6;
    const stepX = doorWidth + gapX;
    const stepY = doorHeight + gapY;
    const gridWidth = columns * doorWidth + (columns - 1) * gapX;
    const startX = -gridWidth / 2 + doorWidth / 2;
    const topY = 6.25;

    const frameGeometry = new THREE.BoxGeometry(doorWidth + 0.14, doorHeight + 0.14, 0.06);
    const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x5a2438, roughness: 0.5, metalness: 0.4 });
    const cavityMaterial = new THREE.MeshBasicMaterial({ map: world.cavityTexture });
    const doorGeometry = new THREE.BoxGeometry(doorWidth, doorHeight, 0.07);
    const hitGeometry = new THREE.PlaneGeometry(doorWidth * 1.12, doorHeight * 1.2);
    const cavityGeometry = new THREE.PlaneGeometry(doorWidth - 0.06, doorHeight - 0.06);

    for (let day = 1; day <= 24; day++) {
      const column = (day - 1) % columns;
      const row = Math.floor((day - 1) / columns);
      const x = startX + column * stepX;
      const y = topY - row * stepY;
      const locked = !isUnlocked(day);

      const group = new THREE.Group();
      group.position.set(x, y, 4.0);

      const frame = new THREE.Mesh(frameGeometry, frameMaterial);
      frame.position.z = 0.02;
      frame.castShadow = true;
      frame.receiveShadow = true;
      group.add(frame);

      const cavity = new THREE.Mesh(cavityGeometry, cavityMaterial);
      cavity.position.z = 0.06;
      group.add(cavity);

      const heartMaterial = new THREE.SpriteMaterial({
        map: world.heartTexture,
        color: 0xffffff,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const heart = new THREE.Sprite(heartMaterial);
      heart.position.set(0, 0.02, 0.068);
      heart.scale.set(0.42, 0.42, 1);
      group.add(heart);

      const pivot = new THREE.Group();
      pivot.position.set(-doorWidth / 2, 0, 0.11);

      const doorMaterial = new THREE.MeshStandardMaterial({
        map: makeDoorTexture(day, locked, state.opened.has(day)),
        roughness: 0.6,
        metalness: 0.15,
        emissive: 0xf7c873,
        emissiveIntensity: 0
      });
      const doorMesh = new THREE.Mesh(doorGeometry, doorMaterial);
      doorMesh.position.x = doorWidth / 2;
      doorMesh.castShadow = true;
      pivot.add(doorMesh);
      group.add(pivot);

      const hitMaterial = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        colorWrite: false
      });
      const hit = new THREE.Mesh(hitGeometry, hitMaterial);
      hit.position.z = 0.15;
      hit.userData.day = day;
      group.add(hit);

      house.add(group);

      world.doors.push({
        day: day,
        group: group,
        pivot: pivot,
        doorMesh: doorMesh,
        doorMat: doorMaterial,
        heart: heart,
        cavity: cavity,
        hit: hit,
        baseX: x,
        baseY: y,
        locked: locked,
        targetOpen: 0,
        currentOpen: 0,
        hovered: false,
        shake: 0
      });
      world.doorMeshes.push(hit);
    }
  }

  function buildHouse(scene) {
    const house = new THREE.Group();
    scene.add(house);

    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xe6c8d6, roughness: 0.9, metalness: 0.02 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(12, 7, 8), bodyMaterial);
    body.position.y = 3.5;
    body.castShadow = true;
    body.receiveShadow = true;
    house.add(body);

    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0xb9a6c4, roughness: 0.92 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.6, 8.6), baseMaterial);
    base.position.y = 0.3;
    base.receiveShadow = true;
    house.add(base);

    const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x6f2538, roughness: 0.74, metalness: 0.05 });
    const snowMaterial = new THREE.MeshStandardMaterial({ color: 0xf3e4ef, roughness: 0.92 });
    const roofHalf = 7.2;
    const roofRise = 4;
    const roofLength = Math.sqrt(roofHalf * roofHalf + roofRise * roofRise);
    const roofAngle = Math.atan2(roofRise, roofHalf);

    [-1, 1].forEach((side) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(roofLength, 0.42, 9.8), roofMaterial);
      panel.position.set(side * (roofHalf / 2), 7 + roofRise / 2, 0);
      panel.rotation.z = -side * roofAngle;
      panel.castShadow = true;
      panel.receiveShadow = true;
      house.add(panel);

      const snow = new THREE.Mesh(new THREE.BoxGeometry(roofLength * 0.985, 0.16, 9.9), snowMaterial);
      snow.position.set(side * (roofHalf / 2), 7 + roofRise / 2 + 0.28, 0);
      snow.rotation.z = -side * roofAngle;
      snow.castShadow = true;
      house.add(snow);
    });

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 9.9), snowMaterial);
    ridge.position.set(0, 11.15, 0);
    house.add(ridge);

    const brickMaterial = new THREE.MeshStandardMaterial({ color: 0x6d2f3a, roughness: 0.9 });
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.2, 1.2), brickMaterial);
    chimney.position.set(4.2, 9.4, -1.4);
    chimney.castShadow = true;
    chimney.receiveShadow = true;
    house.add(chimney);

    const chimneySnow = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.3, 1.45), snowMaterial);
    chimneySnow.position.set(4.2, 11.1, -1.4);
    house.add(chimneySnow);

    addWindow(house, -6.01, 4.7, 0, -Math.PI / 2, 1.5, 1.7);
    addWindow(house, 6.01, 4.7, 0, Math.PI / 2, 1.5, 1.7);
    addWindow(house, -5.0, 5.85, 4.01, 0, 0.78, 1.0);
    addWindow(house, 5.0, 5.85, 4.01, 0, 0.78, 1.0);

    const frontDoorMaterial = new THREE.MeshStandardMaterial({ color: 0x6b1f34, roughness: 0.55, metalness: 0.12 });
    const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.05, 0.14), frontDoorMaterial);
    frontDoor.position.set(0, 1.05, 4.06);
    frontDoor.castShadow = true;
    house.add(frontDoor);

    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xf7c873, metalness: 0.8, roughness: 0.25, emissive: 0xf7c873, emissiveIntensity: 0.25 })
    );
    knob.position.set(0.45, 1.05, 4.16);
    house.add(knob);

    for (let i = 0; i < 3; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 0.7 + i * 0.22), baseMaterial);
      step.position.set(0, 0.09 + i * 0.18, 4.65 + i * 0.12);
      step.receiveShadow = true;
      house.add(step);
    }

    const wreath = new THREE.Mesh(
      new THREE.TorusGeometry(0.33, 0.1, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0x1f5a44, roughness: 0.8 })
    );
    wreath.position.set(0, 1.55, 4.15);
    house.add(wreath);

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const berry = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xc73b5a, emissive: 0x8e2340, emissiveIntensity: 0.3 })
      );
      berry.position.set(Math.cos(angle) * 0.33, 1.55 + Math.sin(angle) * 0.33, 4.2);
      house.add(berry);
    }

    const porchGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: world.glowTexture,
        color: 0xffb26b,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    porchGlow.position.set(0, 2.4, 4.4);
    porchGlow.scale.set(3.4, 3.4, 1);
    house.add(porchGlow);

    addDoors(house);
    addStringLights(house);
    return house;
  }

  /* ---------- Estado visual de las puertas ---------- */
  function getDoor(day) {
    for (let i = 0; i < world.doors.length; i++) {
      if (world.doors[i].day === day) return world.doors[i];
    }
    return null;
  }

  function refreshDoorTexture(door) {
    const locked = !isUnlocked(door.day);
    const previous = door.doorMat.map;
    door.locked = locked;
    door.doorMat.map = makeDoorTexture(door.day, locked, state.opened.has(door.day));
    door.doorMat.needsUpdate = true;
    if (previous) previous.dispose();
    door.heart.visible = !locked;
  }

  function refreshAllDoors() {
    world.doors.forEach(refreshDoorTexture);
  }

  /* ---------- Cámara y escena ---------- */
  function updateBaseCamera() {
    if (!world.camera) return;
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    let fov = 46;
    let z = 20;
    let y = 7.4;

    if (aspect < 0.6) {
      fov = 58;
      z = 33;
      y = 7.8;
    } else if (aspect < 0.8) {
      fov = 54;
      z = 27;
      y = 7.6;
    } else if (aspect < 1.0) {
      fov = 50;
      z = 23.5;
      y = 7.5;
    } else if (aspect < 1.35) {
      fov = 47;
      z = 21;
      y = 7.4;
    }

    world.camera.fov = fov;
    world.camera.updateProjectionMatrix();
    world.basePos.set(0, y, z);
    world.baseLook.set(0, aspect < 0.8 ? 5.25 : 5.05, 0);
  }

  function onResize() {
    if (!world.renderer || !world.camera) return;
    world.camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    updateBaseCamera();
    world.renderer.setSize(window.innerWidth, window.innerHeight);
    world.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.8));
  }

  function initScene() {
    if (!THREE) {
      showToast("No se pudo cargar Three.js. Revisa assets/libs/three.min.js.", 6000);
      if (dom.hint) dom.hint.textContent = "El escenario 3D no está disponible.";
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch (error) {
      showToast("Tu navegador no pudo iniciar WebGL. Prueba con Chrome, Edge o Safari actualizado.", 6000);
      return;
    }

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.8));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.84;
    dom.scene.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0718);
    scene.fog = new THREE.FogExp2(0x1b1028, 0.0085);

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 220);

    world.scene = scene;
    world.camera = camera;
    world.renderer = renderer;
    world.maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    world.glowTexture = createRadialTexture(64);
    world.heartTexture = createHeartTexture();
    world.cavityTexture = createCavityTexture();
    world.goalPos = new THREE.Vector3();
    world.goalLook = new THREE.Vector3();
    world.currentLook = new THREE.Vector3(0, 4.8, 0);
    world.tmpVec = new THREE.Vector3();
    world.basePos = new THREE.Vector3();
    world.baseLook = new THREE.Vector3();
    raycaster = new THREE.Raycaster();

    buildSky(scene);
    buildLights(scene);
    buildGround(scene);
    buildStars(scene);
    buildMoon(scene);
    buildTrees(scene);
    buildGifts(scene);
    buildSnowman(scene);
    buildSnowMounds(scene);
    buildGroundSparkles(scene);
    buildHouse(scene);
    buildSnow(scene);
    buildHearts(scene);

    updateBaseCamera();
    camera.position.set(0, 9.5, world.basePos.z + 13);
    camera.lookAt(world.currentLook);
    refreshAllDoors();

    renderer.domElement.addEventListener("pointermove", onPointerMove, { passive: true });
    renderer.domElement.addEventListener("pointerleave", onPointerLeave, { passive: true });
    renderer.domElement.addEventListener("click", onCanvasClick);
    window.addEventListener("resize", onResize, { passive: true });

    world.clock = new THREE.Clock();
    animate();
  }

  function updateCamera(dt, time) {
    if (!world.camera) return;

    if (state.introActive) {
      world.goalPos.set(0, 9.5, world.basePos.z + 13);
      world.goalLook.set(0, 4.8, 0);
    } else if (state.activeDoor) {
      state.activeDoor.group.getWorldPosition(world.tmpVec);
      const portrait = window.innerWidth / Math.max(1, window.innerHeight) < 0.8;
      const distance = portrait ? 14.5 : 11.5;
      world.goalPos.set(
        world.tmpVec.x * 0.55,
        world.tmpVec.y + 1.0,
        world.tmpVec.z + distance
      );
      world.goalLook.set(world.tmpVec.x, world.tmpVec.y - 0.12, world.tmpVec.z);
    } else {
      const pointer = state.pointer;
      world.goalPos.set(
        world.basePos.x + Math.sin(time * 0.12) * 1.1 + pointer.x * 1.3,
        world.basePos.y + Math.sin(time * 0.17) * 0.22 - pointer.y * 0.5,
        world.basePos.z + Math.cos(time * 0.09) * 0.7
      );
      world.goalLook.set(
        world.baseLook.x,
        world.baseLook.y + Math.sin(time * 0.1) * 0.08,
        world.baseLook.z
      );
    }

    const smooth = 1 - Math.pow(0.0015, dt);
    world.camera.position.lerp(world.goalPos, smooth);
    world.currentLook.lerp(world.goalLook, smooth);
    world.camera.lookAt(world.currentLook);
  }

  function updateDoors(dt, time) {
    for (let i = 0; i < world.doors.length; i++) {
      const door = world.doors[i];
      door.currentOpen += (door.targetOpen - door.currentOpen) * Math.min(1, dt * 5.5);
      const progress = easeOutCubic(clamp(door.currentOpen, 0, 1));
      door.pivot.rotation.y = -2.05 * progress;

      const hovered = door === state.hoveredDoor && !door.locked;
      const scaleTarget = hovered ? 1.055 : 1;
      const nextScale = lerp(door.group.scale.x, scaleTarget, Math.min(1, dt * 10));
      door.group.scale.setScalar(nextScale);

      const emissiveTarget = hovered ? 0.35 : 0;
      door.doorMat.emissiveIntensity = lerp(door.doorMat.emissiveIntensity, emissiveTarget, Math.min(1, dt * 10));
      door.heart.material.opacity = 0.55 + Math.sin(time * 2 + door.day) * 0.18;

      if (door.shake > 0) {
        door.shake = Math.max(0, door.shake - dt * 2.5);
        door.group.position.x = door.baseX + Math.sin(time * 55) * 0.06 * door.shake;
      } else if (door.group.position.x !== door.baseX) {
        door.group.position.x = door.baseX;
      }
    }
  }

  function updateSnow(dt, time) {
    if (!world.snow) return;
    const positions = world.snow.geometry.attributes.position.array;

    for (let i = 0; i < world.snowSpeeds.length; i++) {
      positions[i * 3 + 1] -= world.snowSpeeds[i] * dt;
      positions[i * 3] += Math.sin(time * 0.7 + i * 0.5) * 0.12 * dt;

      if (positions[i * 3 + 1] < -0.5) {
        positions[i * 3 + 1] = 22;
        positions[i * 3] = rand(-20, 20);
        positions[i * 3 + 2] = rand(-12, 15);
      }
    }

    world.snow.geometry.attributes.position.needsUpdate = true;
  }

  function updateHearts(dt, time) {
    for (let i = 0; i < world.hearts.length; i++) {
      const sprite = world.hearts[i];
      const data = sprite.userData;
      sprite.position.y += data.speed * dt;
      sprite.position.x += Math.sin(time * data.swaySpeed + data.sway) * 0.15 * dt;

      if (sprite.position.y > 16) {
        sprite.position.y = 0.5;
        sprite.position.x = rand(-16, 16);
        sprite.position.z = rand(-8, 10);
      }

      sprite.material.opacity = data.baseOpacity * (0.65 + Math.sin(time * 1.2 + data.sway) * 0.35);
    }
  }

  function updateDecor(time, dt) {
    if (world.stars) {
      world.stars.rotation.y += dt * 0.004;
      world.stars.material.opacity = 0.7 + Math.sin(time * 0.8) * 0.16;
    }

    if (world.sparkles) {
      world.sparkles.material.opacity = 0.35 + Math.sin(time * 1.5) * 0.2;
    }

    for (let i = 0; i < world.ornamentMats.length; i++) {
      world.ornamentMats[i].emissiveIntensity = 0.45 + Math.sin(time * 2 + i) * 0.22;
    }

    for (let i = 0; i < world.bulbs.length; i++) {
      const bulb = world.bulbs[i];
      const scale = 0.85 + Math.sin(time * 3 + bulb.userData.phase) * 0.16;
      bulb.scale.setScalar(scale);
    }
  }

  function animate() {
    if (!world.renderer) return;
    window.requestAnimationFrame(animate);
    const dt = Math.min(world.clock.getDelta(), 0.05);
    const time = world.clock.elapsedTime;

    updateCamera(dt, time);
    updateDoors(dt, time);
    updateSnow(dt, time);
    updateHearts(dt, time);
    updateDecor(time, dt);

    world.renderer.render(world.scene, world.camera);
  }

  /* ---------- Interacción con las puertas ---------- */
  function hideTooltip() {
    if (dom.tooltip) dom.tooltip.classList.remove("is-visible");
  }

  function showTooltip(door) {
    if (!dom.tooltip || isCoarse) return;
    dom.tooltip.innerHTML = door.locked
      ? "Día <strong>" + door.day + "</strong> · <em>" + unlockText(door.day) + "</em>"
      : "Día <strong>" + door.day + "</strong> · <em>Toca para abrir</em>";
    dom.tooltip.style.left = state.pointerClient.x + "px";
    dom.tooltip.style.top = state.pointerClient.y + "px";
    dom.tooltip.classList.add("is-visible");
  }

  function setHoveredDoor(door) {
    if (state.hoveredDoor === door) return;
    if (state.hoveredDoor) state.hoveredDoor.hovered = false;
    state.hoveredDoor = door;
    if (door) door.hovered = true;

    if (world.renderer) {
      if (door) {
        world.renderer.domElement.style.cursor = door.locked ? "not-allowed" : "pointer";
      } else {
        world.renderer.domElement.style.cursor = "";
      }
    }
  }

  function updateHover(x, y) {
    if (!raycaster || !world.camera) return;
    raycaster.setFromCamera({ x: x, y: y }, world.camera);
    const hits = raycaster.intersectObjects(world.doorMeshes, false);

    if (hits.length === 0) {
      setHoveredDoor(null);
      hideTooltip();
      return;
    }

    const door = getDoor(hits[0].object.userData.day);
    if (!door) {
      setHoveredDoor(null);
      hideTooltip();
      return;
    }

    setHoveredDoor(door);
    if (isCoarse) hideTooltip();
    else showTooltip(door);
  }

  function onPointerMove(event) {
    if (!world.renderer || state.introActive || state.modalOpen) return;
    const rect = world.renderer.domElement.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    state.pointer.x = x;
    state.pointer.y = y;
    state.pointerClient.x = event.clientX;
    state.pointerClient.y = event.clientY;
    updateHover(x, y);
  }

  function onPointerLeave() {
    state.pointer.x = 0;
    state.pointer.y = 0;
    setHoveredDoor(null);
    hideTooltip();
  }

  function onCanvasClick(event) {
    if (!raycaster || state.introActive || state.modalOpen) return;
    const rect = world.renderer.domElement.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera({ x: x, y: y }, world.camera);
    const hits = raycaster.intersectObjects(world.doorMeshes, false);

    if (hits.length === 0) return;

    const door = getDoor(hits[0].object.userData.day);
    if (!door) return;

    if (door.locked) {
      door.shake = 1;
      showToast("Esta puerta se abre el " + door.day + " de diciembre. Mientras tanto, imagina el abrazo que te debo. ❤");
      return;
    }

    openDoor(door);
  }

  /* ---------- Utilidades de sorpresas ---------- */
  const ICON_PLAY =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const ICON_PAUSE =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';

  function clearSurpriseTimers() {
    state.surpriseTimers.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    state.surpriseTimers = [];
  }

  function createImage(src, alt, className) {
    const image = document.createElement("img");
    image.src = src || FALLBACK_IMAGE;
    image.alt = alt || "Recuerdo especial";
    image.loading = "lazy";
    image.decoding = "async";
    if (className) image.className = className;
    image.addEventListener(
      "error",
      () => {
        image.src = FALLBACK_IMAGE;
      },
      { once: true }
    );
    return image;
  }

  function renderSurpriseHeader(data) {
    const header = el("div", "surprise-header");
    header.appendChild(el("p", "surprise-eyebrow", data.eyebrow || "Día " + data.day));
    const title = el("h2", "surprise-title", data.title || "Una sorpresa para ti");
    title.id = "modalTitle";
    header.appendChild(title);
    if (data.subtitle) header.appendChild(el("p", "surprise-subtitle", data.subtitle));
    return header;
  }

  function renderLetter(data) {
    const paper = el("div", "letter-paper");
    paper.appendChild(el("div", "letter-flourish", "✦ ✦ ✦"));
    const paragraphs = Array.isArray(data.paragraphs) && data.paragraphs.length ? data.paragraphs : [data.subtitle || ""];
    paragraphs.forEach((paragraph) => {
      paper.appendChild(el("p", "letter-text", paragraph));
    });
    paper.appendChild(el("div", "letter-signature", data.signature || "Con todo mi amor."));
    paper.appendChild(el("div", "wax-seal", "❤"));
    return paper;
  }

  function renderPoem(data) {
    const card = el("div", "poem-card");
    card.appendChild(el("div", "poem-mark", "❝"));

    const linesContainer = el("div", "poem-lines");
    const lines = Array.isArray(data.lines) ? data.lines : [];
    lines.forEach((line, index) => {
      const isBlank = !line || !String(line).trim();
      const lineNode = el("span", isBlank ? "poem-line is-empty" : "poem-line", isBlank ? "" : line);
      lineNode.style.animationDelay = 0.16 + index * 0.075 + "s";
      linesContainer.appendChild(lineNode);
    });
    card.appendChild(linesContainer);

    if (data.signature) card.appendChild(el("p", "poem-signature", data.signature));
    return card;
  }

  function renderPhoto(data) {
    const wrapper = el("div", "photo-wrap");
    const polaroid = el("div", "polaroid");
    polaroid.appendChild(createImage(data.image, data.alt || data.title, ""));
    polaroid.appendChild(el("p", "polaroid-caption", data.caption || ""));
    wrapper.appendChild(polaroid);

    if (data.note) wrapper.appendChild(el("p", "photo-note", data.note));
    return wrapper;
  }

  function renderReasons(data) {
    const list = el("div", "reasons-list");
    const reasons = Array.isArray(data.reasons) ? data.reasons : [];

    reasons.forEach((reason, index) => {
      const item = el("div", "reason-item");
      item.style.animationDelay = 0.1 + index * 0.06 + "s";
      item.appendChild(el("span", "reason-num", String(index + 1)));
      item.appendChild(el("p", "reason-text", reason));
      list.appendChild(item);
    });

    return list;
  }

  function renderCoupon(data) {
    const coupon = el("div", "coupon");
    const inner = el("div", "coupon-inner");

    inner.appendChild(el("p", "coupon-label", "Cupón de amor"));
    inner.appendChild(el("h3", "coupon-title", "Válido para ti, siempre"));
    inner.appendChild(el("p", "coupon-desc", data.description || ""));
    if (data.terms) inner.appendChild(el("p", "coupon-terms", data.terms));
    inner.appendChild(el("div", "coupon-code", data.code || "AMOR"));

    const button = el("button", "coupon-redeem", "Canjear este cupón");
    button.type = "button";

    if (state.redeemed.has(data.day)) {
      coupon.classList.add("is-redeemed");
      button.textContent = "Canjeado ❤";
      button.disabled = true;
    }

    button.addEventListener("click", () => {
      if (state.redeemed.has(data.day)) return;
      state.redeemed.add(data.day);
      writeSet(KEYS.redeemed, state.redeemed);
      coupon.classList.add("is-redeemed");
      button.textContent = "Canjeado ❤";
      button.disabled = true;
      showToast("Cupón guardado. Ahora solo falta que lo canjeemos juntos. ❤");

      const rect = button.getBoundingClientRect();
      Confetti.spawn(26, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      });
    });

    inner.appendChild(button);
    coupon.appendChild(inner);
    coupon.appendChild(el("div", "coupon-stamp", "CANJEADO"));
    return coupon;
  }

  function renderMemory(data) {
    const card = el("div", "memory-card");
    if (data.date) card.appendChild(el("div", "memory-date", data.date));
    card.appendChild(el("p", "memory-text", data.text || ""));

    if (data.image) {
      card.appendChild(createImage(data.image, data.alt || data.title, "memory-image"));
    }

    if (data.note) card.appendChild(el("p", "memory-note", data.note));
    return card;
  }

  function renderSong(data) {
    const card = el("div", "song-card");
    const vinyl = el("div", "vinyl");

    const playButton = el("button", "song-play");
    playButton.type = "button";
    playButton.setAttribute("aria-label", "Reproducir melodía");
    playButton.innerHTML = ICON_PLAY;
    vinyl.appendChild(playButton);
    card.appendChild(vinyl);

    let playing = false;

    function setPlaying(value) {
      playing = value;
      card.classList.toggle("is-playing", value);
      playButton.innerHTML = value ? ICON_PAUSE : ICON_PLAY;
      playButton.setAttribute("aria-label", value ? "Pausar melodía" : "Reproducir melodía");
    }

    playButton.addEventListener("click", () => {
      if (playing) {
        MusicEngine.stopSong();
        setPlaying(false);
        return;
      }

      const success = MusicEngine.playSong(data.melody || "nuestra", () => {
        setPlaying(false);
      });

      if (!success) {
        showToast("Tu navegador no permite reproducir audio en este momento.");
        return;
      }

      setPlaying(true);
    });

    const lyrics = el("div", "song-lyrics");
    const lines = Array.isArray(data.lyrics) ? data.lyrics : [];
    lines.forEach((line) => {
      const isBlank = !line || !String(line).trim();
      lyrics.appendChild(el("span", isBlank ? "is-empty" : "", isBlank ? "" : line));
    });
    card.appendChild(lyrics);

    if (data.note) card.appendChild(el("p", "song-note", data.note));
    return card;
  }

  function renderVideo(data) {
    const wrapper = el("div", "");
    const cinema = el("div", "cinema");
    if (data.vertical) cinema.classList.add("is-vertical");
    cinema.appendChild(el("div", "cinema-holes"));

    if (data.video) {
      const screen = el("div", "cinema-screen");
      const video = document.createElement("video");
      video.src = data.video;
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      if (data.poster) video.poster = data.poster;
      video.style.width = "100%";
      video.style.height = "100%";
      video.style.objectFit = "cover";
      video.style.position = "relative";
      video.style.zIndex = "2";
      video.addEventListener("error", () => {
        video.style.display = "none";
        screen.appendChild(el("p", "cinema-fallback", "Este recuerdo no se pudo reproducir en este navegador. Prueba abrirlo en Chrome, Edge o Safari."));
      });
      screen.appendChild(video);
      cinema.appendChild(screen);
      wrapper.appendChild(cinema);
      if (data.note) wrapper.appendChild(el("p", "cinema-note", data.note));
      return wrapper;
    }

    const screen = el("div", "cinema-screen");
    const frames = Array.isArray(data.frames) && data.frames.length
      ? data.frames
      : [{ text: data.title || "Una dedicatoria para ti", caption: data.subtitle || "" }];

    const frameNodes = frames.map((frame) => {
      const node = el("div", "cinema-frame");
      node.appendChild(el("p", "cinema-frame-text", frame.text || ""));
      if (frame.caption) node.appendChild(el("p", "cinema-frame-caption", frame.caption));
      screen.appendChild(node);
      return node;
    });

    const playButton = el("button", "cinema-play");
    playButton.type = "button";
    playButton.setAttribute("aria-label", "Reproducir dedicatoria");
    playButton.innerHTML = ICON_PLAY;
    screen.appendChild(playButton);
    cinema.appendChild(screen);

    const progress = el("div", "cinema-progress");
    const progressBar = el("div", "cinema-progress-bar");
    progress.appendChild(progressBar);
    cinema.appendChild(progress);

    const controls = el("div", "cinema-controls");
    controls.appendChild(el("span", "cinema-label", "Dedicatoria · Para Jhade"));
    const replayButton = el("button", "cinema-replay", "Volver a ver");
    replayButton.type = "button";
    controls.appendChild(replayButton);
    cinema.appendChild(controls);
    cinema.appendChild(el("div", "cinema-holes"));

    let frameIndex = -1;
    let intervalId = null;

    function showFrame(index) {
      frameNodes.forEach((node, nodeIndex) => {
        node.classList.toggle("is-active", nodeIndex === index);
      });
      progressBar.style.width = ((index + 1) / frameNodes.length) * 100 + "%";
    }

    function playFilm() {
      if (intervalId) {
        window.clearInterval(intervalId);
        intervalId = null;
      }

      cinema.classList.add("is-playing");
      cinema.classList.remove("is-finished");
      frameIndex = 0;
      showFrame(0);

      intervalId = window.setInterval(() => {
        frameIndex += 1;

        if (frameIndex >= frameNodes.length) {
          window.clearInterval(intervalId);
          intervalId = null;
          cinema.classList.remove("is-playing");
          cinema.classList.add("is-finished");
          progressBar.style.width = "100%";
          return;
        }

        showFrame(frameIndex);
      }, 2500);

      state.surpriseTimers.push(intervalId);
    }

    playButton.addEventListener("click", playFilm);
    replayButton.addEventListener("click", playFilm);

    wrapper.appendChild(cinema);
    if (data.note) wrapper.appendChild(el("p", "cinema-note", data.note));
    return wrapper;
  }

  function renderFinale(data) {
    const wrapper = el("div", "finale");
    wrapper.appendChild(el("div", "finale-badge", "24"));
    wrapper.appendChild(el("span", "finale-heart", "❤"));

    const paper = el("div", "letter-paper");
    paper.appendChild(el("div", "letter-flourish", "✦ ✦ ✦"));

    const paragraphs = Array.isArray(data.paragraphs) ? data.paragraphs : [];
    paragraphs.forEach((paragraph) => {
      paper.appendChild(el("p", "letter-text", paragraph));
    });

    paper.appendChild(el("div", "finale-signature", data.signature || "Te amo hoy, mañana y siempre."));
    if (data.ps) paper.appendChild(el("p", "finale-ps", data.ps));
    paper.appendChild(el("div", "wax-seal", "❤"));
    wrapper.appendChild(paper);

    const replay = el("button", "finale-replay", "Repetir la magia ✨");
    replay.type = "button";
    replay.addEventListener("click", () => Confetti.celebrate());
    wrapper.appendChild(replay);

    return wrapper;
  }

  function renderSurpriseBody(data) {
    switch (data.type) {
      case "letter":
        return renderLetter(data);
      case "poem":
        return renderPoem(data);
      case "photo":
        return renderPhoto(data);
      case "reasons":
        return renderReasons(data);
      case "coupon":
        return renderCoupon(data);
      case "memory":
        return renderMemory(data);
      case "song":
        return renderSong(data);
      case "video":
        return renderVideo(data);
      case "finale":
        return renderFinale(data);
      default:
        return renderLetter(data);
    }
  }

  /* ---------- Abrir y cerrar sorpresas ---------- */
  function showSurprise(day) {
    const list = Array.isArray(window.SURPRISES) ? window.SURPRISES : [];
    const data = list.find((item) => item.day === day);

    if (!data) {
      showToast("No encontré la sorpresa de este día.");
      return;
    }

    state.modalOpen = true;
    state.currentSurprise = data;
    clearSurpriseTimers();
    hideToast();

    dom.surpriseContent.innerHTML = "";
    dom.surpriseContent.scrollTop = 0;
    dom.surpriseContent.appendChild(renderSurpriseHeader(data));

    const body = renderSurpriseBody(data);
    if (body) dom.surpriseContent.appendChild(body);

    dom.modal.classList.add("is-open");
    dom.modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    window.setTimeout(() => {
      if (dom.closeModal) dom.closeModal.focus({ preventScroll: true });
    }, 430);

    if (data.type === "finale") {
      const timer = window.setTimeout(() => Confetti.celebrate(), 520);
      state.surpriseTimers.push(timer);
    }
  }

  function openDoor(door) {
    if (!door) return;

    window.clearTimeout(state.openTimer);

    if (state.activeDoor && state.activeDoor !== door) {
      state.activeDoor.targetOpen = 0;
    }

    state.activeDoor = door;
    door.targetOpen = 1;
    door.hovered = false;
    state.hoveredDoor = null;
    hideTooltip();

    if (world.renderer) world.renderer.domElement.style.cursor = "";

    if (!state.opened.has(door.day)) {
      state.opened.add(door.day);
      writeSet(KEYS.opened, state.opened);
      refreshDoorTexture(door);
      updateProgress();
    }

    hideHint();
    showToast("Abriendo el día " + door.day + "... ✨", 1300);

    state.openTimer = window.setTimeout(() => {
      if (state.activeDoor === door && !state.modalOpen) showSurprise(door.day);
    }, prefersReducedMotion ? 80 : 650);
  }

  function closeModal() {
    if (!state.modalOpen) return;

    state.modalOpen = false;
    dom.modal.classList.remove("is-open");
    dom.modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");

    clearSurpriseTimers();
    MusicEngine.stopSong();

    if (state.activeDoor) {
      state.activeDoor.targetOpen = 0;
      state.activeDoor = null;
    }

    state.currentSurprise = null;
    hideTooltip();

    window.setTimeout(() => {
      if (!state.modalOpen) dom.surpriseContent.innerHTML = "";
    }, 430);

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  /* ---------- Introducción ---------- */
  function buildIntroSnow() {
    if (!dom.introSnow) return;
    const count = isMobile ? 26 : 46;

    for (let i = 0; i < count; i++) {
      const flake = document.createElement("span");
      const size = rand(3, 9);
      flake.style.left = rand(0, 100) + "%";
      flake.style.width = size + "px";
      flake.style.height = size + "px";
      flake.style.opacity = String(rand(0.25, 0.8));
      flake.style.animationDuration = rand(7, 16) + "s";
      flake.style.animationDelay = -rand(0, 14) + "s";
      flake.style.setProperty("--drift", rand(-80, 80) + "px");
      dom.introSnow.appendChild(flake);
    }
  }

  function startExperience() {
    if (!state.introActive) return;

    state.introActive = false;
    dom.intro.classList.add("is-hidden");

    window.setTimeout(() => {
      dom.intro.style.display = "none";
    }, 950);

    if (state.musicWanted && !MusicEngine.isBackgroundPlaying()) {
      const success = MusicEngine.toggleBackground(true);
      if (!success) {
        showToast("No se pudo iniciar la música. Puedes activarla con el botón de nota musical.");
      }
    }

    const rect = dom.startBtn.getBoundingClientRect();
    Confetti.spawn(18, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    });

    showToast("Toca las puertas iluminadas. Cada una guarda algo para ti. ❤", 4600);

    if (!state.testMode && !isUnlocked(1)) {
      window.setTimeout(() => {
        showToast("El calendario se desbloquea el 1 de diciembre. Activa el modo prueba para verlo completo.", 5600);
      }, 5200);
    }
  }

  function unlockMusicOnce() {
    if (state.musicWanted && !MusicEngine.isBackgroundPlaying()) {
      MusicEngine.toggleBackground(true);
    }
  }

  /* ---------- Eventos de interfaz ---------- */
  function trapFocus(event) {
    if (event.key !== "Tab" || !state.modalOpen) return;

    const focusable = dom.modal.querySelectorAll(
      'button:not([disabled]), [href], input, select, textarea, video, [tabindex]:not([tabindex="-1"])'
    );

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function bindUI() {
    dom.startBtn.addEventListener("click", startExperience);

    dom.musicBtn.addEventListener("click", () => {
      const enabled = MusicEngine.toggleBackground();
      if (!enabled) {
        showToast("No se pudo activar la música. Revisa el audio de tu navegador.");
        return;
      }
      showToast(enabled ? "Música navideña activada 🎵" : "Música en pausa", 1800);
    });

    dom.testBtn.addEventListener("click", () => {
      state.testMode = !state.testMode;
      writeBool(KEYS.test, state.testMode);
      dom.testBtn.setAttribute("aria-pressed", String(state.testMode));
      refreshAllDoors();
      showToast(
        state.testMode
          ? "Modo prueba activado ✨"
          : "Modo prueba desactivado: vuelve el calendario real.",
        3400
      );
    });

    dom.resetBtn.addEventListener("click", () => {
      const confirmed = window.confirm(
        "¿Quieres reiniciar el calendario? Se borrarán las sorpresas abiertas y los cupones canjeados."
      );
      if (!confirmed) return;

      state.opened.clear();
      state.redeemed.clear();
      writeSet(KEYS.opened, state.opened);
      writeSet(KEYS.redeemed, state.redeemed);
      refreshAllDoors();
      updateProgress();
      if (state.modalOpen) closeModal();
      showToast("Calendario reiniciado. Todo listo para volver a empezar. ❤");
    });

    dom.closeModal.addEventListener("click", closeModal);

    dom.modal.addEventListener("click", (event) => {
      if (event.target && event.target.getAttribute("data-close") === "true") {
        closeModal();
      }
    });

    dom.modal.addEventListener("keydown", trapFocus);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && state.modalOpen) {
        closeModal();
      }
    });

    document.addEventListener("pointerdown", unlockMusicOnce, { once: true, passive: true });
    document.addEventListener("keydown", unlockMusicOnce, { once: true });
  }

  /* ---------- Arranque ---------- */
  function boot() {
    buildIntroSnow();
    updateProgress();

    dom.testBtn.setAttribute("aria-pressed", String(state.testMode));
    dom.musicBtn.setAttribute("aria-pressed", "false");

    bindUI();
    initScene();
  }

  boot();
})();
