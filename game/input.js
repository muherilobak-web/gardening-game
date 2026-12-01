// input.js — masukan tetikus/papan ketik dan putaran hari.
// Satu pekerjaan: menjawab klik dan menjalankan pergantian hari.
function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function createState() {
  var state = {
    day: 1,
    weather: 'sunny',
    forecast: buildForecast(),
    world: createWorld(),
    player: createPlayer(),
    orders: createOrders(),
    log: ['Selamat datang di Kebun Empat Musim! Tanam benih, siram, dan panen.'],
    stats: { planted: 0, harvested: 0, byKind: {}, earned: 0, soldToday: 0, earnedToday: 0,
             bestKind: null, bestCount: 0, ordersDone: 0, varieties: {}, score: 0 },
    mode: 'play',
    night: null,
    mouse: { x: -1, y: -1 },
    hoverInfo: '',
    time: 0,
    shot: null,
    shotCursor: null
  };
  state.weather = state.forecast[0];
  return state;
}

function startDay(state) {
  state.mode = 'play';
  state.weather = state.forecast[state.day - 1];
  var rng = makeRng(20261201 + state.day * 97);
  var plots = state.world.plots;
  for (var i = 0; i < plots.length; i++) plots[i].justWatered = false;
  // Efek cuaca pagi.
  if (state.weather === 'rain') {
    for (var j = 0; j < plots.length; j++) {
      plots[j].moisture = Math.min(100, plots[j].moisture + 40);
    }
    state.player.tank = Math.min(CFG.TANK_MAX, state.player.tank + 25);
    state.log.push('Hujan turun — semua petak tersiram gratis, tangki terisi.');
    // Siput muncul setelah hujan.
    var snailCount = rng.int(1, 2);
    for (var s = 0; s < snailCount; s++) {
      var planted = plots.filter(function (p) { return p.plant && !p.wilted; });
      if (planted.length) planted[rng.int(0, planted.length - 1)].snail = true;
    }
    if (snailCount) state.log.push('Siput muncul setelah hujan! Klik siput untuk mengusirnya.');
  }
  if (state.weather === 'heat') {
    state.log.push('Gelombang panas! Tanah cepat kering — siram lebih sering.');
  }
  if (state.weather === 'frost') {
    state.log.push('Peringatan embun beku! Tanaman yang tidak tahan dingin bisa layu.');
  }
  if (isFestivalDay(state.day)) {
    state.log.push('★ Hari ini FESTIVAL PANEN! Labu dan pesanan festival menunggu.');
  }
  // Burung pagi mengincar benih baru (orang-orangan mengurangi peluang).
  if (rng.chance(state.world.scarecrow ? 0.12 : 0.3)) {
    var seeds = plots.filter(function (p) { return p.plant && p.age < 1; });
    if (seeds.length) {
      seeds[rng.int(0, seeds.length - 1)].bird = true;
      state.log.push('Burung mengincar benih baru! Klik burung untuk mengusirnya.');
    }
  }
  // Lebah di dekat bunga matahari mempercepat tetangga.
  for (var k = 0; k < plots.length; k++) {
    var p = plots[k];
    p.bee = false;
    if (!p.plant) continue;
    var nb = neighborsOf(state.world, p);
    for (var n = 0; n < nb.length; n++) {
      if (nb[n].plant === 'sunflower' && stageOf(nb[n]) >= 2) { p.bee = true; break; }
    }
  }
  if (state.day === 1) AudioSys.chirp();
}

