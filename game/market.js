// market.js — pasar dan pesanan: lapak akhir hari, papan pesanan,
// dan festival panen. Satu pekerjaan: mengubah panen menjadi koin.
// Pesanan memakai jumlah panen kumulatif, jadi panen yang sudah terjual
// tetap dihitung.
function createOrders() {
  return [
    { id: 'o1', text: 'Panen 5 lobak sebelum hari 8', need: { radish: 5 }, deadline: 8, reward: 25, done: false },
    { id: 'o2', text: 'Panen 3 stroberi sebelum festival', need: { strawberry: 3 }, deadline: 21, reward: 40, done: false },
    { id: 'o3', text: 'Festival: panen 5 labu sebelum hari 21', need: { pumpkin: 5 }, deadline: 21, reward: 80, done: false, festival: true },
    { id: 'o4', text: 'Panen 10 tanaman apa saja sebelum hari 28', need: { any: 10 }, deadline: 28, reward: 50, done: false }
  ];
}

// Menjual seluruh isi keranjang di akhir hari. Mengembalikan koin masuk.
function sellBasket(state) {
  var season = seasonOf(state.day).id;
  var earned = 0, count = 0;
  for (var k in state.player.basket) {
    var n = state.player.basket[k];
    earned += n * sellPrice(k, season);
    count += n;
  }
  state.player.basket = {};
  state.player.coins += earned;
  state.stats.earned += earned;
  state.stats.soldToday = count;
  state.stats.earnedToday = earned;
  return earned;
}

// Memeriksa pesanan terhadap panen kumulatif; mengembalikan bonus koin.
function checkOrders(state) {
  var bonus = 0;
  for (var i = 0; i < state.orders.length; i++) {
    var o = state.orders[i];
    if (o.done || state.day > o.deadline) continue;
    var ok = true;
    for (var k in o.need) {
      var have = k === 'any' ? state.stats.harvested
                              : (state.stats.byKind[k] || 0);
      if (have < o.need[k]) { ok = false; break; }
    }
    if (ok) {
      o.done = true;
      bonus += o.reward;
      state.stats.ordersDone++;
      state.log.push('Pesanan selesai: ' + o.text + ' (+' + o.reward + ' koin)');
    }
  }
  state.player.coins += bonus;
  state.stats.earned += bonus;
  return bonus;
}

function orderProgress(state, order) {
  var parts = [];
  for (var k in order.need) {
    var have = k === 'any' ? state.stats.harvested : (state.stats.byKind[k] || 0);
    parts.push(Math.min(have, order.need[k]) + '/' + order.need[k] + (k === 'any' ? ' apa saja' : ' ' + PLANTS[k].name));
  }
  return parts.join(', ');
}
