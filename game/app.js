// app.js — pengikat awal: membuat state, kanvas, dan putaran gambar.
// Satu pekerjaan: menyalakan permainan dan menjaga putaran tetap jalan.
function boot() {
  var canvas = document.getElementById('game');
  canvas.width = CFG.W;
  canvas.height = CFG.H;
  ctx = canvas.getContext('2d');
  canvas.style.cursor = 'none';

  var state = createState();
  window.__game = state; // dipakai playtest otomatis

  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot');
  if (shot) {
    applyShot(state, shot);
  } else {
    startDay(state);
  }

  bindInput(canvas, state);

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    state.time += dt;
    if (!state.shot) AudioSys.musicTick(seasonOf(state.day).id, dt);
    draw(state);
    if (state.shot) drawShotCursor(state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

document.addEventListener('DOMContentLoaded', boot);
