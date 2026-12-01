// player.js — pemain dan peralatannya: koin, benih, tangki air,
// keranjang panen, dan alat yang sedang dipegang.
// Satu pekerjaan: tahu apa yang dimiliki pemain dan apa yang ia pegang.
var TOOLS = {
  hand:  { name: 'Tangan',      key: '8', desc: 'Panen tanaman matang' },
  can:   { name: 'Kaleng Siram', key: '7', desc: 'Siram petak (+air tanah)' },
  shovel:{ name: 'Sekop',       key: '9', desc: 'Bersihkan layu / beri kompos' }
};

function createPlayer() {
  return {
    coins: CFG.START_COINS,
    tank: CFG.START_TANK,
    seeds: { radish: 2, carrot: 2, tomato: 0, strawberry: 0, sunflower: 0, pumpkin: 0 },
    basket: {},          // kunci tanaman -> jumlah hasil panen
    tool: 'can',         // kaleng penyiram paling sering di tangan
    selectedSeed: 'radish',
    compost: 0,
    muted: false
  };
}

function basketCount(player) {
  var n = 0;
  for (var k in player.basket) n += player.basket[k];
  return n;
}

function buySeed(player, key) {
  var def = PLANTS[key];
  if (player.coins < def.cost) return false;
  player.coins -= def.cost;
  player.seeds[key] = (player.seeds[key] || 0) + 1;
  player.selectedSeed = key;
  return true;
}

function waterPlot(player, plot) {
  if (player.tank < CFG.WATER_COST) return false;
  player.tank -= CFG.WATER_COST;
  plot.moisture = Math.min(100, plot.moisture + CFG.WATER_GAIN);
  plot.dryDays = 0;
  plot.justWatered = true;
  return true;
}

function refillTank(player) { player.tank = CFG.TANK_MAX; }
