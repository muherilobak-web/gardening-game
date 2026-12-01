// plants.js — tanaman dan pertumbuhannya.
// Satu pekerjaan: tahu tiap tanaman, tahapnya, dan cara ia tumbuh.
var PLANTS = {
  radish:     { name: 'Lobak',          days: 2, cost: 3,  sell: 8,  fav: 'spring', hate: 'summer', hardy: true,  color: '#e5484d', leaf: '#3f9e4d' },
  carrot:     { name: 'Wortel',         days: 3, cost: 4,  sell: 12, fav: 'spring', hate: 'winter', hardy: true,  color: '#f08c1e', leaf: '#4da34d' },
  tomato:     { name: 'Tomat',          days: 4, cost: 6,  sell: 20, fav: 'summer', hate: 'winter', hardy: false, color: '#d92626', leaf: '#2f7d32' },
  strawberry: { name: 'Stroberi',       days: 5, cost: 8,  sell: 16, fav: 'spring', hate: 'winter', hardy: false, color: '#ff4d6d', leaf: '#2e8b57', regrow: true },
  sunflower:  { name: 'Bunga Matahari', short: 'B. Matahari', days: 5, cost: 5,  sell: 18, fav: 'summer', hate: 'winter', hardy: false, color: '#ffcf3f', leaf: '#3d8b40', flower: true },
  pumpkin:    { name: 'Labu',           days: 6, cost: 10, sell: 35, fav: 'autumn', hate: 'spring', hardy: false, color: '#ff7f1f', leaf: '#2f7d32' }
};
var PLANT_ORDER = ['radish', 'carrot', 'tomato', 'strawberry', 'sunflower', 'pumpkin'];

// Tahap tumbuh 0..4: benih, tunas, daun lebat, kuncup, matang.
function stageOf(plot) {
  if (!plot.plant) return -1;
  if (plot.wilted) return 5;
  var def = PLANTS[plot.plant];
  var r = plot.age / def.days;
  if (r < 0.18) return 0;
  if (r < 0.38) return 1;
  if (r < 0.62) return 2;
  if (r < 1) return 3;
  return 4;
}
var STAGE_NAMES = ['Benih', 'Tunas', 'Daun Lebat', 'Kuncup', 'Matang!', 'Layu'];

function isMature(plot) {
  return !!plot.plant && !plot.wilted && plot.age >= PLANTS[plot.plant].days;
}

// Laju tumbuh per hari: 1 dasar, diubah musim, cuaca, lebah, dan siput.
function growthRate(state, plot) {
  if (!plot.plant || plot.wilted) return 0;
  var def = PLANTS[plot.plant];
  var season = seasonOf(state.day).id;
  var rate = 1;
  if (def.fav === season) rate *= 1.5;
  if (def.hate === season) rate *= 0.5;
  if (state.weather === 'sunny') rate += 0.2;
  if (plot.plant === 'sunflower' && state.weather === 'sunny') rate += 0.3;
  if (plot.bee) rate += 0.5;
  if (plot.snail) rate -= 0.5;
  if (plot.moisture < 25) rate = 0;
  return Math.max(0.1, rate);
}

// Harga jual satu hasil panen, dengan bonus musim kesukaan.
function sellPrice(key, seasonId) {
  var def = PLANTS[key];
  var p = def.sell;
  if (def.fav === seasonId) p = Math.round(p * 1.5);
  else if (def.hate === seasonId) p = Math.round(p * 0.7);
  return p;
}

function daysToHarvest(plot) {
  if (!plot.plant) return 0;
  return Math.max(0, Math.ceil(PLANTS[plot.plant].days - plot.age));
}
