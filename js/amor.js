/* ============================================================
   PARA JHADE · ERES MI PERSONA FAVORITA
   Corazoncitos, razones, reproductores de canciones y confeti
   ============================================================ */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Corazoncitos flotantes de fondo ---------- */
  const heartsBox = document.getElementById("floatingHearts");

  if (heartsBox && !prefersReducedMotion) {
    const count = window.innerWidth < 700 ? 12 : 20;

    for (let i = 0; i < count; i++) {
      const heart = document.createElement("span");
      heart.textContent = "❤";
      heart.style.left = Math.random() * 100 + "vw";
      heart.style.fontSize = 10 + Math.random() * 18 + "px";
      heart.style.opacity = 0.35 + Math.random() * 0.45;
      heart.style.animationDuration = 9 + Math.random() * 10 + "s";
      heart.style.animationDelay = -Math.random() * 14 + "s";
      heartsBox.appendChild(heart);
    }
  }

  /* ---------- Aparición al hacer scroll ---------- */
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealItems.forEach((item) => {
      if (!item.classList.contains("is-visible")) observer.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ---------- Confeti de corazones ---------- */
  const canvas = document.getElementById("heartCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const particles = [];
  let rafId = null;

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });

  function tick() {
    if (!ctx) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.035;
      p.vx *= 0.985;
      p.rotation += p.spin;
      p.life -= 1;

      if (p.life <= 0 || p.y > window.innerHeight + 40) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = Math.min(1, p.life / 45);
      ctx.fillStyle = p.color;
      ctx.font = p.size + "px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("❤", 0, 0);
      ctx.restore();
    }

    if (particles.length) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function burst(x, y, amount) {
    if (!ctx || prefersReducedMotion) return;
    const colors = ["#ff9ec7", "#ff6fa5", "#c73b5a", "#f7c873", "#ffd6e7"];

    for (let i = 0; i < amount; i++) {
      const angle = (Math.PI * 2 * i) / amount + Math.random() * 0.5;
      const speed = 2.2 + Math.random() * 4.2;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.4,
        size: 13 + Math.random() * 17,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: (Math.random() - 0.5) * 0.8,
        spin: (Math.random() - 0.5) * 0.12,
        life: 85 + Math.random() * 55
      });
    }

    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }

  function burstFromButton(button, amount) {
    if (!button) return;
    const rect = button.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, amount || 28);
  }

  /* ---------- Razones para amarte ---------- */
  const reasons = [
    "Porque tu sonrisa puede cambiarme el día entero.",
    "Porque tu risa es, de verdad, mi sonido favorito.",
    "Porque me escuchas de verdad, incluso en mis días torpes.",
    "Porque tus abrazos son mi lugar seguro en el mundo.",
    "Porque me haces querer ser mejor persona sin pedírmelo nunca.",
    "Porque contigo, hasta un día cualquiera se vuelve especial.",
    "Porque admiro tu forma de cuidar a los que quieres.",
    "Porque eres calma y aventura al mismo tiempo.",
    "Porque tu voz es mi canción favorita, incluso medio dormida.",
    "Porque me miras como si yo fuera tu persona favorita… y tú la mía.",
    "Porque eres tú, Jhade. Y con eso me basta y me sobra.",
    "Porque elijo quererte hoy, mañana y siempre."
  ];

  const reasonText = document.getElementById("reasonText");
  const reasonCount = document.getElementById("reasonCount");
  const reasonHeart = document.getElementById("reasonHeart");
  let reasonIndex = 0;

  function nextReason() {
    if (!reasonText) return;
    reasonIndex = (reasonIndex + 1) % reasons.length;
    reasonText.classList.add("is-changing");

    window.setTimeout(() => {
      reasonText.textContent = reasons[reasonIndex];
      if (reasonCount) reasonCount.textContent = (reasonIndex + 1) + " / " + reasons.length;
      reasonText.classList.remove("is-changing");
    }, 300);
  }

  if (reasonHeart) {
    reasonHeart.addEventListener("click", () => {
      nextReason();
      burstFromButton(reasonHeart, 16);
    });
  }

  /* ---------- Reproductores de canciones ---------- */
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return mins + ":" + String(secs).padStart(2, "0");
  }

  const players = [];

  document.querySelectorAll(".player").forEach((playerEl) => {
    const audioId = playerEl.getAttribute("data-player");
    const audio = document.getElementById(audioId);
    if (!audio) return;

    const card = playerEl.closest(".song-card");
    const button = playerEl.querySelector(".play-btn");
    const progress = playerEl.querySelector(".progress");
    const currentEl = playerEl.querySelector(".current");
    const durationEl = playerEl.querySelector(".duration");
    const athletesTitle = audioId === "audioRio" ? "Mi Persona Favorita" : "Adore You";
    const player = { audio, card, button, progress, currentEl, durationEl, title: athletesTitle };
    players.push(player);

    function setPlayingUI(playing) {
      if (card) card.classList.toggle("is-playing", playing);
      if (button) {
        button.textContent = playing ? "❚❚" : "▶";
        button.setAttribute(
          "aria-label",
          (playing ? "Pausar " : "Reproducir ") + athletesTitle
        );
      }
    }

    player.setPlayingUI = setPlayingUI;

    function stopOthers() {
      players.forEach((other) => {
        if (other !== player && !other.audio.paused) {
          other.audio.pause();
          other.setPlayingUI(false);
        }
      });
    }

    if (button) {
      button.addEventListener("click", async () => {
        try {
          if (audio.paused) {
            stopOthers();
            await audio.play();
            setPlayingUI(true);
          } else {
            audio.pause();
            setPlayingUI(false);
          }
        } catch (error) {
          setPlayingUI(false);
        }
      });
    }

    audio.addEventListener("loadedmetadata", () => {
      if (durationEl) durationEl.textContent = formatTime(audio.duration);
    });

    audio.addEventListener("timeupdate", () => {
      if (currentEl) currentEl.textContent = formatTime(audio.currentTime);
      if (progress && audio.duration) {
        progress.value = String((audio.currentTime / audio.duration) * 100);
      }
    });

    audio.addEventListener("ended", () => {
      setPlayingUI(false);
      if (progress) progress.value = "0";
      if (currentEl) currentEl.textContent = "0:00";
    });

    audio.addEventListener("pause", () => {
      // Solo apaga el icono si no lo está reproduciendo otro gesto.
      if (audio.paused) setPlayingUI(false);
    });

    audio.addEventListener("play", () => setPlayingUI(true));

    if (progress) {
      progress.addEventListener("input", () => {
        if (audio.duration) {
          audio.currentTime = (Number(progress.value) / 100) * audio.duration;
          if (currentEl) currentEl.textContent = formatTime(audio.currentTime);
        }
      });
    }
  });

  function findPlayer(audioId) {
    return players.find((p) => p.audio.id === audioId) || null;
  }

  /* ---------- Botón principal de la portada ---------- */
  const heroPlayBtn = document.getElementById("heroPlayBtn");
  const songsSection = document.getElementById("canciones");

  if (heroPlayBtn) {
    heroPlayBtn.addEventListener("click", async () => {
      const player = findPlayer("audioRio");
      if (!player) return;

      if (songsSection) songsSection.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });

      try {
        if (player.audio.paused) {
          players.forEach((other) => {
            if (other !== player && !other.audio.paused) {
              other.audio.pause();
              other.setPlayingUI(false);
            }
          });
          await player.audio.play();
          player.setPlayingUI(true);
          burstFromButton(heroPlayBtn, 20);
        } else {
          player.audio.pause();
          player.setPlayingUI(false);
        }
      } catch (error) {
        player.setPlayingUI(false);
      }
    });
  }

  /* ---------- Botón final ---------- */
  const loveBtn = document.getElementById("loveBtn");

  if (loveBtn) {
    loveBtn.addEventListener("click", () => {
      burstFromButton(loveBtn, 42);
      window.setTimeout(() => burstFromButton(loveBtn, 26), 220);
    });
  }
})();
