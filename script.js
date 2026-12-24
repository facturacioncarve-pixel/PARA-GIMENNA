/* =====================================================================
   PARA TI, GIMENNA ❤️
   Interactividad, música persistente, animaciones y efectos especiales
   ===================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------------------
     TEXTO EXACTO DE LA CARTA (Capítulo 5)
     ------------------------------------------------------------------- */
  const LETTER_TEXT = `Gimenna...

Me encanta la idea de seguir conociéndote.

No busco una historia perfecta, quiero una historia real contigo: de risas, apoyo, respeto y también días no tan perfectos.

No quiero apresurar nada, quiero disfrutar cada salida y cada recuerdo a tu lado.

No sé qué nos traiga el futuro, pero sí sé que me gustaría descubrirlo contigo.

Y por eso hoy quiero preguntarte algo...`;

  /* Mensajes tiernos, divertidos y respetuosos para "NECESITO PENSARLO" */
  const THINK_MESSAGES = [
    {
      headline: 'Está bien, Gimenna. Las cosas bonitas también merecen su tiempo. ❤️',
      subtext: 'Lo importante es que sepas lo especial que eres para mí.'
    },
    {
      headline: 'Tómate todo el tiempo que necesites, sin ninguna prisa. 🥺',
      subtext: 'Prefiero una respuesta sincera y desde el corazón antes que cualquier otra cosa.'
    },
    {
      headline: 'Mientras lo piensas, quiero que te quedes con una sonrisa. 💕',
      subtext: 'Me sigue encantando haber dado ese LIKE y haberte encontrado.'
    },
    {
      headline: 'Aquí voy a estar, con la misma ilusión y mucho cariño. ✨',
      subtext: 'Cuando quieras volver a la pregunta, puedes hacerlo libremente.'
    }
  ];

  /* -------------------------------------------------------------------
     REFERENCIAS DEL DOM
     ------------------------------------------------------------------- */
  const body = document.body;
  const screenGlow = document.getElementById('screen-glow');
  const homeHub = document.getElementById('bienvenida');
  const historiaMain = document.getElementById('historia');
  const siteFooter = document.getElementById('site-footer');
  const topProgressBar = document.getElementById('top-progress-bar');
  const chapterNav = document.getElementById('chapter-nav');
  const chapterCurrentNum = document.getElementById('chapter-current-num');
  const chapterDots = document.querySelectorAll('.chapter-btn[data-open-chapter]');
  const chapters = document.querySelectorAll('.chapter');

  /* Audio y reproductor */
  const audio = document.getElementById('bg-audio');
  const musicPlayer = document.getElementById('music-player');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicExpandBtn = document.getElementById('music-expand-btn');
  const musicDrawer = document.getElementById('music-drawer');
  const musicMuteBtn = document.getElementById('music-mute-btn');
  const musicVolume = document.getElementById('music-volume');
  const musicFallbackNote = document.getElementById('music-fallback-note');
  const musicFileInput = document.getElementById('music-file-input');
  const ambientSynthBtn = document.getElementById('ambient-synth-btn');

  /* Secret toast */
  const secretToast = document.getElementById('secret-toast');
  const secretToastText = document.getElementById('secret-toast-text');
  let toastTimer = null;

  /* -------------------------------------------------------------------
     ELEMENTOS AMBIENTALES: Luces cálidas, estrellas y corazones flotantes
     ------------------------------------------------------------------- */
  function populateFairyLights() {
    document.querySelectorAll('.fairy-lights').forEach((layer) => {
      const count = layer.classList.contains('gold-heavy') ? 34 : layer.classList.contains('soft') ? 18 : 26;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('span');
        dot.className = 'fairy-dot';
        const size = 4 + Math.random() * 14;
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${Math.random() * 100}%`;
        dot.style.top = `${Math.random() * 100}%`;
        dot.style.setProperty('--dur', `${2.8 + Math.random() * 4.5}s`);
        dot.style.setProperty('--delay', `${Math.random() * 4}s`);
        frag.appendChild(dot);
      }
      layer.appendChild(frag);
    });
  }

  function populateTwinkleStars() {
    const sky = document.getElementById('twinkle-stars');
    if (!sky) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 48; i++) {
      const star = document.createElement('span');
      star.className = 'star-point';
      const size = 1.5 + Math.random() * 3.5;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.setProperty('--dur', `${2.2 + Math.random() * 3.8}s`);
      star.style.setProperty('--delay', `${Math.random() * 5}s`);
      frag.appendChild(star);
    }
    sky.appendChild(frag);
  }

  function populateFloatingHearts() {
    const glyphs = ['♥', '❤', '♡', '💕'];
    document.querySelectorAll('.floating-hearts-layer').forEach((layer) => {
      const count = parseInt(layer.dataset.count || '8', 10);
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const h = document.createElement('span');
        h.className = 'ambient-heart';
        h.textContent = glyphs[i % glyphs.length];
        h.style.left = `${4 + Math.random() * 92}%`;
        h.style.setProperty('--size', `${12 + Math.random() * 18}px`);
        h.style.setProperty('--dur', `${10 + Math.random() * 12}s`);
        h.style.setProperty('--delay', `-${Math.random() * 18}s`);
        frag.appendChild(h);
      }
      layer.appendChild(frag);
    });
  }

  /* -------------------------------------------------------------------
     CANVAS DE PÉTALOS DE ROSAS CAYENDO LENTAMENTE
     ------------------------------------------------------------------- */
  const petalsCanvas = document.getElementById('petals-canvas');
  const petalsCtx = petalsCanvas ? petalsCanvas.getContext('2d') : null;
  let petals = [];
  let proposalBoost = false;

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [petalsCanvas, celebCanvas].forEach((c) => {
      if (!c) return;
      c.width = Math.floor(window.innerWidth * dpr);
      c.height = Math.floor(window.innerHeight * dpr);
      c.style.width = `${window.innerWidth}px`;
      c.style.height = `${window.innerHeight}px`;
      const ctx = c.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }

  function makePetal(randomY = false) {
    const palette = [
      'rgba(244, 174, 192, 0.56)',
      'rgba(214, 92, 122, 0.48)',
      'rgba(164, 48, 76, 0.44)',
      'rgba(252, 218, 226, 0.54)',
      'rgba(232, 198, 138, 0.42)'
    ];
    return {
      x: Math.random() * window.innerWidth,
      y: randomY ? Math.random() * window.innerHeight : -24 - Math.random() * 80,
      size: 6 + Math.random() * 8,
      speedY: 0.18 + Math.random() * 0.32,
      speedX: -0.16 + Math.random() * 0.32,
      swayOffset: Math.random() * Math.PI * 2,
      swayAmp: 0.32 + Math.random() * 0.65,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.014,
      color: palette[Math.floor(Math.random() * palette.length)]
    };
  }

  function initPetals() {
    if (!petalsCtx || prefersReducedMotion) return;
    const count = window.innerWidth < 680 ? 6 : 10;
    petals = Array.from({ length: count }, () => makePetal(true));
    requestAnimationFrame(drawPetals);
  }

  function drawPetals(t) {
    if (!petalsCtx) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    petalsCtx.clearRect(0, 0, w, h);

    const targetCount = proposalBoost ? (w < 680 ? 9 : 14) : (w < 680 ? 6 : 10);
    if (petals.length < targetCount && Math.random() < 0.025) {
      petals.push(makePetal(false));
    }

    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.y += p.speedY * (proposalBoost ? 1.08 : 1);
      p.x += p.speedX + Math.sin(t * 0.00055 + p.swayOffset) * p.swayAmp * 0.38;
      p.angle += p.spin;

      if (p.y > h + 30 || p.x < -40 || p.x > w + 40) {
        petals[i] = makePetal(false);
        continue;
      }

      petalsCtx.save();
      petalsCtx.translate(p.x, p.y);
      petalsCtx.rotate(p.angle);
      petalsCtx.fillStyle = p.color;
      petalsCtx.beginPath();
      petalsCtx.moveTo(0, -p.size);
      petalsCtx.bezierCurveTo(p.size * 0.9, -p.size * 0.4, p.size * 0.75, p.size * 0.85, 0, p.size);
      petalsCtx.bezierCurveTo(-p.size * 0.75, p.size * 0.85, -p.size * 0.9, -p.size * 0.4, 0, -p.size);
      petalsCtx.fill();
      petalsCtx.restore();
    }

    requestAnimationFrame(drawPetals);
  }

  /* -------------------------------------------------------------------
     CANVAS DE CONFETI, CORAZONES Y ROSAS (Celebración y Bienvenida)
     ------------------------------------------------------------------- */
  const celebCanvas = document.getElementById('celebration-canvas');
  const celebCtx = celebCanvas ? celebCanvas.getContext('2d') : null;
  let particles = [];
  let celebRunning = false;

  function drawHeartPath(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(-size * 0.55, -size * 0.35, -size, size * 0.2, 0, size);
    ctx.bezierCurveTo(size, size * 0.2, size * 0.55, -size * 0.35, 0, size * 0.3);
    ctx.closePath();
  }

  function spawnHeartShower(count = 45, originX = window.innerWidth / 2, originY = window.innerHeight * 0.55) {
    if (!celebCtx) return;
    const colors = ['#f9b6c7', '#d83b63', '#8b1e3b', '#e6c689', '#fff4d6', '#f26a8d'];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 3 + Math.random() * 8.5;
      particles.push({
        type: 'heart',
        x: originX + (Math.random() - 0.5) * 90,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        gravity: 0.14,
        size: 6 + Math.random() * 11,
        rotation: (Math.random() - 0.5) * 0.7,
        vr: (Math.random() - 0.5) * 0.08,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.006 + Math.random() * 0.006
      });
    }
    startCelebLoop();
  }

  function spawnGrandCelebration() {
    if (!celebCtx) return;
    const colors = ['#f7c2d0', '#e04d72', '#b52d4e', '#7d1a34', '#f2d38f', '#fff8e8'];
    const emojis = ['❤️', '🌹', '💖', '✨', '💕'];
    const w = window.innerWidth;
    const h = window.innerHeight;

    for (let i = 0; i < 190; i++) {
      const fromLeft = i % 3 === 0;
      const fromRight = i % 3 === 1;
      const ox = fromLeft ? w * 0.12 : fromRight ? w * 0.88 : w * 0.5;
      const oy = fromLeft || fromRight ? h * 0.72 : h * 0.45;
      const angle = fromLeft
        ? -Math.PI * 0.34 + (Math.random() - 0.5) * 0.85
        : fromRight
          ? -Math.PI * 0.66 + (Math.random() - 0.5) * 0.85
          : Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 12;
      const r = Math.random();
      particles.push({
        type: r < 0.45 ? 'confetti' : r < 0.82 ? 'heart' : 'emoji',
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2,
        gravity: 0.16,
        size: r < 0.45 ? 6 + Math.random() * 7 : r < 0.82 ? 7 + Math.random() * 10 : 18 + Math.random() * 14,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.16,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.0036 + Math.random() * 0.0045
      });
    }
    startCelebLoop();
  }

  function startCelebLoop() {
    if (celebRunning) return;
    celebRunning = true;
    requestAnimationFrame(renderCelebLoop);
  }

  function renderCelebLoop() {
    if (!celebCtx) return;
    celebCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.gravity;
      p.vx *= 0.992;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vr;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > window.innerHeight + 60) {
        particles.splice(i, 1);
        continue;
      }

      celebCtx.save();
      celebCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
      celebCtx.translate(p.x, p.y);
      celebCtx.rotate(p.rotation);

      if (p.type === 'confetti') {
        celebCtx.fillStyle = p.color;
        celebCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.56);
      } else if (p.type === 'heart') {
        celebCtx.fillStyle = p.color;
        drawHeartPath(celebCtx, p.size);
        celebCtx.fill();
      } else {
        celebCtx.font = `${p.size}px serif`;
        celebCtx.textAlign = 'center';
        celebCtx.textBaseline = 'middle';
        celebCtx.fillText(p.emoji, 0, 0);
      }

      celebCtx.restore();
    }

    if (particles.length > 0) {
      requestAnimationFrame(renderCelebLoop);
    } else {
      celebRunning = false;
      celebCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function triggerGlowFlash() {
    if (!screenGlow) return;
    screenGlow.classList.add('flash');
    setTimeout(() => screenGlow.classList.remove('flash'), 620);
  }

  /* -------------------------------------------------------------------
     REPRODUCTOR DE MÚSICA PERSISTENTE
     ------------------------------------------------------------------- */
  let audioAvailable = true;
  let usingSynth = false;
  let synthCtx = null;
  let synthInterval = null;
  let synthGain = null;

  audio.volume = parseFloat(musicVolume.value);

  function setPlayingUI(isPlaying) {
    musicPlayer.classList.toggle('is-playing', isPlaying);
  }

  function setMutedUI(isMuted) {
    musicPlayer.classList.toggle('is-muted', isMuted);
  }

  function showFallbackNote() {
    audioAvailable = false;
    if (musicFallbackNote) musicFallbackNote.hidden = false;
  }

  audio.addEventListener('error', showFallbackNote);
  const sourceEl = audio.querySelector('source');
  if (sourceEl) sourceEl.addEventListener('error', showFallbackNote);

  audio.addEventListener('canplay', () => {
    audioAvailable = true;
    if (musicFallbackNote) musicFallbackNote.hidden = true;
  });

  audio.addEventListener('play', () => setPlayingUI(true));
  audio.addEventListener('pause', () => {
    if (!usingSynth) setPlayingUI(false);
  });

  /* Melodía suave opcional (solo si aún no colocan el MP3 autorizado) */
  function startSoftMelody() {
    try {
      if (!synthCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        synthCtx = new AudioCtx();
        synthGain = synthCtx.createGain();
        synthGain.gain.value = parseFloat(musicVolume.value) * 0.16;
        synthGain.connect(synthCtx.destination);
      }
      if (synthCtx.state === 'suspended') synthCtx.resume();

      const chords = [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [196.00, 246.94, 293.66, 392.00]  // G6
      ];
      let step = 0;

      const playNote = () => {
        if (!usingSynth || !synthCtx) return;
        const chord = chords[Math.floor(step / 4) % chords.length];
        const freq = chord[step % 4];
        const osc = synthCtx.createOscillator();
        const noteGain = synthCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, synthCtx.currentTime);
        noteGain.gain.setValueAtTime(0.0001, synthCtx.currentTime);
        noteGain.gain.exponentialRampToValueAtTime(0.45, synthCtx.currentTime + 0.08);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, synthCtx.currentTime + 1.9);
        osc.connect(noteGain);
        noteGain.connect(synthGain);
        osc.start();
        osc.stop(synthCtx.currentTime + 2.0);
        step++;
      };

      usingSynth = true;
      ambientSynthBtn.classList.add('active');
      ambientSynthBtn.textContent = 'Pausar melodía';
      setPlayingUI(true);
      playNote();
      clearInterval(synthInterval);
      synthInterval = setInterval(playNote, 680);
      return true;
    } catch {
      return false;
    }
  }

  function stopSoftMelody() {
    usingSynth = false;
    clearInterval(synthInterval);
    if (ambientSynthBtn) {
      ambientSynthBtn.classList.remove('active');
      ambientSynthBtn.textContent = 'Melodía suave';
    }
    if (audio.paused) setPlayingUI(false);
  }

  async function tryPlayMusic() {
    if (!audioAvailable && !audio.currentSrc.startsWith('blob:')) {
      showFallbackNote();
      return;
    }
    stopSoftMelody();
    try {
      await audio.play();
      setPlayingUI(true);
    } catch {
      // Si el MP3 aún no existe o el navegador bloqueó autoplay
      if (audio.error || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        showFallbackNote();
      }
      setPlayingUI(false);
    }
  }

  musicToggleBtn.addEventListener('click', () => {
    if (usingSynth) {
      stopSoftMelody();
      return;
    }
    if (!audioAvailable && !audio.currentSrc.startsWith('blob:')) {
      showFallbackNote();
      musicDrawer.hidden = false;
      musicExpandBtn.setAttribute('aria-expanded', 'true');
      return;
    }
    musicUnlockedOnce = true;
    if (audio.paused) {
      tryPlayMusic();
    } else {
      audio.pause();
    }
  });

  musicExpandBtn.addEventListener('click', () => {
    const isHidden = musicDrawer.hidden;
    musicDrawer.hidden = !isHidden;
    musicExpandBtn.setAttribute('aria-expanded', String(isHidden));
  });

  document.addEventListener('click', (e) => {
    if (!musicPlayer.contains(e.target) && !musicDrawer.hidden) {
      musicDrawer.hidden = true;
      musicExpandBtn.setAttribute('aria-expanded', 'false');
    }
  });

  musicVolume.addEventListener('input', () => {
    const val = parseFloat(musicVolume.value);
    audio.volume = val;
    audio.muted = val === 0;
    if (synthGain) synthGain.gain.value = val * 0.16;
    setMutedUI(val === 0);
  });

  musicMuteBtn.addEventListener('click', () => {
    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    if (synthGain) synthGain.gain.value = nextMuted ? 0 : parseFloat(musicVolume.value) * 0.16;
    setMutedUI(nextMuted);
  });

  if (musicFileInput) {
    musicFileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      stopSoftMelody();
      const url = URL.createObjectURL(file);
      audio.src = url;
      audioAvailable = true;
      musicFallbackNote.hidden = true;
      audio.play().catch(() => {});
      showSecretToast(`Reproduciendo: ${file.name.replace(/\.[^/.]+$/, '')} 🎶`);
    });
  }

  if (ambientSynthBtn) {
    ambientSynthBtn.addEventListener('click', () => {
      if (usingSynth) {
        stopSoftMelody();
      } else {
        audio.pause();
        startSoftMelody();
      }
    });
  }

  /* -------------------------------------------------------------------
     TOAST DE CORAZONES SORPRESA
     ------------------------------------------------------------------- */
  function showSecretToast(message) {
    secretToastText.textContent = message;
    secretToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => secretToast.classList.remove('show'), 4200);
  }

  document.querySelectorAll('.secret-heart').forEach((btn) => {
    btn.addEventListener('click', () => {
      const msg = btn.dataset.secret;
      const rect = btn.getBoundingClientRect();
      btn.classList.add('found');
      showSecretToast(msg);
      spawnHeartShower(18, rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  });

  /* -------------------------------------------------------------------
     NAVEGACIÓN POR CAPÍTULOS (Menú principal con botones)
     ------------------------------------------------------------------- */
  let activeChapterId = null;
  let musicUnlockedOnce = false;

  function showHomeHub() {
    activeChapterId = null;
    proposalBoost = false;
    body.classList.add('view-home');
    chapterNav.classList.remove('visible');
    historiaMain.hidden = true;
    siteFooter.hidden = true;
    chapters.forEach((sec) => { sec.hidden = true; });
    homeHub.hidden = false;
    topProgressBar.style.width = '0%';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openChapter(chapterId) {
    const target = document.getElementById(chapterId);
    if (!target) return;

    const firstOpen = !musicUnlockedOnce;
    if (firstOpen) {
      musicUnlockedOnce = true;
      if (audio.paused && !usingSynth) {
        tryPlayMusic();
      }
    }

    activeChapterId = chapterId;
    body.classList.remove('view-home');
    homeHub.hidden = true;
    historiaMain.hidden = false;
    siteFooter.hidden = false;

    chapters.forEach((sec) => {
      sec.hidden = sec.id !== chapterId;
    });

    // Asegurar que los elementos internos del capítulo se muestren de inmediato
    target.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));

    // Actualizar barra de botones y progreso (5 capítulos visibles)
    const num = target.dataset.chapter || '01';
    const numInt = Math.min(5, parseInt(num, 10) || 1);
    chapterCurrentNum.textContent = `0${numInt}`;
    topProgressBar.style.width = `${(numInt / 5) * 100}%`;
    chapterNav.classList.add('visible');

    chapterDots.forEach((btn) => {
      const isActive = btn.dataset.openChapter === chapterId;
      btn.classList.toggle('active', isActive);
      if (isActive) {
        const barInner = btn.closest('.chapter-bar-inner');
        if (barInner && barInner.scrollWidth > barInner.clientWidth) {
          const targetLeft = btn.offsetLeft - barInner.clientWidth / 2 + btn.offsetWidth / 2;
          barInner.scrollTo({ left: targetLeft, behavior: 'smooth' });
        }
      }
    });

    // Efectos especiales por capítulo
    triggerGlowFlash();
    if (firstOpen) {
      spawnHeartShower(48, window.innerWidth / 2, window.innerHeight * 0.5);
    }

    if (chapterId === 'capitulo-2') {
      playChatAnimation();
    }

    if (chapterId === 'capitulo-5') {
      proposalBoost = false;
      proposalStarted = false;
    } else if (chapterId === 'capitulo-6') {
      proposalBoost = true;
      proposalStage.hidden = false;
      celebrationView.hidden = true;
      thinkView.hidden = true;
      proposalStarted = true;
      runProposalSequence();
    } else {
      proposalBoost = false;
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  document.querySelectorAll('[data-open-chapter]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openChapter(btn.dataset.openChapter);
    });
  });

  document.querySelectorAll('[data-home="true"]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      showHomeHub();
    });
  });

  // Inicializar en la pantalla principal con solo los botones de capítulos
  chapters.forEach((sec) => { sec.hidden = true; });
  historiaMain.hidden = true;
  siteFooter.hidden = true;

  /* -------------------------------------------------------------------
     REVELADO SUAVE AL HACER SCROLL DENTRO DE UN CAPÍTULO
     ------------------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  /* -------------------------------------------------------------------
     CAPÍTULO 1: LIKE & MATCH INTERACTIVO
     ------------------------------------------------------------------- */
  const gimennaCard = document.getElementById('gimenna-card');
  const likeStamp = document.getElementById('like-stamp');
  const triggerLikeBtn = document.getElementById('trigger-like-btn');
  const superSparkBtn = document.getElementById('super-spark-btn');
  const passPlayfulBtn = document.getElementById('pass-playful-btn');
  const matchOverlay = document.getElementById('match-overlay');
  const replayMatchBtn = document.getElementById('replay-match-btn');
  let matchTimer = null;

  function triggerMatch() {
    clearTimeout(matchTimer);
    likeStamp.classList.add('show');
    const rect = triggerLikeBtn.getBoundingClientRect();
    spawnHeartShower(32, rect.left + rect.width / 2, rect.top + rect.height / 2);

    matchTimer = setTimeout(() => {
      gimennaCard.classList.add('swiped');
      matchOverlay.classList.add('active');
    }, 520);
  }

  function resetMatch() {
    clearTimeout(matchTimer);
    matchOverlay.classList.remove('active');
    gimennaCard.classList.remove('swiped');
    likeStamp.classList.remove('show');
  }

  triggerLikeBtn.addEventListener('click', triggerMatch);
  superSparkBtn.addEventListener('click', () => {
    showSecretToast('Definitivamente merecías una estrella ✨');
    triggerMatch();
  });
  passPlayfulBtn.addEventListener('click', () => {
    gimennaCard.classList.remove('shake');
    void gimennaCard.offsetWidth;
    gimennaCard.classList.add('shake');
    showSecretToast('Imposible darle pasar a alguien tan linda 😉');
  });
  replayMatchBtn.addEventListener('click', resetMatch);

  /* -------------------------------------------------------------------
     CAPÍTULO 2: ANIMACIÓN DE LOS DOS TELÉFONOS
     ------------------------------------------------------------------- */
  const replayChatBtn = document.getElementById('replay-chat-btn');
  const chatSteps = ['step-1', 'step-2', 'step-3', 'step-4', 'step-5', 'step-6'];
  let chatTimers = [];
  let chatPlayedOnce = false;

  function playChatAnimation() {
    chatTimers.forEach(clearTimeout);
    chatTimers = [];

    document.querySelectorAll('.chat-phone .bubble').forEach((b) => b.classList.remove('show'));

    const delays = [250, 1000, 1850, 2750, 3650, 4550];
    chatSteps.forEach((cls, idx) => {
      const t = setTimeout(() => {
        const el = document.querySelector(`.chat-phone .${cls}`);
        if (el) el.classList.add('show');
      }, delays[idx]);
      chatTimers.push(t);
    });
  }

  replayChatBtn.addEventListener('click', playChatAnimation);

  /* -------------------------------------------------------------------
     CAPÍTULO 3: GALERÍA PREPARADA PARA FOTOS REALES + LIGHTBOX
     ------------------------------------------------------------------- */
  const polaroidCards = document.querySelectorAll('.polaroid-card');
  const previewPhotosBtn = document.getElementById('preview-photos-btn');
  const photoPickerInput = document.getElementById('photo-picker-input');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  // Si existen assets/foto-salida-1.jpg, 2.jpg o 3.jpg, se cargan automáticamente
  polaroidCards.forEach((card) => {
    const img = card.querySelector('img');
    const realSrc = img.dataset.realSrc;
    if (realSrc) {
      const probe = new Image();
      probe.onload = () => {
        img.src = realSrc;
        card.classList.add('has-real-photo');
        img.alt = 'Un recuerdo especial de nuestras salidas';
        const sub = card.querySelector('.polaroid-sub');
        if (sub && !card.dataset.customCaption) {
          sub.textContent = 'Un recuerdo bonito juntas ❤️';
        }
      };
      probe.src = realSrc;
    }

    card.addEventListener('click', () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      const title = card.querySelector('.polaroid-title')?.textContent || '';
      const sub = card.querySelector('.polaroid-sub')?.textContent || '';
      lightboxCaption.textContent = `${title} — ${sub}`;
      lightbox.hidden = false;
    });
  });

  if (previewPhotosBtn && photoPickerInput) {
    previewPhotosBtn.addEventListener('click', () => photoPickerInput.click());
    photoPickerInput.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []).slice(0, 3);
      if (!files.length) return;
      files.forEach((file, idx) => {
        const card = polaroidCards[idx];
        if (!card) return;
        const img = card.querySelector('img');
        img.src = URL.createObjectURL(file);
        card.classList.add('has-real-photo');
        const sub = card.querySelector('.polaroid-sub');
        if (sub) sub.textContent = 'Vista previa de nuestra foto ❤️';
      });
      showSecretToast('¡Qué bonitas fotos! Así se vería nuestra galería ✨');
    });
  }

  const firstChatPreview = document.getElementById('first-chat-preview');
  if (firstChatPreview) {
    firstChatPreview.addEventListener('click', () => {
      const img = firstChatPreview.querySelector('img');
      if (!img) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = 'Nuestros primeros mensajes después de corregir el número 💕';
      lightbox.hidden = false;
    });
  }

  function closeLightbox() {
    lightbox.hidden = true;
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });

  /* -------------------------------------------------------------------
     CAPÍTULO 5: SOBRE INTERACTIVO Y EFECTO DE ESCRITURA
     ------------------------------------------------------------------- */
  const envelopeTrigger = document.getElementById('envelope-trigger');
  const envelopeInstruction = document.getElementById('envelope-instruction');
  const letterPaper = document.getElementById('letter-paper');
  const letterTypedContent = document.getElementById('letter-typed-content');
  const typingCursor = document.getElementById('typing-cursor');
  const skipTypingBtn = document.getElementById('skip-typing-btn');
  const letterCtaWrap = document.getElementById('letter-cta-wrap');
  const toQuestionBtn = document.getElementById('to-question-btn');

  let letterOpened = false;
  let typingTimer = null;
  let charIndex = 0;

  function finishTypingLetter() {
    clearTimeout(typingTimer);
    letterTypedContent.textContent = LETTER_TEXT;
    typingCursor.classList.add('done');
    skipTypingBtn.hidden = true;
    letterCtaWrap.hidden = false;
  }

  function typeNextChar() {
    if (charIndex >= LETTER_TEXT.length) {
      finishTypingLetter();
      return;
    }
    const ch = LETTER_TEXT[charIndex];
    letterTypedContent.textContent += ch;
    charIndex++;
    const delay = ch === '\n' ? 210 : ch === '.' || ch === ',' ? 110 : 24;
    typingTimer = setTimeout(typeNextChar, prefersReducedMotion ? 0 : delay);
  }

  envelopeTrigger.addEventListener('click', () => {
    if (letterOpened) return;
    letterOpened = true;
    envelopeTrigger.classList.add('opened');
    envelopeTrigger.setAttribute('aria-expanded', 'true');
    envelopeInstruction.textContent = 'Para ti, con todo mi cariño... 💌';

    const rect = envelopeTrigger.getBoundingClientRect();
    spawnHeartShower(28, rect.left + rect.width / 2, rect.top + rect.height / 2);

    setTimeout(() => {
      letterPaper.hidden = false;
      letterPaper.scrollIntoView({ behavior: 'smooth', block: 'center' });
      charIndex = 0;
      letterTypedContent.textContent = '';
      typeNextChar();
    }, 620);
  });

  skipTypingBtn.addEventListener('click', finishTypingLetter);

  const revealQuestionBtn = document.getElementById('reveal-question-btn');

  function revealFinalQuestion(e) {
    if (e) e.preventDefault();
    const proposalSec = document.getElementById('capitulo-6');
    proposalBoost = true;
    proposalStage.hidden = false;
    celebrationView.hidden = true;
    thinkView.hidden = true;
    proposalSec.hidden = false;
    proposalStarted = true;

    triggerGlowFlash();
    proposalSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => runProposalSequence(), 420);
  }

  toQuestionBtn.addEventListener('click', revealFinalQuestion);
  if (revealQuestionBtn) {
    revealQuestionBtn.addEventListener('click', revealFinalQuestion);
  }

  /* -------------------------------------------------------------------
     CAPÍTULO 6: LA GRAN PREGUNTA 💍
     ------------------------------------------------------------------- */
  const proposalStage = document.getElementById('proposal-stage');
  const propName = document.getElementById('prop-name');
  const propPrelude = document.getElementById('prop-prelude');
  const propPauseDots = document.getElementById('prop-pause-dots');
  const propQuestion = document.getElementById('prop-question');
  const propButtons = document.getElementById('prop-buttons');
  const replayProposalBtn = document.getElementById('replay-proposal-btn');

  const btnYes = document.getElementById('btn-yes');
  const btnThink = document.getElementById('btn-think');

  const celebrationView = document.getElementById('celebration-view');
  const moreConfettiBtn = document.getElementById('more-confetti-btn');
  const backToTopBtn = document.getElementById('back-to-top-btn');

  const thinkView = document.getElementById('think-view');
  const thinkHeadline = document.getElementById('think-headline');
  const thinkSubtext = document.getElementById('think-subtext');
  const thinkNextMsgBtn = document.getElementById('think-next-msg-btn');
  const backToQuestionBtn = document.getElementById('back-to-question-btn');

  let proposalStarted = false;
  let propTimers = [];
  let thinkIndex = 0;

  function runProposalSequence() {
    propTimers.forEach(clearTimeout);
    propTimers = [];

    [propName, propPrelude, propQuestion, propButtons].forEach((el) => el.classList.remove('visible'));
    propPauseDots.classList.remove('active');

    propTimers.push(setTimeout(() => propName.classList.add('visible'), 350));
    propTimers.push(setTimeout(() => propPrelude.classList.add('visible'), 1650));
    propTimers.push(setTimeout(() => propPauseDots.classList.add('active'), 3300));
    propTimers.push(setTimeout(() => {
      propPauseDots.classList.remove('active');
      triggerGlowFlash();
      propQuestion.classList.add('visible');
      spawnHeartShower(36, window.innerWidth / 2, window.innerHeight * 0.45);
    }, 4850));
    propTimers.push(setTimeout(() => propButtons.classList.add('visible'), 5850));
  }

  replayProposalBtn.addEventListener('click', runProposalSequence);

  btnYes.addEventListener('click', () => {
    proposalStage.hidden = true;
    thinkView.hidden = true;
    celebrationView.hidden = false;
    proposalBoost = true;

    triggerGlowFlash();
    spawnGrandCelebration();
    setTimeout(() => spawnGrandCelebration(), 950);
    setTimeout(() => spawnHeartShower(70, window.innerWidth / 2, window.innerHeight * 0.38), 1800);

    document.getElementById('capitulo-6').scrollIntoView({ behavior: 'smooth' });
  });

  moreConfettiBtn.addEventListener('click', () => {
    triggerGlowFlash();
    spawnGrandCelebration();
  });

  backToTopBtn.addEventListener('click', () => {
    showHomeHub();
  });

  btnThink.addEventListener('click', () => {
    thinkIndex = 0;
    thinkHeadline.textContent = THINK_MESSAGES[0].headline;
    thinkSubtext.textContent = THINK_MESSAGES[0].subtext;
    proposalStage.hidden = true;
    celebrationView.hidden = true;
    thinkView.hidden = false;
  });

  thinkNextMsgBtn.addEventListener('click', () => {
    thinkIndex = (thinkIndex + 1) % THINK_MESSAGES.length;
    thinkHeadline.textContent = THINK_MESSAGES[thinkIndex].headline;
    thinkSubtext.textContent = THINK_MESSAGES[thinkIndex].subtext;
    spawnHeartShower(16, window.innerWidth / 2, window.innerHeight * 0.5);
  });

  backToQuestionBtn.addEventListener('click', () => {
    thinkView.hidden = true;
    proposalStage.hidden = false;
    [propName, propPrelude, propQuestion, propButtons].forEach((el) => el.classList.add('visible'));
    propPauseDots.classList.remove('active');
  });

  /* -------------------------------------------------------------------
     INICIALIZACIÓN
     ------------------------------------------------------------------- */
  resizeCanvases();
  window.addEventListener('resize', resizeCanvases);
  populateFairyLights();
  populateTwinkleStars();
  populateFloatingHearts();
  initPetals();
  showHomeHub();
})();
