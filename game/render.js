// render.js — menggambar seluruh permainan di kanvas.
// Satu pekerjaan: mengubah state menjadi gambar.
var ctx = null;

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(str, x, y, size, color, align, bold) {
  ctx.fillStyle = color || '#2b2118';
  ctx.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Geometri baris panel, dipakai juga oleh input.js.
function seedRowRect(i) {
  var L = CFG.LAYOUT.seedBag;
  return { x: L.x + 8, y: L.y + 36 + i * 64, w: L.w - 16, h: 58 };
}
function toolRowRect(i) {
  var L = CFG.LAYOUT.tools;
  return { x: L.x + 8, y: L.y + 36 + i * 56, w: L.w - 16, h: 50 };
}
function endDayButtonRect() {
  return { x: 1108, y: 8, w: 164, h: 30 };
}
function muteButtonRect() {
  return { x: 1044, y: 8, w: 56, h: 30 };
}

function draw(state) {
  var season = seasonOf(state.day);
  drawSky(state, season);
  drawHills(state, season);
  drawDecor(state, season);
  drawPlots(state, season);
  drawDecorLabels(state); // label hiasan di atas petak, dengan latar terang
  drawWeatherFx(state, season);
  drawTopBar(state, season);
  drawCalendar(state);
  drawSeedBag(state);
  drawTools(state);
  drawOrders(state);
  drawBasket(state);
  drawStatus(state);
  if (state.mode === 'night') drawNightPanel(state);
  if (state.mode === 'end') drawEndPanel(state);
  drawCursor(state);
}

function drawSky(state, season) {
  var g = ctx.createLinearGradient(0, 0, 0, 500);
  var fest = isFestivalDay(state.day) || state.shot === 'festival';
  if (fest) { g.addColorStop(0, '#ff9e5e'); g.addColorStop(1, '#ffd9a0'); }
  else { g.addColorStop(0, season.sky[0]); g.addColorStop(1, season.sky[1]); }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  // Matahari / bulan kecil.
  ctx.fillStyle = state.weather === 'rain' ? '#f5d76e' : '#ffd94d';
  ctx.beginPath(); ctx.arc(1180, 70, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  if (state.weather === 'cloudy' || state.weather === 'rain') {
    ctx.beginPath(); ctx.ellipse(300, 80, 70, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(700, 60, 90, 20, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHills(state, season) {
  ctx.fillStyle = season.hill;
  ctx.beginPath(); ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(320, 560, 640, 620);
  ctx.quadraticCurveTo(960, 680, 1280, 600);
  ctx.lineTo(1280, 800); ctx.lineTo(0, 800); ctx.closePath(); ctx.fill();
  // Pagar kayu rendah mengelilingi kebun.
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(204, 640); ctx.lineTo(1076, 640); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(204, 628); ctx.lineTo(1076, 628); ctx.stroke();
  ctx.fillStyle = '#8a6a42';
  for (var x = 210; x <= 1070; x += 60) ctx.fillRect(x, 614, 6, 34);
  // Pohon di kiri dan kanan kebun.
  drawTree(180, 300, season); drawTree(1100, 320, season); drawTree(1120, 520, season);
  if (isFestivalDay(state.day) || state.shot === 'festival') {
    for (var i = 0; i < 8; i++) {
      var lx = 230 + i * 110;
      ctx.fillStyle = '#ff8c2e';
      ctx.beginPath(); ctx.arc(lx, 606, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,180,80,0.5)';
      ctx.beginPath(); ctx.arc(lx, 606, 16, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawTree(x, y, season) {
  ctx.fillStyle = '#6e4a2c'; ctx.fillRect(x - 5, y, 10, 34);
  ctx.fillStyle = season.id === 'autumn' ? '#e07b39' : season.id === 'winter' ? '#dfe9f2' : '#4e9e4a';
  ctx.beginPath(); ctx.arc(x, y - 8, 30, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 20, y + 6, 20, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 20, y + 6, 20, 0, Math.PI * 2); ctx.fill();
}

function drawDecor(state, season) {
  var D = CFG.DECOR;
  // Kolam kecil — klik dengan kaleng untuk isi ulang tangki.
  ctx.fillStyle = '#7ec8e3';
  ctx.beginPath(); ctx.ellipse(D.pond.x + 35, D.pond.y + 16, 38, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a5dcf0';
  ctx.beginPath(); ctx.ellipse(D.pond.x + 28, D.pond.y + 13, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Label digambar belakangan (drawDecorLabels, setelah petak) supaya tidak tertutup petak.
  // Gudang alat.
  ctx.fillStyle = '#a9744f'; ctx.fillRect(D.shed.x, D.shed.y, D.shed.w, D.shed.h);
  ctx.fillStyle = '#7d4f2e';
  ctx.beginPath(); ctx.moveTo(D.shed.x - 4, D.shed.y); ctx.lineTo(D.shed.x + 32, D.shed.y - 14); ctx.lineTo(D.shed.x + 68, D.shed.y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d3a22'; ctx.fillRect(D.shed.x + 24, D.shed.y + 18, 16, 22);
  // Tumpukan kompos.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath(); ctx.ellipse(D.compost.x + 28, D.compost.y + 22, 28, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4e9e4a';
  ctx.beginPath(); ctx.ellipse(D.compost.x + 20, D.compost.y + 14, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Orang-orangan sawah.
  var sx = D.scarecrow.x, sy = D.scarecrow.y;
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + 34); ctx.moveTo(sx - 14, sy + 10); ctx.lineTo(sx + 14, sy + 10); ctx.stroke();
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(sx, sy - 4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4e9e4a'; ctx.fillRect(sx - 13, sy + 8, 26, 12);
}

// Label hiasan — digambar SETELAH petak, supaya tidak tertutup petak baris
// pertama. Latar terang kecil menjaga huruf tetap terbaca di atas tanah.
function drawDecorLabels(state) {
  var D = CFG.DECOR;
  var labels = [
    { str: 'Kolam', x: D.pond.x + 35, y: D.pond.y + 38, color: '#3d6b7a' },
    { str: 'Gudang', x: D.shed.x + 32, y: D.shed.y + 50, color: '#5d3a22' },
    { str: 'Kompos x' + state.world.compost, x: D.compost.x + 28, y: D.compost.y + 44, color: '#4e5d3a' }
  ];
  for (var i = 0; i < labels.length; i++) {
    var lb = labels[i];
    ctx.font = '11px sans-serif';
    var w = ctx.measureText(lb.str).width;
    ctx.fillStyle = 'rgba(255,251,240,0.92)';
    rr(lb.x - w / 2 - 4, lb.y - 8, w + 8, 16, 5); ctx.fill();
    text(lb.str, lb.x, lb.y, 11, lb.color, 'center');
  }
}

function soilColor(plot, season) {
  if (plot.moisture >= 70) return '#4a2f1c';
  if (plot.moisture >= 40) return '#6b4a2c';
  if (plot.moisture >= 20) return '#8a6a42';
  return '#a8875e';
}

function drawPlots(state, season) {
  var plots = state.world.plots;
  for (var i = 0; i < plots.length; i++) {
    var p = plots[i];
    ctx.fillStyle = soilColor(p, season);
    rr(p.x, p.y, p.w, p.h, 12); ctx.fill();
    // Garis tanam.
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2;
    for (var l = 1; l < 4; l++) {
      ctx.beginPath(); ctx.moveTo(p.x + 12, p.y + l * p.h / 4);
      ctx.lineTo(p.x + p.w - 12, p.y + l * p.h / 4); ctx.stroke();
    }
    // Tanah kering retak.
    if (p.moisture < 20 && !p.plant) {
      ctx.strokeStyle = '#5d4026'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.x + 40, p.y + 30); ctx.lineTo(p.x + 70, p.y + 60); ctx.lineTo(p.x + 55, p.y + 95); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.x + 130, p.y + 40); ctx.lineTo(p.x + 110, p.y + 80); ctx.lineTo(p.x + 140, p.y + 105); ctx.stroke();
    }
    // Salju tipis di musim dingin.
    if (season.id === 'winter') {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + 12, p.w / 2 - 6, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (p.plant) drawPlant(state, p);
    if (p.justWatered) {
      ctx.fillStyle = 'rgba(120,180,255,0.6)';
      for (var d = 0; d < 5; d++) {
        ctx.beginPath(); ctx.arc(p.x + 30 + d * 30, p.y + 22 + (d % 2) * 8, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (p.snail) drawSnail(p.x + p.w - 26, p.y + 24);
    if (p.bird) drawBird(p.x + p.w / 2, p.y + 26);
    if (p.bee) {
      ctx.fillStyle = '#ffcf3f';
      ctx.beginPath(); ctx.arc(p.x + 22, p.y + 22, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b2118'; ctx.fillRect(p.x + 20, p.y + 20, 4, 3);
    }
  }
}

function drawSnail(x, y) {
  ctx.fillStyle = '#c98f5f';
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#8a5a30'; ctx.fillRect(x + 7, y + 2, 8, 4);
}

function drawBird(x, y) {
  ctx.fillStyle = '#5b7fa6';
  ctx.beginPath(); ctx.ellipse(x, y, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 11, y - 4, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.moveTo(x + 15, y - 4); ctx.lineTo(x + 21, y - 2); ctx.lineTo(x + 15, y - 1); ctx.closePath(); ctx.fill();
}

// Satu tanaman, digambar menurut spesies dan tahapnya.
function drawPlant(state, p) {
  var def = PLANTS[p.plant];
  var cx = p.x + p.w / 2, base = p.y + p.h - 16;
  var stage = stageOf(p);
  ctx.save();
  if (stage === 5) { // layu
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx - 12, base - 18, cx - 22, base - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx + 10, base - 14, cx + 18, base - 4); ctx.stroke();
    ctx.fillStyle = '#a8875e';
    ctx.beginPath(); ctx.arc(cx - 22, base - 8, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); return;
  }
  if (stage === 0) { // benih
    ctx.fillStyle = '#f5e6c8';
    for (var s = 0; s < 3; s++) { ctx.beginPath(); ctx.arc(cx - 14 + s * 14, base - 4, 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore(); return;
  }
  var h = stage === 1 ? 16 : stage === 2 ? 30 : stage === 3 ? 42 : 52;
  if (p.plant === 'sunflower') h = stage === 4 ? 96 : h + 26;
  if (p.plant === 'pumpkin') h = stage === 4 ? 34 : h;
  // Batang.
  ctx.strokeStyle = def.leaf; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - h); ctx.stroke();
  // Daun.
  ctx.fillStyle = def.leaf;
  var ly = base - h * 0.55;
  ctx.beginPath(); ctx.ellipse(cx - 12, ly, 13, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 12, ly + 4, 13, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  if (stage >= 2) {
    ctx.beginPath(); ctx.ellipse(cx - 16, base - 12, 15, 7, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 16, base - 10, 15, 7, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 3) { // kuncup
    ctx.fillStyle = p.plant === 'sunflower' ? '#ffcf3f' : p.plant === 'tomato' ? '#ffd94d' : '#ffb3c1';
    ctx.beginPath(); ctx.arc(cx, base - h - 4, 8, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 4) { // matang
    if (p.plant === 'radish') {
      ctx.fillStyle = def.color;
      ctx.beginPath(); ctx.arc(cx, base - 8, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(cx - 5, base - 13, 4, 0, Math.PI * 2); ctx.fill();
    } else if (p.plant === 'carrot') {
      ctx.fillStyle = def.color;
      ctx.beginPath(); ctx.moveTo(cx - 11, base - 6); ctx.lineTo(cx + 11, base - 6); ctx.lineTo(cx, base - 26); ctx.closePath(); ctx.fill();
    } else if (p.plant === 'tomato') {
      ctx.fillStyle = def.color;
      for (var t = 0; t < 3; t++) { ctx.beginPath(); ctx.arc(cx - 14 + t * 14, base - h - 6 + (t % 2) * 8, 9, 0, Math.PI * 2); ctx.fill(); }
    } else if (p.plant === 'strawberry') {
      ctx.fillStyle = def.color;
      for (var b = 0; b < 4; b++) { ctx.beginPath(); ctx.arc(cx - 16 + b * 11, base - 10 - (b % 2) * 8, 6, 0, Math.PI * 2); ctx.fill(); }
    } else if (p.plant === 'sunflower') {
      ctx.fillStyle = '#ffcf3f';
      ctx.beginPath(); ctx.arc(cx, base - h - 6, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.arc(cx, base - h - 6, 9, 0, Math.PI * 2); ctx.fill();
    } else if (p.plant === 'pumpkin') {
      ctx.fillStyle = def.color;
      ctx.beginPath(); ctx.ellipse(cx, base - 14, 30, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d96a10'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 10, base - 30); ctx.quadraticCurveTo(cx - 12, base - 12, cx - 10, base + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 10, base - 30); ctx.quadraticCurveTo(cx + 12, base - 12, cx + 10, base + 2); ctx.stroke();
    }
    // Kilau siap panen.
    var tw = 0.6 + 0.4 * Math.sin(state.time * 3 + p.col * 2 + p.row);
    ctx.fillStyle = 'rgba(255,255,180,' + tw.toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(cx - 24, base - h - 14, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 26, base - h - 4, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawTopBar(state, season) {
  var L = CFG.LAYOUT.topBar;
  ctx.fillStyle = '#2e5d33'; ctx.fillRect(L.x, L.y, L.w, L.h);
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(24, 23, 11, 0, Math.PI * 2); ctx.fill();
  text('¢', 24, 24, 15, '#7a5a00', 'center', true);
  text(state.player.coins + ' koin', 42, 24, 18, '#fff', 'left', true);
  text('Hari ' + state.day + ' / 28  ·  ' + season.name + ' (hari ke-' + dayInSeason(state.day) + ')', 200, 24, 16, '#fff', 'left', true);
  var w = CFG.WEATHER[state.weather];
  text(w.icon + ' ' + w.name, 520, 24, 16, '#fff', 'left', true);
  // Tangki air.
  text('Air', 700, 24, 14, '#cfe8d0', 'left', true);
  ctx.fillStyle = '#1d3a22'; rr(730, 12, 150, 22, 6); ctx.fill();
  ctx.fillStyle = state.player.tank < 20 ? '#e5484d' : '#4db2e8';
  var tw = Math.max(0, state.player.tank / CFG.TANK_MAX) * 146;
  if (tw > 4) { rr(732, 14, tw, 18, 5); ctx.fill(); }
  text(Math.round(state.player.tank) + '%', 805, 24, 13, '#fff', 'center', true);
  // Tombol bisu dan akhiri hari.
  var mb = muteButtonRect();
  ctx.fillStyle = '#3d7a44'; rr(mb.x, mb.y, mb.w, mb.h, 6); ctx.fill();
  text(state.player.muted ? 'Bisukan ✕' : 'Suara ♪', mb.x + mb.w / 2, mb.y + 15, 13, '#fff', 'center', true);
  var eb = endDayButtonRect();
  ctx.fillStyle = '#f2c14e'; rr(eb.x, eb.y, eb.w, eb.h, 6); ctx.fill();
  text('Akhiri Hari (Spasi)', eb.x + eb.w / 2, eb.y + 15, 13, '#5d3a00', 'center', true);
}

function drawCalendar(state) {
  var L = CFG.LAYOUT.calendar;
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; rr(L.x, L.y, L.w, L.h, 8); ctx.fill();
  var cellW = 32, gap = 3;
  var x0 = L.x + 14;
  for (var s = 0; s < 4; s++) {
    var gx = x0 + s * (7 * (cellW + gap) + 12);
    text(CFG.SEASONS[s].short, gx + 3.5 * cellW, L.y + 8, 10, '#5d6b52', 'center', true);
    for (var d = 0; d < 7; d++) {
      var day = s * 7 + d + 1;
      var cx = gx + d * (cellW + gap);
      var cy = L.y + 16;
      ctx.fillStyle = day === state.day ? '#f2c14e' : '#e8e2d2';
      rr(cx, cy, cellW, 22, 4); ctx.fill();
      if (day === state.day) { ctx.strokeStyle = '#7a5a00'; ctx.lineWidth = 2; rr(cx, cy, cellW, 22, 4); ctx.stroke(); }
      text(String(day), cx + cellW / 2, cy + 11, 11, '#2b2118', 'center', true);
      var w = state.forecast[day - 1];
      if (w === 'rain') { ctx.fillStyle = '#4db2e8'; ctx.beginPath(); ctx.arc(cx + cellW - 6, cy + 5, 3, 0, Math.PI * 2); ctx.fill(); }
      if (w === 'heat') { ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(cx + cellW - 6, cy + 5, 3, 0, Math.PI * 2); ctx.fill(); }
      if (w === 'frost') { ctx.fillStyle = '#7fa8d0'; ctx.beginPath(); ctx.arc(cx + cellW - 6, cy + 5, 3, 0, Math.PI * 2); ctx.fill(); }
      if (day === CFG.FESTIVAL_DAY) text('★', cx + 7, cy + 6, 10, '#e07b00');
    }
  }
  text('● hujan  ● panas  ● beku  ★ festival', x0 + 4 * (7 * (cellW + gap) + 12) + 8, L.y + 28, 10, '#5d6b52', 'left');
}

function panelBox(L, title) {
  ctx.fillStyle = 'rgba(255,251,240,0.94)'; rr(L.x, L.y, L.w, L.h, 10); ctx.fill();
  ctx.strokeStyle = '#c9b896'; ctx.lineWidth = 1; rr(L.x, L.y, L.w, L.h, 10); ctx.stroke();
  ctx.fillStyle = '#2e5d33'; rr(L.x, L.y, L.w, 28, 10); ctx.fill();
  ctx.fillRect(L.x, L.y + 14, L.w, 14);
  text(title, L.x + 10, L.y + 14, 14, '#fff', 'left', true);
}

function drawSeedBag(state) {
  var L = CFG.LAYOUT.seedBag;
  panelBox(L, 'Kantong Benih');
  for (var i = 0; i < PLANT_ORDER.length; i++) {
    var key = PLANT_ORDER[i], def = PLANTS[key];
    var r = seedRowRect(i);
    var sel = state.player.selectedSeed === key && state.player.tool === 'plant';
    ctx.fillStyle = sel ? '#ffe9a8' : '#f5efe0';
    rr(r.x, r.y, r.w, r.h, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 2; rr(r.x, r.y, r.w, r.h, 8); ctx.stroke(); }
    ctx.fillStyle = def.color; ctx.beginPath(); ctx.arc(r.x + 18, r.y + 20, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.leaf; ctx.beginPath(); ctx.ellipse(r.x + 18, r.y + 8, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    text(def.short || def.name, r.x + 36, r.y + 16, 14, '#2b2118', 'left', true);
    text('x' + (state.player.seeds[key] || 0), r.x + 36, r.y + 38, 12, '#5d6b52', 'left');
    text(def.cost + ' koin', r.x + r.w - 8, r.y + 16, 12, '#7a5a00', 'right', true);
    text(def.days + ' hari · ' + (def.fav === seasonOf(state.day).id ? 'suka musim ini ★' : def.sell + ' koin'), r.x + r.w - 8, r.y + 38, 10, '#8a7a5a', 'right');
  }
  text('Klik benih: beli & pilih.', L.x + 10, L.y + L.h - 12, 11, '#5d6b52', 'left');
}

function drawTools(state) {
  var L = CFG.LAYOUT.tools;
  panelBox(L, 'Peralatan');
  var keys = ['can', 'hand', 'shovel'];
  for (var i = 0; i < keys.length; i++) {
    var r = toolRowRect(i);
    var sel = state.player.tool === keys[i];
    ctx.fillStyle = sel ? '#ffe9a8' : '#f5efe0';
    rr(r.x, r.y, r.w, r.h, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 2; rr(r.x, r.y, r.w, r.h, 8); ctx.stroke(); }
    text(TOOLS[keys[i]].name + '  [' + TOOLS[keys[i]].key + ']', r.x + 10, r.y + 15, 13, '#2b2118', 'left', true);
    text(TOOLS[keys[i]].desc, r.x + 10, r.y + 34, 11, '#5d6b52', 'left');
  }
  text('Kaleng di tangan: klik kolam.', L.x + 10, L.y + L.h - 12, 11, '#5d6b52', 'left');
}

function drawOrders(state) {
  var L = CFG.LAYOUT.orders;
  panelBox(L, 'Papan Pesanan');
  for (var i = 0; i < state.orders.length; i++) {
    var o = state.orders[i];
    var y = L.y + 38 + i * 62;
    ctx.fillStyle = o.done ? '#e2f2dd' : (o.festival && isFestivalDay(state.day) ? '#fff0d0' : '#f5efe0');
    rr(L.x + 8, y, L.w - 16, 56, 8); ctx.fill();
    ctx.fillStyle = o.done ? '#2e7d32' : '#2b2118';
    ctx.beginPath(); ctx.arc(L.x + 22, y + 14, 8, 0, Math.PI * 2); ctx.fill();
    if (o.done) text('✓', L.x + 22, y + 15, 12, '#fff', 'center', true);
    wrapText(o.text, L.x + 36, y + 12, L.w - 48, 12, o.done ? '#5d7a52' : '#2b2118');
    text(o.done ? 'Selesai! +' + o.reward + ' koin' : orderProgress(state, o) + ' · +' + o.reward + ' koin', L.x + 36, y + 42, 11, o.done ? '#2e7d32' : '#7a5a00', 'left', true);
  }
  text('Batas: hari ' + CFG.FESTIVAL_DAY + ' = festival panen.', L.x + 10, L.y + L.h - 10, 11, '#5d6b52', 'left');
}

function wrapText(str, x, y, maxW, size, color) {
  ctx.fillStyle = color; ctx.font = size + 'px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  var words = str.split(' '), line = '', ly = y;
  for (var i = 0; i < words.length; i++) {
    var test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, ly); line = words[i]; ly += size + 2; }
    else line = test;
  }
  ctx.fillText(line, x, ly);
}

function drawBasket(state) {
  var L = CFG.LAYOUT.basket;
  panelBox(L, 'Keranjang Panen');
  var season = seasonOf(state.day).id;
  var y = L.y + 42, total = 0, n = 0;
  var keys = Object.keys(state.player.basket);
  if (keys.length === 0) text('Keranjang masih kosong.', L.x + 12, y, 13, '#8a7a5a', 'left');
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i], c = state.player.basket[k];
    var v = sellPrice(k, season) * c;
    total += v; n += c;
    ctx.fillStyle = PLANTS[k].color; ctx.beginPath(); ctx.arc(L.x + 22, y, 8, 0, Math.PI * 2); ctx.fill();
    text((PLANTS[k].short || PLANTS[k].name) + ' x' + c, L.x + 36, y, 12, '#2b2118', 'left');
    text(v + ' koin', L.x + L.w - 12, y, 12, '#7a5a00', 'right', true);
    y += 26;
  }
  ctx.strokeStyle = '#c9b896'; ctx.beginPath(); ctx.moveTo(L.x + 10, L.y + L.h - 56); ctx.lineTo(L.x + L.w - 10, L.y + L.h - 56); ctx.stroke();
  text('Total ' + n + ' hasil · ' + total + ' koin', L.x + 12, L.y + L.h - 40, 13, '#2b2118', 'left', true);
  text('Dijual otomatis di akhir hari.', L.x + 12, L.y + L.h - 18, 11, '#5d6b52', 'left');
}

function drawStatus(state) {
  var L = CFG.LAYOUT.status;
  ctx.fillStyle = 'rgba(255,251,240,0.94)'; rr(L.x, L.y, L.w, L.h, 10); ctx.fill();
  ctx.strokeStyle = '#c9b896'; rr(L.x, L.y, L.w, L.h, 10); ctx.stroke();
  var info = state.hoverInfo || 'Arahkan kursor ke petak untuk melihat tanaman, kelembapan, dan hari menuju panen.';
  text(info, L.x + 14, L.y + 22, 14, '#2b2118', 'left');
  var msg = state.log[state.log.length - 1] || '';
  text(msg, L.x + 14, L.y + 50, 13, '#2e7d32', 'left');
  var msg2 = state.log[state.log.length - 2] || '';
  text(msg2, L.x + 14, L.y + 72, 12, '#5d6b52', 'left');
  text('Musim ' + seasonOf(state.day).name + ' · ' + CFG.WEATHER[state.weather].name +
    (isFestivalDay(state.day) ? ' · ★ FESTIVAL PANEN hari ini!' : '') +
    ' · Kompos: ' + state.world.compost +
    ' · Panen: ' + state.stats.harvested + ' · Pesanan selesai: ' + state.stats.ordersDone + '/4',
    L.x + 14, L.y + 104, 12, '#5d6b52', 'left');
  text('Klik petak untuk menanam / menyiram / memanen. Spasi = akhiri hari. M = suara.', L.x + 14, L.y + 126, 12, '#8a7a5a', 'left');
}

function drawWeatherFx(state, season) {
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(120,170,220,0.7)'; ctx.lineWidth = 2;
    for (var i = 0; i < 40; i++) {
      var rx = (i * 97 + state.time * 120) % 1280;
      var ry = (i * 53 + state.time * 260) % 700;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }
  }
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (var j = 0; j < 50; j++) {
      var fx = (j * 173 + state.time * 30) % 1280;
      var fy = (j * 89 + state.time * 45) % 800;
      ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (season.id === 'autumn') {
    ctx.fillStyle = 'rgba(224,123,57,0.8)';
    for (var k = 0; k < 14; k++) {
      var lx = (k * 211 + state.time * 40) % 1280;
      var lyy = (k * 131 + state.time * 60) % 700;
      ctx.beginPath(); ctx.ellipse(lx, lyy, 6, 3, 0.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawNightPanel(state) {
  var s = state.night;
  ctx.fillStyle = 'rgba(20,30,20,0.55)'; ctx.fillRect(0, 0, CFG.W, CFG.H);
  var w = 520, h = 330, x = (CFG.W - w) / 2, y = (CFG.H - h) / 2;
  ctx.fillStyle = '#fffbf0'; rr(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#c9b896'; ctx.lineWidth = 2; rr(x, y, w, h, 14); ctx.stroke();
  text('Malam Hari ' + s.day, x + w / 2, y + 36, 22, '#2e5d33', 'center', true);
  text('Panen hari ini: ' + s.harvested + ' tanaman', x + 40, y + 84, 16, '#2b2118', 'left');
  text('Koin dari penjualan: +' + s.earned + ' koin', x + 40, y + 114, 16, '#2b2118', 'left');
  if (s.orderBonus > 0) text('Bonus pesanan: +' + s.orderBonus + ' koin', x + 40, y + 144, 16, '#2e7d32', 'left', true);
  text('Total koin: ' + s.coins + ' koin', x + 40, y + 174, 16, '#2b2118', 'left');
  text('Cuaca besok: ' + CFG.WEATHER[s.tomorrow].icon + ' ' + CFG.WEATHER[s.tomorrow].name, x + 40, y + 204, 16, '#2b2118', 'left');
  if (s.tomorrowNote) text(s.tomorrowNote, x + 40, y + 234, 14, '#b3541e', 'left');
  text('Klik atau tekan Spasi untuk hari berikutnya', x + w / 2, y + 286, 14, '#5d6b52', 'center');
}

function drawEndPanel(state) {
  ctx.fillStyle = 'rgba(20,30,40,0.6)'; ctx.fillRect(0, 0, CFG.W, CFG.H);
  var w = 640, h = 500, x = (CFG.W - w) / 2, y = (CFG.H - h) / 2;
  ctx.fillStyle = '#fffbf0'; rr(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#c9b896'; ctx.lineWidth = 2; rr(x, y, w, h, 14); ctx.stroke();
  text('❄ Akhir Tahun — Panen Selesai! ❄', x + w / 2, y + 40, 24, '#2e5d33', 'center', true);
  var st = state.stats;
  var rows = [
    ['Total koin diperoleh', st.earned + ' koin'],
    ['Total panen', st.harvested + ' tanaman'],
    ['Panen terbaik', st.bestKind ? PLANTS[st.bestKind].name + ' x' + st.bestCount : '—'],
    ['Tanaman ditanam', st.planted + ' tanaman'],
    ['Pesanan dipenuhi', st.ordersDone + ' / 4'],
    ['Jenis tanaman ditanam', Object.keys(st.varieties).length + ' / 6'],
    ['Nilai kebun', st.score + ' poin']
  ];
  for (var i = 0; i < rows.length; i++) {
    var ry = y + 96 + i * 40;
    text(rows[i][0], x + 40, ry, 17, '#2b2118', 'left');
    text(rows[i][1], x + w - 40, ry, 17, '#2e5d33', 'right', true);
  }
  text(st.score >= 400 ? 'Kebun yang luar biasa! Musim depan pasti lebih baik lagi.' :
       st.score >= 200 ? 'Kebun yang bagus — coba tanam lebih banyak jenis musim depan.' :
       'Tahun yang tenang. Rencanakan musim dengan lebih baik lain kali!',
    x + w / 2, y + h - 64, 15, '#5d6b52', 'center');
  text('Klik untuk main lagi dari Hari 1', x + w / 2, y + h - 30, 14, '#2b2118', 'center', true);
}

function drawCursor(state) {
  if (state.shot) return; // pose tangkapan layar memakai kursor tetapnya sendiri
  var m = state.mouse;
  if (m.x < 0) return;
  drawToolAt(state.player.tool, state.player.selectedSeed, m.x, m.y);
}

function drawToolAt(tool, seedKey, x, y) {
  ctx.save();
  if (tool === 'can') {
    ctx.fillStyle = '#4db2e8';
    rr(x - 4, y - 10, 26, 20, 4); ctx.fill();
    ctx.fillStyle = '#2f7fb8'; ctx.fillRect(x + 20, y - 16, 16, 5);
    ctx.beginPath(); ctx.moveTo(x + 34, y - 14); ctx.lineTo(x + 44, y - 2); ctx.lineTo(x + 40, y + 2); ctx.lineTo(x + 30, y - 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2f7fb8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x - 4, y, 8, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
  } else if (tool === 'shovel') {
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(x + 8, y - 12); ctx.stroke();
    ctx.fillStyle = '#b8bcc0';
    ctx.beginPath(); ctx.moveTo(x + 8, y - 12); ctx.lineTo(x + 16, y - 2); ctx.lineTo(x + 12, y + 4); ctx.lineTo(x + 4, y - 4); ctx.closePath(); ctx.fill();
  } else if (tool === 'plant') {
    ctx.fillStyle = '#d9a441';
    rr(x - 12, y - 12, 24, 26, 4); ctx.fill();
    ctx.fillStyle = PLANTS[seedKey].color;
    ctx.beginPath(); ctx.arc(x, y + 2, 7, 0, Math.PI * 2); ctx.fill();
    text(PLANTS[seedKey].name, x, y + 24, 11, '#2b2118', 'center', true);
  } else { // tangan
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c9a0';
    ctx.fillRect(x - 9, y - 12, 4, 12); ctx.fillRect(x - 3, y - 14, 4, 14);
    ctx.fillRect(x + 3, y - 14, 4, 14); ctx.fillRect(x + 8, y - 10, 4, 10);
  }
  ctx.restore();
}

// Kursor tetap untuk pose tangkapan layar: kaleng di atas petak.
function drawShotCursor(state) {
  if (!state.shotCursor) return;
  drawToolAt('can', 'radish', state.shotCursor.x, state.shotCursor.y);
  // Tetesan air di bawah kaleng.
  ctx.fillStyle = 'rgba(120,180,255,0.9)';
  for (var i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(state.shotCursor.x + 40 + i * 4, state.shotCursor.y + 8 + i * 10, 2.5, 0, Math.PI * 2); ctx.fill();
  }
}
