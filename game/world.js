// world.js — dunia kebun: dua belas petak, kolam, kompos, gudang,
// orang-orangan sawah, dan jalan setapak. Satu pekerjaan: bentuk kebun.
function createPlot(col, row) {
  var P = CFG.PLOT;
  return {
    col: col, row: row,
    x: P.x0 + col * (P.w + P.gap), y: P.y0 + row * (P.h + P.gap),
    w: P.w, h: P.h,
    plant: null,      // kunci tanaman, mis. 'carrot'
    age: 0,           // umur dalam hari (bisa pecahan karena bonus)
    moisture: 55,     // 0..100, terbawa antar hari
    fertility: 70,    // 0..100, terbawa antar hari
    dryDays: 0,       // hari berturut-turut terlalu kering
    matureDays: 0,    // hari berturut-turut matang tak dipanen
    wilted: false,
    snail: false,
    bird: false,
    bee: false,
    justWatered: false
  };
}

function createWorld() {
  var plots = [];
  for (var r = 0; r < CFG.PLOT.rows; r++)
    for (var c = 0; c < CFG.PLOT.cols; c++) plots.push(createPlot(c, r));
  return {
    plots: plots,
    compost: 0,
    scarecrow: true,
    leaves: [],   // daun gugur (musim gugur)
    flakes: []    // salju (musim dingin)
  };
}

function plotAt(world, x, y) {
  for (var i = 0; i < world.plots.length; i++) {
    var p = world.plots[i];
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return p;
  }
  return null;
}

function neighborsOf(world, plot) {
  var out = [];
  for (var i = 0; i < world.plots.length; i++) {
    var q = world.plots[i];
    if (q === plot) continue;
    if (Math.abs(q.col - plot.col) + Math.abs(q.row - plot.row) === 1) out.push(q);
  }
  return out;
}

function clearPlot(plot) {
  plot.plant = null; plot.age = 0; plot.wilted = false;
  plot.dryDays = 0; plot.matureDays = 0; plot.snail = false; plot.bird = false;
}
