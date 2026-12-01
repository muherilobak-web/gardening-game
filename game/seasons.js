// seasons.js — musim, cuaca, dan kalender 28 hari.
// Satu pekerjaan: tahu hari ini musim apa, cuaca apa, dan apa besok.
function seasonOf(day) {
  var idx = Math.min(3, Math.floor((day - 1) / CFG.DAYS_PER_SEASON));
  return CFG.SEASONS[idx];
}
function seasonIndex(day) {
  return Math.min(3, Math.floor((day - 1) / CFG.DAYS_PER_SEASON));
}
function dayInSeason(day) {
  return ((day - 1) % CFG.DAYS_PER_SEASON) + 1;
}
function isFestivalDay(day) { return day === CFG.FESTIVAL_DAY; }

// Prakiraan 28 hari, deterministik dari benih tetap supaya kalender
// di strip atas selalu sama di setiap muatan dan setiap tangkapan layar.
function buildForecast() {
  var rng = makeRng(20261201);
  var out = [];
  for (var day = 1; day <= CFG.TOTAL_DAYS; day++) {
    var s = seasonOf(day).id;
    var roll = rng.next();
    var w;
    if (s === 'spring')      w = roll < 0.35 ? 'rain' : roll < 0.6 ? 'cloudy' : 'sunny';
    else if (s === 'summer') w = roll < 0.45 ? 'sunny' : roll < 0.7 ? 'heat' : roll < 0.9 ? 'cloudy' : 'rain';
    else if (s === 'autumn') w = roll < 0.4 ? 'cloudy' : roll < 0.65 ? 'sunny' : roll < 0.85 ? 'rain' : 'heat';
    else                     w = roll < 0.35 ? 'frost' : roll < 0.65 ? 'cloudy' : roll < 0.85 ? 'rain' : 'sunny';
    out.push(w);
  }
  // Festival panen selalu cerah, hari terakhir selalu bersalju dingin.
  out[CFG.FESTIVAL_DAY - 1] = 'sunny';
  out[CFG.TOTAL_DAYS - 1] = 'frost';
  return out;
}

// Penguapan harian per musim, sebelum ditambah efek cuaca.
function evaporationFor(state) {
  var s = seasonOf(state.day).id;
  var base = s === 'summer' ? 28 : s === 'winter' ? 8 : 14;
  return base + CFG.WEATHER[state.weather].evap;
}