// Satu klik pada petak, sesuai alat yang dipegang.
function clickPlot(state, plot) {
  var pl = state.player;
  if (plot.snail) {
    plot.snail = false;
    state.log.push('Siput diusir! Tanaman aman.');
    AudioSys.shoo();
    return;
  }
  if (plot.bird) {
    plot.bird = false;
    state.log.push('Burung terbang pergi. Benih selamat.');
    AudioSys.shoo();
    return;
  }
  if (pl.tool === 'can') {
    if (plot.plant || true) {
      if (waterPlot(pl, plot)) { state.log.push('Petak disiram. Kelembapan naik.'); AudioSys.drop(); }
      else state.log.push('Tangki kosong! Klik kolam dengan kaleng untuk mengisi ulang.');
    }
    return;
  }
  if (pl.tool === 'shovel') {
    if (plot.wilted) {
      clearPlot(plot);
      plot.fertility = Math.min(100, plot.fertility + 15);
      state.world.compost++;
      state.log.push('Tanaman layu dibersihkan → kompos +1.');
      AudioSys.pluck();
    } else if (!plot.plant && state.world.compost > 0 && plot.fertility < 80) {
      state.world.compost--;
      plot.fertility = Math.min(100, plot.fertility + 30);
      state.log.push('Kompos disebar. Kesuburan petak naik.');
    } else if (!plot.plant) {
      state.log.push('Petak sudah kosong. Kompos habis — bersihkan tanaman layu untuk kompos.');
    }
    return;
  }
  if (pl.tool === 'plant') {
    var key = pl.selectedSeed;
    if (plot.plant) { state.log.push('Petak sudah ditanami ' + PLANTS[plot.plant].name + '.'); return; }
    if (plot.fertility < 15) { state.log.push('Tanah terlalu miskin. Beri kompos atau istirahatkan sehari.'); return; }
    if ((pl.seeds[key] || 0) < 1) { state.log.push('Benih ' + PLANTS[key].name + ' habis. Beli di kantong benih.'); return; }
    pl.seeds[key]--;
    plot.plant = key; plot.age = 0; plot.wilted = false; plot.dryDays = 0; plot.matureDays = 0;
    plot.fertility = Math.max(0, plot.fertility - 5);
    state.stats.planted++;
    state.stats.varieties[key] = true;
    state.log.push(PLANTS[key].name + ' ditanam. Siram agar tumbuh!');
    AudioSys.plant();
    return;
  }
  // Tangan: panen.
  if (plot.plant && isMature(plot)) {
    harvestPlot(state, plot);
    return;
  }
  if (plot.plant && plot.wilted) {
    state.log.push('Tanaman layu — pakai sekop untuk membersihkannya.');
    return;
  }
  if (plot.plant) {
    state.log.push(PLANTS[plot.plant].name + ' belum matang (' + daysToHarvest(plot) + ' hari lagi).');
    return;
  }
  state.log.push('Petak kosong. Pilih benih di kantong, lalu klik petak.');
}

function harvestPlot(state, plot) {
  var key = plot.plant;
  var pl = state.player;
  pl.basket[key] = (pl.basket[key] || 0) + 1;
  state.stats.harvested++;
  state.stats.byKind[key] = (state.stats.byKind[key] || 0) + 1;
  if (state.stats.byKind[key] > state.stats.bestCount) {
    state.stats.bestCount = state.stats.byKind[key];
    state.stats.bestKind = key;
  }
  if (PLANTS[key].regrow) {
    plot.age = PLANTS[key].days - 2; // berbuah lagi ~2 hari
    plot.matureDays = 0;
    state.log.push('Stroberi dipanen! Tanaman berbuah lagi dalam 2 hari.');
  } else {
    plot.fertility = Math.max(0, plot.fertility - 20);
    clearPlot(plot);
    state.log.push(PLANTS[key].name + ' dipanen → keranjang. Dijual di akhir hari.');
  }
  AudioSys.pluck();
}

function endDay(state) {
  if (state.mode !== 'play') return;
  var rng = makeRng(777 + state.day);
  var plots = state.world.plots;
  // Burung yang tidak diusir memakan benih.
  for (var i = 0; i < plots.length; i++) {
    var p = plots[i];
    if (p.bird && p.plant) {
      state.log.push('Burung memakan benih ' + PLANTS[p.plant].name + '!');
      clearPlot(p);
    }
    p.bird = false;
  }
  // Pertumbuhan, penguapan, dan layu.
  var evap = evaporationFor(state);
  for (var j = 0; j < plots.length; j++) {
    var q = plots[j];
    if (!q.plant || q.wilted) { if (!q.plant) q.fertility = Math.min(100, q.fertility + 5); continue; }
    q.age += growthRate(state, q);
    q.moisture = Math.max(0, q.moisture - evap);
    if (q.moisture < 15) q.dryDays++; else q.dryDays = 0;
    if (isMature(q)) q.matureDays++; else q.matureDays = 0;
    if (state.weather === 'frost' && !PLANTS[q.plant].hardy && q.moisture < 40) {
      q.wilted = true;
      state.log.push(PLANTS[q.plant].name + ' layu karena embun beku!');
    } else if (q.dryDays >= 2 || q.matureDays > 2) {
      q.wilted = true;
      state.log.push(PLANTS[q.plant].name + ' layu (' + (q.dryDays >= 2 ? 'kekeringan' : 'terlalu lama matang') + ').');
    }
    q.snail = false; // siput pergi di malam hari
  }
  // Jual panen dan periksa pesanan.
  var earned = sellBasket(state);
  var orderBonus = checkOrders(state);
  if (earned > 0) AudioSys.coin();
  var tomorrow = state.day < CFG.TOTAL_DAYS ? state.forecast[state.day] : null;
  state.night = {
    day: state.day,
    harvested: state.stats.soldToday, // jumlah yang terjual malam ini = panen hari itu
    earned: earned, orderBonus: orderBonus,
    coins: state.player.coins,
    tomorrow: tomorrow,
    tomorrowNote: tomorrow === 'heat' ? 'Siapkan air ekstra besok!' : tomorrow === 'rain' ? 'Besok hujan — hemat air.' : tomorrow === 'frost' ? 'Lindungi tanaman yang tidak tahan dingin.' : ''
  };
  AudioSys.bell();
  state.day++;
  if (state.day > CFG.TOTAL_DAYS) {
    finishYear(state);
    return;
  }
  state.mode = 'night';
}

