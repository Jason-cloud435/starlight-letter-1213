/* =========================================================================
   星河来信 · 敬启 曾哲学姐
   Interactive Starry Sky Canvas, Choreographed Fireworks,
   Synthesized Web Audio Starlight Music-Box, and 4-Act Mobile Flow
   ========================================================================= */

(() => {
  'use strict';

  /* -----------------------------------------------------------------------
     1. Pure Web Audio API Starlight Music-Box Synthesizer
        Gentle celesta / music-box arrangement of Happy Birthday in F Major
        Zero external audio files; triggers cleanly on first user gesture.
     ----------------------------------------------------------------------- */
  class StarlightMusicBox {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.delayNode = null;
      this.isPlaying = false;
      this.stepTimer = null;
      this.noteIndex = 0;

      // Tender Happy Birthday melody (Hz) + gentle warm bass accompaniment
      // Key of F Major (warm, soothing music-box register)
      const N = {
        F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, C4: 261.63,
        D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00,
        Bb4: 466.16, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46,
        G5: 783.99, A5: 880.00, Bb5: 932.33, C6: 1046.50
      };

      // Each step: [melodyHz, durationMs, optionalChordHz[]]
      this.score = [
        // Phrase 1: Happy Birthday to you
        [N.C5, 420, [N.F3, N.C4]],
        [N.C5, 280, null],
        [N.D5, 700, [N.A3, N.F4]],
        [N.C5, 700, [N.C4]],
        [N.F5, 700, [N.C4, N.A4]],
        [N.E5, 1300, [N.G3, N.C4, N.G4]],

        // Phrase 2: Happy Birthday to you
        [N.C5, 420, [N.G3, N.C4]],
        [N.C5, 280, null],
        [N.D5, 700, [N.Bb3, N.E4]],
        [N.C5, 700, [N.C4]],
        [N.G5, 700, [N.C4, N.Bb4]],
        [N.F5, 1300, [N.F3, N.C4, N.A4]],

        // Phrase 3: Happy Birthday dear Zeng Zhe
        [N.C5, 420, [N.F3, N.C4]],
        [N.C5, 280, null],
        [N.C6, 720, [N.A3, N.F4]],
        [N.A5, 700, [N.C4, N.F4]],
        [N.F5, 700, [N.Bb3, N.D4]],
        [N.E5, 700, [N.G3, N.D4]],
        [N.D5, 1250, [N.Bb3, N.F4]],

        // Phrase 4: Happy Birthday to you
        [N.Bb5, 440, [N.Bb3, N.F4]],
        [N.Bb5, 280, null],
        [N.A5, 720, [N.C4, N.F4]],
        [N.F5, 720, [N.C4, N.A4]],
        [N.G5, 760, [N.C4, N.E4, N.Bb4]],
        [N.F5, 1800, [N.F3, N.C4, N.A4]],

        // Serene starlight interlude before gentle repeat
        [null, 1500, null]
      ];
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return true;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.24;

        // Warm low-pass filter so chimes feel velvety and wooden
        this.filter = this.ctx.createBiquadFilter();
        this.filter.type = 'lowpass';
        this.filter.frequency.value = 3400;

        // Gentle echo tail
        this.delayNode = this.ctx.createDelay(1.0);
        this.delayNode.delayTime.value = 0.32;
        const feedback = this.ctx.createGain();
        feedback.gain.value = 0.24;
        const wetGain = this.ctx.createGain();
        wetGain.gain.value = 0.34;

        this.filter.connect(this.masterGain);
        this.filter.connect(this.delayNode);
        this.delayNode.connect(feedback);
        feedback.connect(this.delayNode);
        this.delayNode.connect(wetGain);
        wetGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        return true;
      } catch {
        return false;
      }
    }

    playBellNote(freq, volume = 0.28, decay = 2.0, offsetSec = 0) {
      if (!this.ctx || !freq) return;
      const now = this.ctx.currentTime + offsetSec;

      // Fundamental warm sine
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      gain1.gain.setValueAtTime(0.0001, now);
      gain1.gain.linearRampToValueAtTime(volume, now + 0.018);
      gain1.gain.exponentialRampToValueAtTime(0.0008, now + decay);

      osc1.connect(gain1);
      gain1.connect(this.filter);
      osc1.start(now);
      osc1.stop(now + decay + 0.06);

      // Soft celesta overtone (2x harmonic)
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      gain2.gain.setValueAtTime(0.0001, now);
      gain2.gain.linearRampToValueAtTime(volume * 0.22, now + 0.012);
      gain2.gain.exponentialRampToValueAtTime(0.0005, now + decay * 0.45);

      osc2.connect(gain2);
      gain2.connect(this.filter);
      osc2.start(now);
      osc2.stop(now + decay * 0.5 + 0.04);
    }

    playSparkle() {
      if (!this.ensureContext()) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        this.playBellNote(f, 0.14, 1.4, idx * 0.085);
      });
    }

    playUnsealChord() {
      if (!this.ensureContext()) return;
      const notes = [349.23, 440.0, 523.25, 698.46, 880.0];
      notes.forEach((f, idx) => {
        this.playBellNote(f, 0.13, 2.2, idx * 0.075);
      });
    }

    playWishChord() {
      if (!this.ensureContext()) return;
      const notes = [349.23, 523.25, 659.25, 783.99, 1046.5, 1396.91];
      notes.forEach((f, idx) => {
        this.playBellNote(f, 0.14, 2.6, idx * 0.09);
      });
    }

    getNoiseBuffer() {
      if (this.noiseBuffer || !this.ctx) return this.noiseBuffer;
      const len = Math.floor(this.ctx.sampleRate * 1.2);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
      return buf;
    }

    playFireworkBoom(intensity = 1) {
      if (!this.isPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const vol = Math.min(0.14, 0.085 * intensity);

      // Distant warm velvet thump (sub-bass body)
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(92 + Math.random() * 24, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.32);
      oscGain.gain.setValueAtTime(0.001, now);
      oscGain.gain.linearRampToValueAtTime(vol * 1.15, now + 0.012);
      oscGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
      osc.connect(oscGain);
      oscGain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.45);

      // Filtered airy burst bloom
      const buf = this.getNoiseBuffer();
      if (!buf) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(620, now);
      lp.frequency.exponentialRampToValueAtTime(140, now + 0.55);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(vol * 0.9, now + 0.015);
      ng.gain.exponentialRampToValueAtTime(0.0005, now + 0.6);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.62);
    }

    playCrackleBurst() {
      if (!this.isPlaying || !this.ctx) return;
      const buf = this.getNoiseBuffer();
      if (!buf) return;
      const base = this.ctx.currentTime;
      for (let i = 0; i < 6; i++) {
        const t = base + Math.random() * 0.24;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2600 + Math.random() * 1800;
        bp.Q.value = 2.5;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.045, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0005, t + 0.045);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        src.start(t, Math.random() * 0.6, 0.055);
      }
    }

    start() {
      if (!this.ensureContext()) return false;
      if (this.isPlaying) return true;
      this.isPlaying = true;
      this.scheduleNext();
      return true;
    }

    stop() {
      this.isPlaying = false;
      if (this.stepTimer) {
        clearTimeout(this.stepTimer);
        this.stepTimer = null;
      }
    }

    toggle() {
      if (this.isPlaying) {
        this.stop();
        return false;
      }
      return this.start();
    }

    scheduleNext() {
      if (!this.isPlaying) return;
      const [melody, duration, chord] = this.score[this.noteIndex];
      if (melody) {
        this.playBellNote(melody, 0.28, 2.1, 0);
      }
      if (chord) {
        chord.forEach((hz, i) => {
          this.playBellNote(hz, 0.09, 2.3, i * 0.03);
        });
      }
      this.noteIndex = (this.noteIndex + 1) % this.score.length;
      this.stepTimer = setTimeout(() => this.scheduleNext(), duration);
    }
  }

  /* -----------------------------------------------------------------------
     2. Interactive Starry Sky & Physical Pyrotechnic Fireworks Engine
        - Pre-rendered HDR radial glow sprites (60fps on mobile WeChat)
        - 5 realistic 3D spherical pyrotechnic shell types
        - Curved molten trails with blackbody cooling + splashing micro-sparks
        - Localized sky illumination, shockwave flashes & illuminated smoke
     ----------------------------------------------------------------------- */
  class StarrySkyEngine {
    constructor(canvas, audioHooks = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.audio = audioHooks;
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.stars = [];
      this.shootingStars = [];
      this.sparkles = [];
      this.rockets = [];
      this.fireworkSparks = [];
      this.embers = [];
      this.burstFlashes = [];
      this.smokePuffs = [];

      this.finaleMode = false;
      this.lastAutoFirework = 0;
      this.lastShootingStar = performance.now();
      this.shellCycle = 0;

      this.glowSprites = this.buildGlowSprites();
      this.palettes = [
        {
          name: 'imperialGold',
          head: '#fffdf2',
          mid: '#ffd87a',
          tail: '#f59532',
          cool: '#b83c12',
          glow: 'rgba(255, 206, 112, 1)',
          smoke: [255, 210, 140],
          sprite: 'gold'
        },
        {
          name: 'roseChampagne',
          head: '#fff7f3',
          mid: '#ffb0bd',
          tail: '#f06884',
          cool: '#9e2645',
          glow: 'rgba(255, 162, 184, 1)',
          smoke: [255, 176, 192],
          sprite: 'rose'
        },
        {
          name: 'kamuroWillow',
          head: '#fff9df',
          mid: '#f7c96a',
          tail: '#e6842c',
          cool: '#9c3210',
          glow: 'rgba(255, 186, 92, 1)',
          smoke: [250, 196, 128],
          sprite: 'amber'
        },
        {
          name: 'celestialSilver',
          head: '#ffffff',
          mid: '#c4deff',
          tail: '#6ea8ff',
          cool: '#2e5ec4',
          glow: 'rgba(168, 208, 255, 1)',
          smoke: [176, 208, 255],
          sprite: 'ice'
        },
        {
          name: 'jadeStarlight',
          head: '#f8fffc',
          mid: '#a6f2db',
          tail: '#4ec4a8',
          cool: '#e0a958',
          glow: 'rgba(154, 240, 212, 1)',
          smoke: [170, 235, 215],
          sprite: 'emerald'
        }
      ];

      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.raf = requestAnimationFrame((t) => this.loop(t));
    }

    buildGlowSprites() {
      const specs = {
        white: ['rgba(255,255,255,0.95)', 'rgba(255,244,212,0.44)', 'rgba(255,198,118,0.10)', 'rgba(255,168,82,0)'],
        gold: ['rgba(255,253,240,0.95)', 'rgba(255,214,120,0.46)', 'rgba(245,146,48,0.12)', 'rgba(200,82,18,0)'],
        amber: ['rgba(255,248,220,0.95)', 'rgba(255,168,72,0.48)', 'rgba(230,96,26,0.14)', 'rgba(160,38,10,0)'],
        rose: ['rgba(255,248,245,0.95)', 'rgba(255,168,186,0.46)', 'rgba(235,92,126,0.12)', 'rgba(156,28,62,0)'],
        ice: ['rgba(255,255,255,0.95)', 'rgba(180,218,255,0.46)', 'rgba(92,158,255,0.12)', 'rgba(38,84,196,0)'],
        emerald: ['rgba(248,255,250,0.95)', 'rgba(148,242,212,0.44)', 'rgba(66,196,164,0.11)', 'rgba(24,116,96,0)']
      };
      const sprites = {};
      Object.entries(specs).forEach(([key, stops]) => {
        const c = document.createElement('canvas');
        c.width = 48;
        c.height = 48;
        const gctx = c.getContext('2d');
        const g = gctx.createRadialGradient(24, 24, 0, 24, 24, 24);
        g.addColorStop(0, stops[0]);
        g.addColorStop(0.16, stops[1]);
        g.addColorStop(0.42, stops[2]);
        g.addColorStop(1, stops[3]);
        gctx.fillStyle = g;
        gctx.fillRect(0, 0, 48, 48);
        sprites[key] = c;
      });
      return sprites;
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.initStars();
    }

    initStars() {
      const count = Math.min(185, Math.max(105, Math.floor((this.width * this.height) / 3100)));
      const palette = [
        [248, 236, 206],
        [235, 242, 255],
        [198, 218, 255],
        [255, 224, 174]
      ];
      this.stars = [];
      for (let i = 0; i < count; i++) {
        const c = palette[Math.floor(Math.random() * palette.length)];
        const isBright = Math.random() < 0.14;
        this.stars.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: isBright ? 1.3 + Math.random() * 1.15 : 0.45 + Math.random() * 0.9,
          baseAlpha: isBright ? 0.55 + Math.random() * 0.35 : 0.18 + Math.random() * 0.45,
          speed: 0.0008 + Math.random() * 0.0022,
          phase: Math.random() * Math.PI * 2,
          color: c,
          isCross: isBright && Math.random() < 0.45
        });
      }
    }

    spawnShootingStar() {
      const startX = this.width * (0.2 + Math.random() * 0.75);
      const startY = this.height * (0.04 + Math.random() * 0.34);
      const angle = Math.PI * (0.68 + Math.random() * 0.12);
      const speed = 7 + Math.random() * 4.5;
      this.shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 68 + Math.random() * 64,
        alpha: 0.92,
        decay: 0.016 + Math.random() * 0.008
      });
    }

    spawnStardust(x, y, count = 16) {
      const colors = ['#fff5d6', '#ffd07e', '#eef4ff', '#ffaa5c'];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.7 + Math.random() * 2.6;
        this.sparkles.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          r: 1.0 + Math.random() * 1.6,
          alpha: 0.98,
          decay: 0.016 + Math.random() * 0.015,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }

    spawnGoldenBurst(x, y, count = 42) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.32;
        const speed = 1.6 + Math.random() * 5.2;
        this.embers.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.85,
          drag: 0.955,
          gravity: 0.065,
          r: 1.2 + Math.random() * 1.5,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.014,
          color: i % 3 === 0 ? '#fff9e6' : '#ffcf72',
          coolColor: '#f07828',
          strobe: Math.random() < 0.45,
          sprite: 'gold'
        });
      }
      this.burstFlashes.push({
        x,
        y,
        radius: 110,
        ringR: 8,
        ringMax: 78,
        alpha: 0.65,
        color: 'rgba(255, 212, 128, 1)',
        sprite: 'gold'
      });
    }

    spawnEmber(x, y, vx, vy, color, coolColor, sprite = 'gold', lifeDecay = 0.024, size = 1.15) {
      if (this.embers.length > 820) return;
      this.embers.push({
        x,
        y,
        px: x,
        py: y,
        vx,
        vy,
        drag: 0.945 + Math.random() * 0.025,
        gravity: 0.06 + Math.random() * 0.04,
        r: size * (0.75 + Math.random() * 0.65),
        alpha: 0.95,
        decay: lifeDecay * (0.78 + Math.random() * 0.55),
        color,
        coolColor,
        strobe: Math.random() < 0.65,
        sprite
      });
    }

    launchFirework(targetX, targetY, forcedStyle = null) {
      const x = targetX != null ? targetX : this.width * (0.14 + Math.random() * 0.72);
      const y = targetY != null ? targetY : this.height * (0.12 + Math.random() * 0.34);
      const startX = Math.max(24, Math.min(this.width - 24, x + (Math.random() - 0.5) * 90));
      const startY = this.height + 14;

      const styles = ['brocadeWillow', 'doublePeony', 'crackleCrown', 'goldenPalm', 'celestialSaturn'];
      const style = forcedStyle || styles[this.shellCycle++ % styles.length];

      // Choose rich palette harmonized with shell type
      let palette = this.palettes[Math.floor(Math.random() * this.palettes.length)];
      if (style === 'brocadeWillow' || style === 'goldenPalm') {
        palette = Math.random() < 0.6 ? this.palettes[0] : this.palettes[2];
      }

      // Ballistic launch physics: compute initial vy so shell naturally decelerates right at targetY
      const gravity = 0.24;
      const dy = Math.max(120, startY - y);
      const vy = -Math.sqrt(2 * gravity * dy);
      const frames = Math.max(22, Math.round(Math.abs(vy) / gravity));
      const vx = (x - startX) / frames;

      this.rockets.push({
        x: startX,
        y: startY,
        vx,
        vy,
        gravity,
        age: 0,
        maxAge: frames,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleAmp: 0.22 + Math.random() * 0.35,
        palette,
        style,
        trail: []
      });
    }

    addSpark(opts) {
      if (this.fireworkSparks.length > 980) {
        this.fireworkSparks.shift();
      }
      this.fireworkSparks.push({
        x: opts.x,
        y: opts.y,
        vx: opts.vx,
        vy: opts.vy,
        drag: opts.drag,
        gravity: opts.gravity,
        r: opts.r,
        depth: opts.depth != null ? opts.depth : 1,
        alpha: 1,
        age: 0,
        maxAge: opts.maxAge,
        trailMax: opts.trailMax || 9,
        trail: [{ x: opts.x, y: opts.y }],
        headColor: opts.headColor,
        midColor: opts.midColor,
        tailColor: opts.tailColor,
        coolColor: opts.coolColor,
        sprite: opts.sprite,
        shedRate: opts.shedRate || 0,
        crackleAt: opts.crackleAt || 0,
        crackleDone: false,
        strobe: !!opts.strobe
      });
    }

    explodeFirework(x, y, palette, style) {
      // Scale burst generously to viewport width while staying balanced on phones
      const scale = Math.min(1.18, Math.max(0.76, this.width / 410));

      // 1. Acoustic distant thump
      if (this.audio && this.audio.onBoom) {
        this.audio.onBoom(style === 'brocadeWillow' || style === 'doublePeony' ? 1.15 : 0.92);
      }

      // 2. Incandescent core flash + shockwave ring + localized sky illumination
      this.burstFlashes.push({
        x,
        y,
        radius: (250 + Math.random() * 80) * scale,
        ringR: 8,
        ringMax: (95 + Math.random() * 45) * scale,
        alpha: 0.92,
        color: palette.glow,
        sprite: palette.sprite
      });

      // 3. Illuminated physical smoke cloud puffs around burst point
      const puffCount = 6;
      for (let i = 0; i < puffCount; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * 34 * scale;
        this.smokePuffs.push({
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist,
          vx: Math.cos(ang) * 0.28,
          vy: Math.sin(ang) * 0.22 - 0.14,
          r: (32 + Math.random() * 36) * scale,
          grow: 0.55 + Math.random() * 0.4,
          alpha: 0.085 + Math.random() * 0.04,
          decay: 0.0014 + Math.random() * 0.0008,
          rgb: palette.smoke
        });
      }

      // 4. Instant center hot splash of micro-sparks (blast recoil!)
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (2.6 + Math.random() * 5.8) * scale;
        this.spawnEmber(
          x,
          y,
          Math.cos(a) * sp,
          Math.sin(a) * sp,
          palette.head,
          palette.tail,
          palette.sprite,
          0.028,
          1.3
        );
      }

      // 5. Shell-specific true 3D spherical pyrotechnic physics
      if (style === 'brocadeWillow') {
        const count = 128;
        for (let i = 0; i < count; i++) {
          // Uniform 3D spherical distribution (Fibonacci-jittered)
          const u = (i + 0.5) / count;
          const phi = Math.acos(1 - 2 * u) + (Math.random() - 0.5) * 0.18;
          const theta = Math.PI * (1 + Math.sqrt(5)) * i + (Math.random() - 0.5) * 0.28;
          const dx = Math.sin(phi) * Math.cos(theta);
          const dy = Math.cos(phi);
          const dz = Math.sin(phi) * Math.sin(theta);

          const depth = 0.68 + (dz + 1) * 0.32;
          const speed = (4.8 + Math.random() * 3.4) * scale * (0.78 + depth * 0.24);

          this.addSpark({
            x,
            y,
            vx: dx * speed,
            vy: dy * speed - 0.45,
            drag: 0.962,
            gravity: 0.082,
            r: (1.55 + Math.random() * 0.95) * depth,
            depth,
            maxAge: 78 + Math.floor(Math.random() * 32),
            trailMax: 13,
            headColor: palette.head,
            midColor: palette.mid,
            tailColor: palette.tail,
            coolColor: palette.cool,
            sprite: palette.sprite,
            shedRate: 0.34,
            strobe: Math.random() < 0.3
          });
        }
      } else if (style === 'doublePeony') {
        const innerPal = this.palettes[(this.palettes.indexOf(palette) + 1) % this.palettes.length];
        // Lush outer shell
        const outerCount = 112;
        for (let i = 0; i < outerCount; i++) {
          const u = (i + 0.5) / outerCount;
          const phi = Math.acos(1 - 2 * u) + (Math.random() - 0.5) * 0.14;
          const theta = Math.PI * (1 + Math.sqrt(5)) * i + (Math.random() - 0.5) * 0.22;
          const dx = Math.sin(phi) * Math.cos(theta);
          const dy = Math.cos(phi);
          const dz = Math.sin(phi) * Math.sin(theta);
          const depth = 0.7 + (dz + 1) * 0.3;
          const speed = (6.2 + Math.random() * 2.2) * scale;

          this.addSpark({
            x,
            y,
            vx: dx * speed,
            vy: dy * speed - 0.3,
            drag: 0.952,
            gravity: 0.056,
            r: (1.6 + Math.random() * 0.85) * depth,
            depth,
            maxAge: 62 + Math.floor(Math.random() * 22),
            trailMax: 10,
            headColor: palette.head,
            midColor: palette.mid,
            tailColor: palette.tail,
            coolColor: palette.cool,
            sprite: palette.sprite,
            shedRate: 0.22,
            strobe: Math.random() < 0.42
          });
        }
        // Bright contrasting inner pistil core
        const innerCount = 46;
        for (let i = 0; i < innerCount; i++) {
          const ang = (Math.PI * 2 * i) / innerCount + (Math.random() - 0.5) * 0.16;
          const r3d = 0.4 + Math.random() * 0.65;
          const speed = (2.6 + Math.random() * 1.9) * scale * r3d;
          this.addSpark({
            x,
            y,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            drag: 0.942,
            gravity: 0.04,
            r: 1.45 + Math.random() * 0.7,
            depth: 1.05,
            maxAge: 46 + Math.floor(Math.random() * 16),
            trailMax: 7,
            headColor: '#ffffff',
            midColor: innerPal.mid,
            tailColor: innerPal.tail,
            coolColor: innerPal.cool,
            sprite: innerPal.sprite,
            shedRate: 0.12,
            strobe: true
          });
        }
      } else if (style === 'crackleCrown') {
        // Primary blazing streamers that burst into secondary splashing crackle clusters!
        const count = 64;
        for (let i = 0; i < count; i++) {
          const u = (i + 0.5) / count;
          const phi = Math.acos(1 - 2 * u) + (Math.random() - 0.5) * 0.16;
          const theta = Math.PI * (1 + Math.sqrt(5)) * i;
          const dx = Math.sin(phi) * Math.cos(theta);
          const dy = Math.cos(phi);
          const dz = Math.sin(phi) * Math.sin(theta);
          const depth = 0.72 + (dz + 1) * 0.28;
          const speed = (5.4 + Math.random() * 2.7) * scale;
          const maxAge = 44 + Math.floor(Math.random() * 14);

          this.addSpark({
            x,
            y,
            vx: dx * speed,
            vy: dy * speed - 0.35,
            drag: 0.952,
            gravity: 0.058,
            r: (1.7 + Math.random() * 0.8) * depth,
            depth,
            maxAge,
            trailMax: 10,
            headColor: palette.head,
            midColor: palette.mid,
            tailColor: palette.tail,
            coolColor: palette.cool,
            sprite: palette.sprite,
            shedRate: 0.28,
            crackleAt: Math.floor(maxAge * 0.72)
          });
        }
      } else if (style === 'goldenPalm') {
        // Bold blazing thick palm fronds spraying dense cascading molten sparks
        const fronds = 16;
        for (let i = 0; i < fronds; i++) {
          const ang = (Math.PI * 2 * i) / fronds + (Math.random() - 0.5) * 0.18;
          const speed = (6.4 + Math.random() * 2.5) * scale;
          this.addSpark({
            x,
            y,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed - 0.75,
            drag: 0.958,
            gravity: 0.095,
            r: 2.7 + Math.random() * 0.9,
            depth: 1.15,
            maxAge: 68 + Math.floor(Math.random() * 18),
            trailMax: 14,
            headColor: '#ffffff',
            midColor: '#ffe08a',
            tailColor: '#ff9030',
            coolColor: '#b3360e',
            sprite: 'amber',
            shedRate: 0.92,
            crackleAt: 52
          });
        }
        // Accompanying delicate glittering star spray
        for (let i = 0; i < 42; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = (2.2 + Math.random() * 4.4) * scale;
          this.addSpark({
            x,
            y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            drag: 0.946,
            gravity: 0.048,
            r: 1.35,
            depth: 0.95,
            maxAge: 48 + Math.floor(Math.random() * 18),
            trailMax: 7,
            headColor: '#fffdf5',
            midColor: palette.mid,
            tailColor: palette.tail,
            coolColor: palette.cool,
            sprite: palette.sprite,
            strobe: true
          });
        }
      } else {
        // celestialSaturn: tilted 3D golden ring + pearl-rose core
        const tiltX = 0.52 + (Math.random() - 0.5) * 0.25;
        const tiltZ = (Math.random() - 0.5) * 0.75;
        const cosZ = Math.cos(tiltZ);
        const sinZ = Math.sin(tiltZ);
        const ringCount = 74;

        for (let i = 0; i < ringCount; i++) {
          const a = (Math.PI * 2 * i) / ringCount;
          const rx = Math.cos(a);
          const ry = Math.sin(a) * tiltX;
          const rz = Math.sin(a);
          const vx0 = rx * cosZ - ry * sinZ;
          const vy0 = rx * sinZ + ry * cosZ;
          const depth = 0.68 + (rz + 1) * 0.32;
          const speed = (6.4 + (Math.random() - 0.5) * 0.55) * scale;

          this.addSpark({
            x,
            y,
            vx: vx0 * speed,
            vy: vy0 * speed,
            drag: 0.954,
            gravity: 0.048,
            r: 1.75 * depth,
            depth,
            maxAge: 62 + Math.floor(Math.random() * 14),
            trailMax: 10,
            headColor: '#fffef5',
            midColor: '#ffda82',
            tailColor: '#f59836',
            coolColor: '#ad3b14',
            sprite: 'gold',
            shedRate: 0.24,
            strobe: i % 3 === 0
          });
        }

        const corePal = this.palettes[1];
        for (let i = 0; i < 48; i++) {
          const u = (i + 0.5) / 48;
          const phi = Math.acos(1 - 2 * u);
          const theta = Math.PI * (1 + Math.sqrt(5)) * i;
          const speed = (2.6 + Math.random() * 1.8) * scale;
          this.addSpark({
            x,
            y,
            vx: Math.sin(phi) * Math.cos(theta) * speed,
            vy: Math.cos(phi) * speed,
            drag: 0.945,
            gravity: 0.042,
            r: 1.4,
            depth: 1.0,
            maxAge: 50 + Math.floor(Math.random() * 16),
            trailMax: 7,
            headColor: corePal.head,
            midColor: corePal.mid,
            tailColor: corePal.tail,
            coolColor: corePal.cool,
            sprite: corePal.sprite,
            shedRate: 0.14,
            strobe: true
          });
        }
      }
    }

    launchSalvo(count = 5) {
      const grandOrder = ['brocadeWillow', 'doublePeony', 'crackleCrown', 'celestialSaturn', 'goldenPalm', 'brocadeWillow', 'crackleCrown'];
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const rx = this.width * (0.14 + (0.72 * i) / Math.max(1, count - 1) + (Math.random() - 0.5) * 0.08);
          const ry = this.height * (0.13 + Math.random() * 0.27);
          this.launchFirework(rx, ry, grandOrder[i % grandOrder.length]);
        }, i * 260);
      }
    }

    setFinaleMode(enabled) {
      this.finaleMode = enabled;
      if (enabled) {
        this.lastAutoFirework = performance.now();
        this.launchSalvo(5);
      }
    }

    drawBackdrop() {
      const ctx = this.ctx;
      const grad = ctx.createLinearGradient(0, 0, 0, this.height);
      grad.addColorStop(0, '#040814');
      grad.addColorStop(0.45, '#09142e');
      grad.addColorStop(0.82, '#0f1f44');
      grad.addColorStop(1, '#14264f');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);

      // Subtle diagonal Milky Way stardust veil
      ctx.save();
      ctx.translate(this.width * 0.52, this.height * 0.36);
      ctx.rotate(-0.48);
      const mw = ctx.createRadialGradient(0, 0, 12, 0, 0, Math.max(this.width, this.height) * 0.62);
      mw.addColorStop(0, 'rgba(130, 168, 232, 0.10)');
      mw.addColorStop(0.42, 'rgba(230, 193, 120, 0.045)');
      mw.addColorStop(1, 'rgba(9, 19, 43, 0)');
      ctx.fillStyle = mw;
      ctx.scale(1.6, 0.45);
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(this.width, this.height) * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    loop(now) {
      const ctx = this.ctx;
      this.drawBackdrop();

      // 1. Twinkling Stars
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const alpha = Math.max(
          0.08,
          Math.min(1, s.baseAlpha + Math.sin(now * s.speed + s.phase) * 0.32)
        );
        const [r, g, b] = s.color;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.isCross && alpha > 0.62) {
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.38})`;
          ctx.lineWidth = 0.7;
          const arm = s.r * 3.1;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
      }

      // 2. Illuminated Pyrotechnic Smoke Plumes (behind bright sparks for physical depth)
      for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
        const sm = this.smokePuffs[i];
        sm.x += sm.vx;
        sm.y += sm.vy;
        sm.r += sm.grow;
        sm.alpha -= sm.decay;
        if (sm.alpha <= 0) {
          this.smokePuffs.splice(i, 1);
          continue;
        }
        const sg = ctx.createRadialGradient(sm.x, sm.y, 0, sm.x, sm.y, sm.r);
        sg.addColorStop(0, `rgba(${sm.rgb[0]}, ${sm.rgb[1]}, ${sm.rgb[2]}, ${sm.alpha})`);
        sg.addColorStop(0.55, `rgba(${sm.rgb[0]}, ${sm.rgb[1]}, ${sm.rgb[2]}, ${sm.alpha * 0.35})`);
        sg.addColorStop(1, 'rgba(10, 18, 40, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Occasional Shooting Stars
      if (now - this.lastShootingStar > 5200 + Math.random() * 2800) {
        this.spawnShootingStar();
        this.lastShootingStar = now;
      }
      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const m = this.shootingStars[i];
        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= m.decay;

        const tailX = m.x - m.vx * (m.length / 10);
        const tailY = m.y - m.vy * (m.length / 10);
        const mg = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        mg.addColorStop(0, `rgba(255, 246, 224, ${Math.max(0, m.alpha)})`);
        mg.addColorStop(1, 'rgba(255, 246, 224, 0)');
        ctx.strokeStyle = mg;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        if (m.alpha <= 0) this.shootingStars.splice(i, 1);
      }

      // 4. Auto Choreographed Fireworks in Finale Mode
      if (this.finaleMode && now - this.lastAutoFirework > 1500) {
        this.launchFirework();
        if (Math.random() < 0.42) {
          setTimeout(() => {
            if (this.finaleMode) this.launchFirework();
          }, 320);
        }
        this.lastAutoFirework = now;
      }

      // --- Additive HDR Pyrotechnics Pass ---
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 5. Detonation Sky Illumination, Incandescent Core & Shockwave Ring
      for (let i = this.burstFlashes.length - 1; i >= 0; i--) {
        const fl = this.burstFlashes[i];
        fl.alpha *= 0.79;
        fl.ringR += (fl.ringMax - fl.ringR) * 0.25;

        if (fl.alpha < 0.015) {
          this.burstFlashes.splice(i, 1);
          continue;
        }

        // Localized atmospheric glow illuminating night sky around explosion
        const skyGlow = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fl.radius);
        skyGlow.addColorStop(0, `rgba(255, 244, 218, ${fl.alpha * 0.28})`);
        skyGlow.addColorStop(0.26, fl.color.replace(', 1)', `, ${fl.alpha * 0.16})`));
        skyGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = skyGlow;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.radius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp snappy incandescent flash center
        const sp = this.glowSprites[fl.sprite] || this.glowSprites.white;
        const coreSize = 26 * fl.alpha;
        ctx.globalAlpha = Math.min(0.95, fl.alpha);
        ctx.drawImage(sp, fl.x - coreSize, fl.y - coreSize, coreSize * 2, coreSize * 2);

        // Delicate hot shockwave ring
        if (fl.alpha > 0.14) {
          ctx.globalAlpha = fl.alpha * 0.34;
          ctx.strokeStyle = '#fff3d6';
          ctx.lineWidth = 1.3 * fl.alpha;
          ctx.beginPath();
          ctx.arc(fl.x, fl.y, fl.ringR, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // 6. Rising Mortar Shells with Fiery Wobble Trail & Shedding Sparks
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const rk = this.rockets[i];
        rk.trail.push({ x: rk.x, y: rk.y });
        if (rk.trail.length > 16) rk.trail.shift();

        rk.age += 1;
        const wobble = Math.sin(rk.age * 0.48 + rk.wobblePhase) * rk.wobbleAmp;
        rk.x += rk.vx + wobble;
        rk.y += rk.vy;
        rk.vy += rk.gravity;

        // Shed sizzling orange-gold sparks off the ascending comet tail!
        for (let s = 0; s < 2; s++) {
          this.spawnEmber(
            rk.x + (Math.random() - 0.5) * 2.5,
            rk.y + 3,
            (Math.random() - 0.5) * 1.5 - rk.vx * 0.15,
            0.8 + Math.random() * 1.7,
            '#fff0c2',
            '#ff7b24',
            'amber',
            0.048,
            0.95
          );
        }

        // Curved molten ascending trail
        for (let t = 1; t < rk.trail.length; t++) {
          const p0 = rk.trail[t - 1];
          const p1 = rk.trail[t];
          const ratio = t / rk.trail.length;
          ctx.globalAlpha = ratio * 0.82;
          ctx.strokeStyle = ratio > 0.7 ? '#fff7dc' : '#ffad4d';
          ctx.lineWidth = 0.7 + ratio * 1.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }

        // Crisp white-hot mortar shell bead
        ctx.globalAlpha = 0.92;
        const shellGlow = this.glowSprites.white;
        ctx.drawImage(shellGlow, rk.x - 9, rk.y - 9, 18, 18);

        if (rk.age >= rk.maxAge || rk.vy >= -0.6) {
          this.explodeFirework(rk.x, rk.y, rk.palette, rk.style);
          this.rockets.splice(i, 1);
        }
      }

      // 7. Primary 3D Firework Streamers (Multi-Segment Molten Ribbons + Glowing Bead Tips)
      for (let i = this.fireworkSparks.length - 1; i >= 0; i--) {
        const sp = this.fireworkSparks[i];
        sp.age += 1;
        sp.vx *= sp.drag;
        sp.vy = sp.vy * sp.drag + sp.gravity;
        sp.x += sp.vx;
        sp.y += sp.vy;

        sp.trail.push({ x: sp.x, y: sp.y });
        if (sp.trail.length > sp.trailMax + 4) sp.trail.shift();

        const lifeFrac = sp.age / sp.maxAge;
        sp.alpha = Math.max(0, 1 - Math.pow(lifeFrac, 1.85));

        // Continuously shed flying splashing micro-sparks along fast streamers!
        if (sp.shedRate > 0 && lifeFrac < 0.78 && Math.random() < sp.shedRate) {
          const speedMag = Math.hypot(sp.vx, sp.vy);
          this.spawnEmber(
            sp.x,
            sp.y,
            sp.vx * 0.22 + (Math.random() - 0.5) * (1.35 + speedMag * 0.28),
            sp.vy * 0.22 + (Math.random() - 0.5) * (1.35 + speedMag * 0.28),
            lifeFrac < 0.35 ? sp.headColor : sp.midColor,
            sp.coolColor,
            sp.sprite,
            0.036 + Math.random() * 0.02,
            0.9
          );
        }

        // Secondary crackle detonation (火花四溅炸裂!)
        if (sp.crackleAt > 0 && !sp.crackleDone && sp.age >= sp.crackleAt) {
          sp.crackleDone = true;
          const crackCount = 7;
          for (let c = 0; c < crackCount; c++) {
            const ca = (Math.PI * 2 * c) / crackCount + (Math.random() - 0.5) * 0.65;
            const cs = 1.8 + Math.random() * 3.5;
            this.spawnEmber(
              sp.x,
              sp.y,
              Math.cos(ca) * cs + sp.vx * 0.22,
              Math.sin(ca) * cs + sp.vy * 0.22,
              '#ffffff',
              sp.tailColor,
              'white',
              0.04,
              1.15
            );
          }
          if (Math.random() < 0.16 && this.audio && this.audio.onCrackle) {
            this.audio.onCrackle();
          }
        }

        if (sp.age >= sp.maxAge || sp.alpha <= 0.01) {
          this.fireworkSparks.splice(i, 1);
          continue;
        }

        const flicker = sp.strobe && lifeFrac > 0.32
          ? (Math.sin(sp.age * 1.9 + i) > 0 ? 1 : 0.28)
          : (Math.random() < 0.12 ? 0.7 : 1);
        const visAlpha = sp.alpha * flicker;

        // Draw curved multi-segment blackbody cooling ribbon trail
        const tlen = sp.trail.length;
        if (tlen >= 2) {
          ctx.lineCap = 'round';
          for (let t = 1; t < tlen; t++) {
            const p0 = sp.trail[t - 1];
            const p1 = sp.trail[t];
            const segRatio = t / (tlen - 1);
            const segAlpha = visAlpha * Math.pow(segRatio, 1.55);
            if (segAlpha < 0.02) continue;

            let col;
            if (segRatio > 0.85 && lifeFrac < 0.48) {
              col = sp.headColor;
            } else if (segRatio > 0.45 && lifeFrac < 0.72) {
              col = sp.midColor;
            } else if (lifeFrac < 0.84) {
              col = sp.tailColor;
            } else {
              col = sp.coolColor;
            }

            // Soft subtle luminous aura around hot half of ribbon
            if (segRatio > 0.5) {
              ctx.globalAlpha = segAlpha * 0.24;
              ctx.strokeStyle = sp.tailColor;
              ctx.lineWidth = sp.r * (1.1 + segRatio * 1.15);
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.stroke();
            }

            // Razor-sharp incandescent molten filament
            ctx.globalAlpha = segAlpha * 0.92;
            ctx.strokeStyle = col;
            ctx.lineWidth = Math.max(0.5, sp.r * (0.28 + segRatio * 0.65));
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        // Physical glowing incandescent head bead (tight & diamond-sharp, no white blobbing)
        if (visAlpha > 0.12) {
          const glowImg = this.glowSprites[lifeFrac < 0.18 ? 'white' : sp.sprite] || this.glowSprites.gold;
          const haloR = (2.8 + sp.r * 1.95) * (0.65 + (1 - lifeFrac) * 0.45);
          ctx.globalAlpha = visAlpha * 0.68;
          ctx.drawImage(glowImg, sp.x - haloR, sp.y - haloR, haloR * 2, haloR * 2);

          if (lifeFrac < 0.72) {
            ctx.globalAlpha = visAlpha * 0.95;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, Math.max(0.65, sp.r * 0.46), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 8. Splashing Secondary Micro-Sparks & Falling Molten Embers (火花四溅!)
      for (let i = this.embers.length - 1; i >= 0; i--) {
        const em = this.embers[i];
        em.px = em.x;
        em.py = em.y;
        em.vx = em.vx * em.drag + (Math.random() - 0.5) * 0.09;
        em.vy = em.vy * em.drag + em.gravity;
        em.x += em.vx;
        em.y += em.vy;
        em.alpha -= em.decay;

        if (em.alpha <= 0.01) {
          this.embers.splice(i, 1);
          continue;
        }

        const flicker = em.strobe && Math.random() < 0.34 ? 0.22 : 1;
        const ea = em.alpha * flicker;
        ctx.globalAlpha = ea;
        ctx.strokeStyle = em.alpha > 0.45 ? em.color : em.coolColor;
        ctx.lineWidth = Math.max(0.6, em.r * (0.45 + em.alpha * 0.52));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(em.px, em.py);
        ctx.lineTo(em.x, em.y);
        ctx.stroke();

        // Crisp pinpoint sparkle on splashing embers
        if (em.alpha > 0.55 && flicker > 0.5) {
          const spImg = this.glowSprites[em.sprite] || this.glowSprites.gold;
          const sr = em.r * 2.4;
          ctx.globalAlpha = ea * 0.55;
          ctx.drawImage(spImg, em.x - sr, em.y - sr, sr * 2, sr * 2);
        }
      }

      // 9. Ambient Touch Stardust Sparkles
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const p = this.sparkles[i];
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy = p.vy * 0.965 + 0.022;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          this.sparkles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.r * 0.85;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        const spImg = this.glowSprites.gold;
        const sr = p.r * 4.2;
        ctx.globalAlpha = p.alpha * 0.72;
        ctx.drawImage(spImg, p.x - sr, p.y - sr, sr * 2, sr * 2);
      }

      ctx.restore();
      this.raf = requestAnimationFrame((t) => this.loop(t));
    }
  }

  /* -----------------------------------------------------------------------
     3. 4-Act Scene Controller & Touch Interactions
     ----------------------------------------------------------------------- */
  const music = new StarlightMusicBox();
  const sky = new StarrySkyEngine(document.getElementById('sky-canvas'), {
    onBoom: (intensity) => music.playFireworkBoom(intensity),
    onCrackle: () => music.playCrackleBurst()
  });

  const ambientGlow = document.getElementById('ambient-glow');
  const topBar = document.getElementById('top-bar');
  const audioToggle = document.getElementById('audio-toggle');
  const audioLabel = document.getElementById('audio-label');
  const topBackBtn = document.getElementById('top-back-btn');
  const topBackLabel = document.getElementById('top-back-label');

  const scenes = {
    intro: document.getElementById('scene-intro'),
    story: document.getElementById('scene-story'),
    envelope: document.getElementById('scene-envelope'),
    letter: document.getElementById('scene-letter'),
    finale: document.getElementById('scene-finale')
  };

  let currentScene = 'intro';
  let currentChapter = 0;
  let envelopeOpened = false;
  let wishMade = false;

  function syncAudioUI(playing) {
    audioToggle.classList.toggle('is-playing', playing);
    audioToggle.setAttribute('aria-pressed', String(playing));
    audioLabel.textContent = playing ? '星河奏响' : '星河乐章';
  }

  audioToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const playing = music.toggle();
    syncAudioUI(playing);
  });

  function goToScene(name) {
    if (!scenes[name]) return;
    currentScene = name;

    Object.entries(scenes).forEach(([key, el]) => {
      const active = key === name;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-hidden', String(!active));
    });

    // Warm candlelight ambiance during Envelope & Letter
    ambientGlow.classList.toggle('is-warm', name === 'envelope' || name === 'letter');
    topBar.classList.toggle('has-scrim', name === 'letter');

    // Fireworks auto-choreography only in Finale
    sky.setFinaleMode(name === 'finale');

    // Update top-left back navigation cleanly
    const backConfig = {
      intro: null,
      story: { label: '星河首页', target: 'intro' },
      envelope: { label: '星光绘本', target: 'story' },
      letter: { label: '信封', target: 'envelope' },
      finale: { label: '重读来信', target: 'letter' }
    };

    const cfg = backConfig[name];
    if (cfg) {
      topBackBtn.classList.remove('is-hidden');
      topBackLabel.textContent = cfg.label;
      topBackBtn.dataset.target = cfg.target;
    } else {
      topBackBtn.classList.add('is-hidden');
    }

    if (name === 'envelope') {
      resetEnvelopeVisual();
    }
    if (name === 'letter') {
      const scroller = document.getElementById('letter-scroll');
      if (scroller) scroller.scrollTop = 0;
    }
  }

  topBackBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const target = topBackBtn.dataset.target;
    if (target) goToScene(target);
  });

  /* --- ACT 0: Ignite Entrance Orb --- */
  const igniteBtn = document.getElementById('ignite-btn');
  igniteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const rect = igniteBtn.getBoundingClientRect();
    sky.spawnGoldenBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 38);
    sky.spawnShootingStar();

    // Start gentle music-box on first interaction
    music.playSparkle();
    const started = music.start();
    syncAudioUI(started);

    setTimeout(() => {
      setChapter(0);
      goToScene('story');
    }, 420);
  });

  /* --- ACT 1: 3-Chapter Storybook Gallery + Swipe --- */
  const storyCards = Array.from(document.querySelectorAll('.story-card'));
  const progressStars = Array.from(document.querySelectorAll('.progress-star'));
  const storyPrevBtn = document.getElementById('story-prev-btn');
  const storyNextBtn = document.getElementById('story-next-btn');
  const storyNextLabel = document.getElementById('story-next-label');
  const swipeTip = document.getElementById('swipe-tip');
  const storyViewport = document.getElementById('story-viewport');

  function setChapter(index) {
    currentChapter = Math.max(0, Math.min(storyCards.length - 1, index));

    storyCards.forEach((card, i) => {
      card.classList.toggle('is-current', i === currentChapter);
      card.classList.toggle('is-prev', i < currentChapter);
    });

    progressStars.forEach((star, i) => {
      star.classList.toggle('is-active', i === currentChapter);
      star.classList.toggle('is-visited', i < currentChapter);
      star.setAttribute('aria-selected', String(i === currentChapter));
    });

    storyPrevBtn.classList.toggle('is-hidden', currentChapter === 0);

    if (currentChapter === storyCards.length - 1) {
      storyNextLabel.textContent = '查收星河来信';
      swipeTip.textContent = '信笺已在前方';
    } else {
      storyNextLabel.textContent = '下一幕';
      swipeTip.textContent = '左右轻滑翻页';
    }
  }

  progressStars.forEach((star) => {
    star.addEventListener('click', (e) => {
      e.stopPropagation();
      setChapter(Number(star.dataset.index));
    });
  });

  storyPrevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (currentChapter > 0) setChapter(currentChapter - 1);
  });

  storyNextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (currentChapter < storyCards.length - 1) {
      setChapter(currentChapter + 1);
    } else {
      const rect = storyNextBtn.getBoundingClientRect();
      sky.spawnGoldenBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
      goToScene('envelope');
    }
  });

  // Smooth horizontal touch swipe on storybook viewport
  let touchStartX = 0;
  let touchStartY = 0;
  storyViewport.addEventListener('touchstart', (e) => {
    if (!e.touches.length) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  storyViewport.addEventListener('touchend', (e) => {
    if (!e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        if (currentChapter < storyCards.length - 1) {
          setChapter(currentChapter + 1);
        } else {
          goToScene('envelope');
        }
      } else if (currentChapter > 0) {
        setChapter(currentChapter - 1);
      }
    }
  }, { passive: true });

  /* --- ACT 2: Wax-Seal Envelope Unsealing Ritual --- */
  const envelopeStage = document.getElementById('envelope-stage');
  const envelope3d = document.getElementById('envelope-3d');
  const waxSeal = document.getElementById('wax-seal');
  const envelopeHint = document.getElementById('envelope-hint');

  function resetEnvelopeVisual() {
    envelopeOpened = false;
    envelope3d.classList.remove('is-opening');
    envelopeHint.textContent = '轻触火漆印 · 拆开这封星河来信';
    envelopeHint.style.opacity = '0.85';
  }

  function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;

    const sealRect = waxSeal.getBoundingClientRect();
    sky.spawnGoldenBurst(sealRect.left + sealRect.width / 2, sealRect.top + sealRect.height / 2, 42);
    music.playUnsealChord();

    envelope3d.classList.add('is-opening');
    envelopeHint.textContent = '火漆已启 · 正在展开信笺...';

    setTimeout(() => {
      goToScene('letter');
    }, 1150);
  }

  envelopeStage.addEventListener('click', (e) => {
    e.stopPropagation();
    openEnvelope();
  });
  envelopeStage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });

  /* --- ACT 3: Letter Actions --- */
  const toFinaleBtn = document.getElementById('to-finale-btn');
  const letterRevisitStory = document.getElementById('letter-revisit-story');

  toFinaleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    music.playWishChord();
    goToScene('finale');
  });

  letterRevisitStory.addEventListener('click', (e) => {
    e.stopPropagation();
    setChapter(0);
    goToScene('story');
  });

  /* --- ACT 4: Fireworks Finale & Interactive Wish Candle --- */
  const wishCandleBtn = document.getElementById('wish-candle-btn');
  const wishCandleVisual = document.getElementById('wish-candle-visual');
  const wishLabel = document.getElementById('wish-label');
  const launchSalvoBtn = document.getElementById('launch-salvo-btn');
  const finaleReadLetter = document.getElementById('finale-read-letter');
  const finaleViewStory = document.getElementById('finale-view-story');

  wishCandleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const rect = wishCandleBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + 28;

    if (!wishMade) {
      wishMade = true;
      wishCandleVisual.classList.add('is-blown');
      wishLabel.textContent = '心愿已寄往星河 · 愿你岁岁常欢愉 ✦';
      sky.spawnGoldenBurst(cx, cy, 36);
      sky.launchSalvo(7);
      music.playWishChord();
    } else {
      // Allow gently relighting the candle to make another wish
      wishMade = false;
      wishCandleVisual.classList.remove('is-blown');
      wishLabel.textContent = '烛光重燃 · 再许一个 21 岁的心愿';
      sky.spawnStardust(cx, cy, 20);
      music.playSparkle();
    }
  });

  launchSalvoBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sky.launchSalvo(6);
    music.playSparkle();
  });

  finaleReadLetter.addEventListener('click', (e) => {
    e.stopPropagation();
    goToScene('letter');
  });

  finaleViewStory.addEventListener('click', (e) => {
    e.stopPropagation();
    setChapter(0);
    goToScene('story');
  });

  /* --- Global Sky Tap: Stardust Everywhere & Custom Fireworks in Finale --- */
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, .envelope-stage, .letter-paper')) return;
    if (currentScene === 'finale') {
      sky.launchFirework(e.clientX, Math.min(e.clientY, window.innerHeight * 0.58));
      sky.spawnStardust(e.clientX, e.clientY, 10);
    } else {
      sky.spawnStardust(e.clientX, e.clientY, 14);
    }
  });

  /* --- Desktop Keyboard Convenience --- */
  document.addEventListener('keydown', (e) => {
    if (currentScene === 'story') {
      if (e.key === 'ArrowRight') {
        if (currentChapter < storyCards.length - 1) setChapter(currentChapter + 1);
        else goToScene('envelope');
      } else if (e.key === 'ArrowLeft' && currentChapter > 0) {
        setChapter(currentChapter - 1);
      }
    }
  });
})();
