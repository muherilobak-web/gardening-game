// audio.js — suara dari kode (WebAudio), tanpa berkas suara.
// Satu pekerjaan: bunyi tetes, petik, lonceng, kicau, dan musik musim.
var AudioSys = {
  ctx: null, enabled: true, musicTimer: 0,

  unlock: function () {
    if (this.ctx) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    } catch (e) { this.ctx = null; }
  },

  tone: function (freq, dur, type, vol, slideTo) {
    if (!this.ctx || !this.enabled) return;
    try {
      var t = this.ctx.currentTime;
      var o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(vol || 0.08, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(t); o.stop(t + dur);
    } catch (e) { /* suara tidak pernah boleh mematikan permainan */ }
  },

  drop: function () { this.tone(620, 0.16, 'sine', 0.10, 240); this.tone(900, 0.08, 'sine', 0.04, 500); },
  pluck: function () { this.tone(520, 0.12, 'triangle', 0.10, 780); },
  plant: function () { this.tone(300, 0.1, 'sine', 0.07, 420); },
  coin: function () { this.tone(880, 0.1, 'sine', 0.08); this.tone(1320, 0.16, 'sine', 0.06); },
  bell: function () { this.tone(660, 0.5, 'sine', 0.07); this.tone(990, 0.6, 'sine', 0.05); },
  chirp: function () { this.tone(2400, 0.09, 'sine', 0.03, 3200); this.tone(2800, 0.07, 'sine', 0.025, 2100); },
  shoo: function () { this.tone(400, 0.15, 'square', 0.04, 900); },

  // Musik latar lembut: satu nada pentatonik tiap beberapa detik,
  // nadanya bergeser mengikuti musim.
  musicTick: function (seasonId, dt) {
    if (!this.ctx || !this.enabled) return;
    this.musicTimer += dt;
    if (this.musicTimer < 3.2) return;
    this.musicTimer = 0;
    var scales = {
      spring: [523, 587, 659, 784, 880],
      summer: [587, 659, 740, 880, 988],
      autumn: [440, 523, 587, 659, 784],
      winter: [392, 440, 523, 587, 659]
    };
    var scale = scales[seasonId] || scales.spring;
    var note = scale[Math.floor(Math.random() * scale.length)];
    this.tone(note, 1.4, 'sine', 0.025);
  }
};