function finishYear(state) {
  var st = state.stats;
  var avgFert = 0;
  for (var i = 0; i < state.world.plots.length; i++) avgFert += state.world.plots[i].fertility;
  avgFert = Math.round(avgFert / state.world.plots.length);
  st.score = st.earned + st.harvested * 5 + st.ordersDone * 50 +
    Object.keys(st.varieties).length * 30 + avgFert;
  state.mode = 'end';
  state.log.push('Tahun selesai! Nilai kebun: ' + st.score + ' poin.');
}

function resetGame(state) {
  var fresh = createState();
  for (var k in fresh) state[k] = fresh[k];
  startDay(state);
}

// Pose deterministik untuk tangkapan layar (?shot=<id>).
function applyShot(state, id) {
  state.shot = id;
  state.mode = 'play';
  var P = state.world.plots;
  function setPlot(i, plant, age, moisture, fertility) {
    var p = P[i];
    p.plant = plant; p.age = age; p.moisture = moisture; p.fertility = fertility;
    p.wilted = false; p.dryDays = 0; p.matureDays = 0; p.snail = false; p.bird = false;
  }
  if (id === 'cover') {
    state.day = 3; state.weather = 'sunny';
    state.player.coins = 74;
    state.player.tank = 65;
    state.player.seeds = { radish: 3, carrot: 2, tomato: 1, strawberry: 1, sunflower: 2, pumpkin: 0 };
    state.player.basket = { carrot: 3, radish: 2 };
    state.player.tool = 'can';
    setPlot(0, 'radish', 2.0, 80, 70); setPlot(1, 'carrot', 1.2, 75, 70);
    setPlot(2, 'tomato', 0.8, 70, 70); setPlot(3, 'strawberry', 2.5, 78, 70);
    setPlot(4, 'carrot', 3.0, 85, 70); setPlot(5, 'radish', 0.8, 72, 70);
    setPlot(6, 'sunflower', 1.8, 70, 70); setPlot(7, 'pumpkin', 2.4, 68, 70);
    setPlot(8, 'tomato', 4.0, 82, 70); setPlot(9, 'carrot', 2.2, 76, 70);
    setPlot(10, 'strawberry', 4.2, 80, 70); setPlot(11, 'radish', 1.0, 88, 70);
    P[4].justWatered = true;
    state.shotCursor = { x: P[4].x + 90, y: P[4].y + 30 };
    state.log = ['Pagi musim semi hari ke-3. Kebun mulai hidup!'];
  } else if (id === 'summer') {
    state.day = 12; state.weather = 'heat';
    state.player.coins = 132;
    state.player.tank = 12;
    state.player.seeds = { radish: 0, carrot: 1, tomato: 2, strawberry: 0, sunflower: 3, pumpkin: 1 };
    state.player.basket = { tomato: 2, sunflower: 1 };
    state.player.tool = 'can';
    setPlot(0, 'tomato', 4.0, 18, 55); setPlot(1, 'tomato', 4.0, 22, 55);
    setPlot(2, 'sunflower', 5.0, 25, 60); setPlot(3, 'sunflower', 4.2, 20, 60);
    setPlot(4, 'tomato', 2.6, 15, 55); setPlot(5, null, 0, 12, 45);
    setPlot(6, 'sunflower', 5.0, 28, 60); setPlot(7, 'tomato', 4.0, 16, 55);
    setPlot(8, null, 0, 10, 40); setPlot(9, 'tomato', 3.4, 19, 55);
    setPlot(10, 'sunflower', 3.8, 24, 60); setPlot(11, null, 0, 14, 45);
    state.shotCursor = { x: P[0].x + 95, y: P[0].y + 30 };
    state.log = ['Gelombang panas! Tanah cepat kering — siram tomat yang haus.'];
  } else if (id === 'festival') {
    state.day = 21; state.weather = 'sunny';
    state.player.coins = 246;
    state.player.tank = 55;
    state.player.seeds = { radish: 2, carrot: 2, tomato: 1, strawberry: 1, sunflower: 1, pumpkin: 2 };
    state.player.basket = { strawberry: 4, tomato: 3, pumpkin: 2 };
    state.player.tool = 'can';
    state.orders[0].done = true; state.orders[1].done = true; state.orders[2].done = true;
    state.orders[3].done = true; // panen 24 ≥ 10: pesanan keempat sudah terpenuhi
    state.stats.ordersDone = 4;
    state.stats.harvested = 24;
    setPlot(0, 'pumpkin', 6.0, 70, 55); setPlot(1, 'pumpkin', 6.0, 72, 55);
    setPlot(2, 'strawberry', 5.0, 68, 55); setPlot(3, 'pumpkin', 5.4, 66, 55);
    setPlot(4, 'tomato', 4.0, 70, 55); setPlot(5, 'pumpkin', 6.0, 74, 55);
    setPlot(6, 'sunflower', 5.0, 64, 60); setPlot(7, 'strawberry', 5.0, 70, 55);
    setPlot(8, 'pumpkin', 6.0, 71, 55); setPlot(9, 'carrot', 3.0, 69, 55);
    setPlot(10, 'pumpkin', 5.8, 67, 55); setPlot(11, 'tomato', 4.0, 70, 55);
    state.shotCursor = { x: P[5].x + 95, y: P[5].y + 30 };
    state.log = ['★ FESTIVAL PANEN! Labu raksasa siap dipetik.'];
  } else if (id === 'winter') {
    state.day = 28; state.weather = 'frost';
    state.player.coins = 318;
    state.player.tank = 70;
    state.player.seeds = { radish: 1, carrot: 2, tomato: 0, strawberry: 0, sunflower: 0, pumpkin: 0 };
    state.player.basket = {};
    state.player.tool = 'hand';
    setPlot(0, 'radish', 1.4, 50, 60); setPlot(1, 'carrot', 2.4, 48, 60);
    setPlot(2, null, 0, 45, 55); setPlot(3, 'carrot', 3.0, 52, 60);
    setPlot(4, null, 0, 44, 55); setPlot(5, 'radish', 2.0, 50, 60);
    setPlot(6, null, 0, 46, 55); setPlot(7, 'carrot', 1.8, 49, 60);
    setPlot(8, null, 0, 45, 55); setPlot(9, null, 0, 43, 55);
    setPlot(10, 'radish', 0.8, 51, 60); setPlot(11, null, 0, 44, 55);
    state.stats.planted = 46; state.stats.harvested = 38;
    state.stats.byKind = { radish: 12, carrot: 10, tomato: 6, strawberry: 4, sunflower: 3, pumpkin: 3 };
    state.stats.bestKind = 'radish'; state.stats.bestCount = 12;
    state.stats.earned = 512;
    state.stats.varieties = { radish: true, carrot: true, tomato: true, strawberry: true, sunflower: true, pumpkin: true };
    state.orders[0].done = true; state.orders[1].done = true; state.orders[2].done = true;
    state.orders[3].done = true; // panen 38 ≥ 10: pesanan keempat sudah terpenuhi
    state.stats.ordersDone = 4;
    var avgF = 0;
    for (var i = 0; i < P.length; i++) avgF += P[i].fertility;
    state.stats.score = 512 + 38 * 5 + state.stats.ordersDone * 50 + 6 * 30 + Math.round(avgF / P.length);
    state.mode = 'end';
    state.shotCursor = null;
    state.log = ['Tahun selesai! Nilai kebun: ' + state.stats.score + ' poin.'];
  }
  state.weather = state.forecast[state.day - 1];
  if (id === 'summer') state.weather = 'heat';
  if (id === 'festival') state.weather = 'sunny';
  if (id === 'winter') state.weather = 'frost';
}

