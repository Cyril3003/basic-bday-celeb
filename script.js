(() => {
  const inputScreen = document.getElementById("input-screen");
  const celebrationScreen = document.getElementById("celebration-screen");
  const form = document.getElementById("birthday-form");
  const nameInput = document.getElementById("name-input");
  const formError = document.getElementById("form-error");
  const displayName = document.getElementById("display-name");
  const wishMessage = document.getElementById("wish-message");

  const cakeBtn = document.getElementById("cake-btn");
  const cakeSvg = cakeBtn.querySelector(".cake-svg");
  const cakeHint = document.getElementById("cake-hint");
  const candlesBtn = document.getElementById("candles-btn");
  const confettiBtn = document.getElementById("confetti-btn");
  const backBtn = document.getElementById("back-btn");
  const musicBtn = document.getElementById("music-btn");
  const shareBtn = document.getElementById("share-btn");

  const balloonsLayer = document.getElementById("balloons-layer");
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");

  const COLORS = ["#ff4d8d", "#ffd166", "#4cc9f0", "#80ed99", "#9b5de5", "#ff7a59"];

  let confettiPieces = [];
  let animationFrameId = null;
  let balloonIntervalId = null;
  let candlesLit = true;
  let audioCtx = null;
  let isPlayingSong = false;
  let songTimeoutIds = [];

  // Personalized messages rotated per celebration
  const WISHES = [
    (n) => `Wishing you a magical year ahead, ${n}, filled with joy, adventure, and cake!`,
    (n) => `Here's to another amazing trip around the sun, ${n}! May all your wishes come true.`,
    (n) => `Cheers to you, ${n}! Hope today brings huge smiles, great company, and unforgettable memories.`
  ];

  // Resize confetti canvas cleanly
  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // Confetti particle engine
  function spawnConfetti(count = 120, originX = window.innerWidth / 2, originY = window.innerHeight * 0.35) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9;
      confettiPieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * 360,
        spin: (Math.random() - 0.5) * 12,
        gravity: 0.18 + Math.random() * 0.08,
        drag: 0.985,
        opacity: 1
      });
    }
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

      if (p.y > window.innerHeight - 40) {
        p.opacity -= 0.03;
      }
      if (p.opacity <= 0) return false;

      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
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

  // Floating balloons
  function createBalloon() {
    const balloon = document.createElement("div");
    balloon.className = "balloon";
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    balloon.style.background = color;
    balloon.style.left = `${5 + Math.random() * 90}%`;
    balloon.style.setProperty("--duration", `${8 + Math.random() * 6}s`);
    balloon.style.setProperty("--sway", `${(Math.random() - 0.5) * 70}px`);

    // Click/tap a balloon to pop it into mini confetti
    balloon.addEventListener("click", (e) => {
      spawnConfetti(35, e.clientX, e.clientY);
      balloon.remove();
    });

    balloon.addEventListener("animationend", () => balloon.remove());
    balloonsLayer.appendChild(balloon);
  }

  function startBalloons() {
    stopBalloons();
    for (let i = 0; i < 6; i++) {
      setTimeout(createBalloon, i * 250);
    }
    balloonIntervalId = setInterval(createBalloon, 1100);
  }

  function stopBalloons() {
    if (balloonIntervalId) {
      clearInterval(balloonIntervalId);
      balloonIntervalId = null;
    }
    balloonsLayer.innerHTML = "";
  }

  // Web Audio API "Happy Birthday" synthesizer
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
    gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.03);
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

  // Toggle candles
  function setCandles(lit) {
    candlesLit = lit;
    if (lit) {
      cakeSvg.classList.remove("candles-out");
      candlesBtn.textContent = "💨 Blow Out Candles";
      cakeHint.textContent = "Tap the cake to blow out the candles & make a wish!";
    } else {
      cakeSvg.classList.add("candles-out");
      candlesBtn.textContent = "🔥 Relight Candles";
      cakeHint.textContent = "Wish made! May your birthday be extraordinary!";
      spawnConfetti(160, window.innerWidth / 2, window.innerHeight * 0.45);
    }
  }

  // Start celebration for a given name
  function celebrate(rawName) {
    const cleanName = rawName.trim();
    displayName.textContent = cleanName;
    document.title = `Happy Birthday, ${cleanName}! 🎉`;

    const wishFn = WISHES[Math.floor(Math.random() * WISHES.length)];
    wishMessage.textContent = wishFn(cleanName);

    // Update URL query parameter without reloading
    const url = new URL(window.location.href);
    url.searchParams.set("name", cleanName);
    window.history.replaceState({}, "", url);

    inputScreen.classList.add("hidden");
    celebrationScreen.classList.remove("hidden");
    setCandles(true);
    startBalloons();

    // Launch dual-side celebratory confetti burst
    spawnConfetti(90, window.innerWidth * 0.25, window.innerHeight * 0.4);
    spawnConfetti(90, window.innerWidth * 0.75, window.innerHeight * 0.4);
  }

  // Reset back to input screen
  function resetToInput() {
    stopSong();
    stopBalloons();
    celebrationScreen.classList.add("hidden");
    inputScreen.classList.remove("hidden");
    document.title = "Happy Birthday Celebration!";

    const url = new URL(window.location.href);
    url.searchParams.delete("name");
    window.history.replaceState({}, "", url);

    nameInput.value = "";
    nameInput.focus();
  }

  // Form submission
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = nameInput.value.trim();
    if (!val) {
      formError.textContent = "Please enter a name to start the celebration!";
      nameInput.classList.remove("shake");
      void nameInput.offsetWidth; // trigger reflow to restart animation
      nameInput.classList.add("shake");
      nameInput.focus();
      return;
    }
    formError.textContent = "";
    celebrate(val);
  });

  nameInput.addEventListener("input", () => {
    if (formError.textContent) {
      formError.textContent = "";
    }
  });

  cakeBtn.addEventListener("click", () => setCandles(!candlesLit));
  candlesBtn.addEventListener("click", () => setCandles(!candlesLit));
  confettiBtn.addEventListener("click", () => {
    spawnConfetti(140, window.innerWidth / 2, window.innerHeight * 0.35);
  });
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

  // Auto-celebrate if ?name=... is present in the URL
  const initialName = new URLSearchParams(window.location.search).get("name");
  if (initialName && initialName.trim()) {
    celebrate(initialName);
  } else {
    nameInput.focus();
  }
})();
