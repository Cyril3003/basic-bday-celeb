(() => {
  const inputScreen = document.getElementById("input-screen");
  const celebrationScreen = document.getElementById("celebration-screen");
  const form = document.getElementById("birthday-form");
  const nameInput = document.getElementById("name-input");
  const formError = document.getElementById("form-error");
  const displayName = document.getElementById("display-name");
  const wishMessage = document.getElementById("wish-message");
  const moodButtons = Array.from(document.querySelectorAll(".mood-pill"));

  const cakeStage = document.getElementById("cake-stage");
  const cakeHint = document.getElementById("cake-hint");
  const candlesBtn = document.getElementById("candles-btn");
  const confettiBtn = document.getElementById("confetti-btn");
  const backBtn = document.getElementById("back-btn");
  const musicBtn = document.getElementById("music-btn");
  const shareBtn = document.getElementById("share-btn");

  const balloonsLayer = document.getElementById("balloons-layer");
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");

  const CONFETTI_COLORS = [
    "#f6d365",
    "#fda085",
    "#f48fb1",
    "#fff3c4",
    "#c4b5fd",
    "#67e8f9"
  ];

  const BALLOON_COLORS = [
    "linear-gradient(145deg, #f9e29c, #d49b4b)",
    "linear-gradient(145deg, #fbcfe8, #db6b97)",
    "linear-gradient(145deg, #ddd6fe, #8b5cf6)",
    "linear-gradient(145deg, #fde68a, #f59e0b)",
    "linear-gradient(145deg, #fff5eb, #e2c6b3)"
  ];

  const WISHES_BY_MOOD = {
    heartfelt: (n) =>
      `Wishing you a radiant year ahead, ${n}, filled with warmth, kindness, and the people who mean the most to you.`,
    elegant: (n) =>
      `Raising a champagne toast to you, ${n}. May this new chapter sparkle with grace, joy, and unforgettable evenings.`,
    playful: (n) =>
      `Cheers to another epic trip around the sun, ${n}! Eat the biggest slice of cake and make today legendary.`
  };

  let selectedMood = "heartfelt";
  let confettiPieces = [];
  let animationFrameId = null;
  let balloonIntervalId = null;
  let candlesLit = true;
  let audioCtx = null;
  let isPlayingSong = false;
  let songTimeoutIds = [];

  function setMood(mood) {
    if (!WISHES_BY_MOOD[mood]) return;
    selectedMood = mood;
    moodButtons.forEach((btn) => {
      const isMatch = btn.dataset.mood === mood;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-checked", String(isMatch));
    });
  }

  moodButtons.forEach((btn) => {
    btn.addEventListener("click", () => setMood(btn.dataset.mood));
  });

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function addConfettiParticle(x, y, vx, vy) {
    const shapes = ["rect", "circle", "ribbon"];
    confettiPieces.push({
      x,
      y,
      vx,
      vy,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 9,
      shape: shapes[Math.floor(Math.random() * shapes.length)],
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * 360,
      spin: (Math.random() - 0.5) * 14,
      gravity: 0.22 + Math.random() * 0.08,
      drag: 0.985,
      opacity: 1
    });
  }

  function spawnConfettiBurst(count = 60, originX = window.innerWidth / 2, originY = window.innerHeight * 0.4) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9;
      addConfettiParticle(originX, originY, Math.cos(angle) * speed, Math.sin(angle) * speed - 4);
    }
    ensureConfettiLoop();
  }

  function fireCannon(originX, originY, angleMinDeg, angleMaxDeg, count = 75, powerScale = 1) {
    const baseSpeed = Math.max(12, Math.min(24, window.innerHeight * 0.022)) * powerScale;
    for (let i = 0; i < count; i++) {
      const deg = angleMinDeg + Math.random() * (angleMaxDeg - angleMinDeg);
      const rad = (deg * Math.PI) / 180;
      const speed = baseSpeed * (0.55 + Math.random() * 0.65);
      addConfettiParticle(originX, originY, Math.cos(rad) * speed, Math.sin(rad) * speed);
    }
    ensureConfettiLoop();
  }

  function launchCornerCannons() {
    const w = window.innerWidth;
    const h = window.innerHeight;

    fireCannon(12, h - 12, -78, -22, 80, 1.05);
    fireCannon(w - 12, h - 12, -158, -102, 80, 1.05);
    fireCannon(10, 10, 15, 68, 45, 0.75);
    fireCannon(w - 10, 10, 112, 165, 45, 0.75);
  }

  function ensureConfettiLoop() {
    if (!animationFrameId) {
      animateConfetti();
    }
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    confettiPieces = confettiPieces.filter((p) => {
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;

      if (p.y > window.innerHeight - 30) {
        p.opacity -= 0.03;
      }
      if (p.opacity <= 0) return false;

      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;

      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === "ribbon") {
        ctx.fillRect(-p.w / 4, -p.h * 0.75, p.w * 0.5, p.h * 1.5);
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }

      ctx.restore();
      return true;
    });

    if (confettiPieces.length > 0) {
      animationFrameId = requestAnimationFrame(animateConfetti);
    } else {
      animationFrameId = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function createBalloon() {
    const balloon = document.createElement("div");
    balloon.className = "balloon";
    balloon.style.background = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
    balloon.style.left = `${5 + Math.random() * 90}%`;
    balloon.style.setProperty("--duration", `${9 + Math.random() * 6}s`);
    balloon.style.setProperty("--sway", `${(Math.random() - 0.5) * 70}px`);

    balloon.addEventListener("click", (e) => {
      spawnConfettiBurst(40, e.clientX, e.clientY);
      balloon.remove();
    });

    balloon.addEventListener("animationend", () => balloon.remove());
    balloonsLayer.appendChild(balloon);
  }

  function startBalloons() {
    stopBalloons();
    for (let i = 0; i < 6; i++) {
      setTimeout(createBalloon, i * 280);
    }
    balloonIntervalId = setInterval(createBalloon, 1250);
  }

  function stopBalloons() {
    if (balloonIntervalId) {
      clearInterval(balloonIntervalId);
      balloonIntervalId = null;
    }
    balloonsLayer.innerHTML = "";
  }

  const MELODY = [
    [261.63, 0.35], [261.63, 0.25], [293.66, 0.55], [261.63, 0.55], [349.23, 0.55], [329.63, 1.0],
    [261.63, 0.35], [261.63, 0.25], [293.66, 0.55], [261.63, 0.55], [392.00, 0.55], [349.23, 1.0],
    [261.63, 0.35], [261.63, 0.25], [523.25, 0.55], [440.00, 0.55], [349.23, 0.55], [329.63, 0.55], [293.66, 0.85],
    [466.16, 0.35], [466.16, 0.25], [440.00, 0.55], [349.23, 0.55], [392.00, 0.55], [349.23, 1.1]
  ];

  function playNote(freq, startTime, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.16, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.92);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  function stopSong() {
    isPlayingSong = false;
    songTimeoutIds.forEach(clearTimeout);
    songTimeoutIds = [];
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
    musicBtn.textContent = "🎵 Play Song";
    musicBtn.setAttribute("aria-pressed", "false");
  }

  function playSong() {
    if (isPlayingSong) {
      stopSong();
      return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    audioCtx = new AudioContextClass();
    isPlayingSong = true;
    musicBtn.textContent = "🔇 Stop Song";
    musicBtn.setAttribute("aria-pressed", "true");

    let offset = 0.05;
    MELODY.forEach(([freq, dur]) => {
      playNote(freq, audioCtx.currentTime + offset, dur);
      offset += dur;
    });

    const endTimer = setTimeout(() => {
      stopSong();
    }, offset * 1000 + 150);
    songTimeoutIds.push(endTimer);
  }

  function setCandles(lit) {
    candlesLit = lit;
    if (lit) {
      cakeStage.classList.remove("candles-out");
      candlesBtn.textContent = "💨 Blow Out Candles";
      cakeHint.textContent = "Tap the cake to blow out the candles & make a wish";
    } else {
      cakeStage.classList.add("candles-out");
      candlesBtn.textContent = "🔥 Relight Candles";
      cakeHint.textContent = "Wish made! May your year ahead shine brightly ✨";
      launchCornerCannons();
    }
  }

  function celebrate(rawName, mood = selectedMood) {
    const cleanName = rawName.trim();
    const activeMood = WISHES_BY_MOOD[mood] ? mood : "heartfelt";
    setMood(activeMood);

    displayName.textContent = cleanName;
    document.title = `Happy Birthday, ${cleanName}! ✨`;
    wishMessage.textContent = WISHES_BY_MOOD[activeMood](cleanName);

    const url = new URL(window.location.href);
    url.searchParams.set("name", cleanName);
    url.searchParams.set("mood", activeMood);
    window.history.replaceState({}, "", url);

    inputScreen.classList.add("hidden");
    celebrationScreen.classList.remove("hidden");
    setCandles(true);
    startBalloons();
    launchCornerCannons();
  }

  function resetToInput() {
    stopSong();
    stopBalloons();
    celebrationScreen.classList.add("hidden");
    inputScreen.classList.remove("hidden");
    document.title = "Birthday Toast & Celebration";

    const url = new URL(window.location.href);
    url.searchParams.delete("name");
    url.searchParams.delete("mood");
    window.history.replaceState({}, "", url);

    nameInput.value = "";
    nameInput.focus();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = nameInput.value.trim();
    if (!val) {
      formError.textContent = "Please enter the guest of honor's name.";
      nameInput.classList.remove("shake");
      void nameInput.offsetWidth;
      nameInput.classList.add("shake");
      nameInput.focus();
      return;
    }
    formError.textContent = "";
    celebrate(val, selectedMood);
  });

  nameInput.addEventListener("input", () => {
    if (formError.textContent) {
      formError.textContent = "";
    }
  });

  cakeStage.addEventListener("click", () => setCandles(!candlesLit));
  cakeStage.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setCandles(!candlesLit);
    }
  });
  candlesBtn.addEventListener("click", () => setCandles(!candlesLit));
  confettiBtn.addEventListener("click", launchCornerCannons);
  musicBtn.addEventListener("click", playSong);
  backBtn.addEventListener("click", resetToInput);

  shareBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      shareBtn.textContent = "✅ Copied!";
    } catch {
      shareBtn.textContent = "🔗 Ready in URL";
    }
    setTimeout(() => {
      shareBtn.textContent = "🔗 Copy Link";
    }, 2000);
  });

  const params = new URLSearchParams(window.location.search);
  const initialName = params.get("name");
  const initialMood = params.get("mood") || "heartfelt";
  if (initialName && initialName.trim()) {
    celebrate(initialName, initialMood);
  } else {
    nameInput.focus();
  }
})();