function bindInput(canvas, state) {
  canvas.addEventListener('pointerdown', function (e) {
    AudioSys.unlock();
    var rect = canvas.getBoundingClientRect();
    var x = (e.clientX - rect.left) * (CFG.W / rect.width);
    var y = (e.clientY - rect.top) * (CFG.H / rect.height);
    state.mouse.x = x; state.mouse.y = y;
    handleClick(state, x, y);
  });
  canvas.addEventListener('pointermove', function (e) {
    var rect = canvas.getBoundingClientRect();
    state.mouse.x = (e.clientX - rect.left) * (CFG.W / rect.width);
    state.mouse.y = (e.clientY - rect.top) * (CFG.H / rect.height);
    updateHover(state);
  });
  window.addEventListener('keydown', function (e) {
    AudioSys.unlock();
    if (e.code === 'Space') { e.preventDefault(); advance(state); return; }
    if (e.key === 'm' || e.key === 'M') { state.player.muted = !state.player.muted; AudioSys.enabled = !state.player.muted; return; }
    if (state.mode !== 'play') return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= 6) {
      var key = PLANT_ORDER[n - 1];
      state.player.selectedSeed = key;
      state.player.tool = 'plant';
    } else if (e.key === '7') state.player.tool = 'can';
    else if (e.key === '8') state.player.tool = 'hand';
    else if (e.key === '9') state.player.tool = 'shovel';
  });
}

