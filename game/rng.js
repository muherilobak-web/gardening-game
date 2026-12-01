// rng.js — angka acak berbenih (mulberry32) agar cuaca, hama, dan
// pose tangkapan layar bisa diulang persis sama setiap kali dimuat.
function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeRng(seed) {
  var next = mulberry32(seed);
  return {
    next: next,
    int: function (min, max) { return min + Math.floor(next() * (max - min + 1)); },
    pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
    chance: function (p) { return next() < p; }
  };
}