function advance(state) {
  if (state.mode === 'night') { startDay(state); return; }
  if (state.mode === 'end') { resetGame(state); return; }
  endDay(state);
}

function updateHover(state) {
  var m = state.mouse;
  var p = plotAt(state.world, m.x, m.y);
  if (p && p.plant) {
    state.hoverInfo = PLANTS[p.plant].name + ' · ' + STAGE_NAMES[stageOf(p)] +
      ' · Kelembapan ' + Math.round(p.moisture) + '% · Kesuburan ' + Math.round(p.fertility) + '%' +
      (isMature(p) ? ' · SIAP PANEN!' : ' · Panen ' + daysToHarvest(p) + ' hari lagi') +
      (p.snail ? ' · Ada siput!' : '') + (p.bird ? ' · Ada burung!' : '');
  } else if (p) {
    state.hoverInfo = 'Petak kosong · Kelembapan ' + Math.round(p.moisture) + '% · Kesuburan ' + Math.round(p.fertility) + '%' +
      (p.moisture < 20 ? ' · Tanah kering retak — siram dulu!' : '');
  } else if (m.x >= CFG.DECOR.pond.x && m.x <= CFG.DECOR.pond.x + 70 && m.y >= CFG.DECOR.pond.y && m.y <= CFG.DECOR.pond.y + 32) {
    state.hoverInfo = 'Kolam — klik dengan kaleng penyiram untuk mengisi ulang tangki air.';
  } else {
    state.hoverInfo = '';
  }
}

function handleClick(state, x, y) {
  if (state.mode === 'night' || state.mode === 'end') { advance(state); return; }
  // Tombol atas.
  if (inRect(x, y, endDayButtonRect())) { endDay(state); return; }
  if (inRect(x, y, muteButtonRect())) {
    state.player.muted = !state.player.muted;
    AudioSys.enabled = !state.player.muted;
    return;
  }
  // Kantong benih: klik = beli 1 & pilih.
  for (var i = 0; i < PLANT_ORDER.length; i++) {
    if (inRect(x, y, seedRowRect(i))) {
      var key = PLANT_ORDER[i];
      if ((state.player.seeds[key] || 0) > 0 && state.player.selectedSeed === key && state.player.tool === 'plant') {
        // Sudah dipilih: klik lagi tidak membeli.
      } else if (buySeed(state.player, key)) {
        state.player.tool = 'plant';
        state.log.push('Beli benih ' + PLANTS[key].name + ' (' + PLANTS[key].cost + ' koin). Klik petak kosong untuk menanam.');
        AudioSys.coin();
      } else {
        state.log.push('Koin tidak cukup untuk benih ' + PLANTS[key].name + ' (' + PLANTS[key].cost + ' koin).');
      }
      return;
    }
  }
  // Peralatan.
  var toolKeys = ['can', 'hand', 'shovel'];
  for (var t = 0; t < toolKeys.length; t++) {
    if (inRect(x, y, toolRowRect(t))) {
      state.player.tool = toolKeys[t];
      return;
    }
  }
  // Kolam: isi ulang tangki dengan kaleng.
  var D = CFG.DECOR.pond;
  if (state.player.tool === 'can' && x >= D.x && x <= D.x + D.w && y >= D.y && y <= D.y + D.h) {
    refillTank(state.player);
    state.log.push('Tangki diisi penuh dari kolam.');
    AudioSys.drop();
    return;
  }
  // Petak kebun.
  var plot = plotAt(state.world, x, y);
  if (plot) { clickPlot(state, plot); return; }
}
