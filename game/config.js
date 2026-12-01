// config.js — semua angka dan teks tetap permainan.
// Satu pekerjaan: menjadi satu-satunya tempat konstanta tinggal.
var CFG = {
  W: 1280, H: 800,
  DAYS_PER_SEASON: 7, TOTAL_DAYS: 28,
  SEASONS: [
    { id: 'spring', name: 'Musim Semi', short: 'SEMI', sky: ['#bfe8ff', '#e8f7d9'], hill: '#7cc46a', grass: '#8fd07a', soil: '#7a5230' },
    { id: 'summer', name: 'Musim Panas', short: 'PANAS', sky: ['#ffe9a8', '#fff3c4'], hill: '#d8b34a', grass: '#c9a94e', soil: '#8a5f36' },
    { id: 'autumn', name: 'Musim Gugur', short: 'GUGUR', sky: ['#ffd9a0', '#ffe9c9'], hill: '#c07a3e', grass: '#d08a4a', soil: '#6e4a2c' },
    { id: 'winter', name: 'Musim Dingin', short: 'DINGIN', sky: ['#dfe9f5', '#f2f6fb'], hill: '#aebfd4', grass: '#cdd9e6', soil: '#5d4a38' }
  ],
  WEATHER: {
    sunny:  { name: 'Cerah',     icon: '☀', evap: 0,  rain: false },
    cloudy: { name: 'Berawan',   icon: '☁', evap: -4, rain: false },
    rain:   { name: 'Hujan',     icon: '☂', evap: -14, rain: true },
    heat:   { name: 'Gelombang Panas', icon: '♨', evap: 22, rain: false },
    frost:  { name: 'Embun Beku', icon: '❄', evap: -6, rain: false }
  },
  TANK_MAX: 100, WATER_COST: 8, WATER_GAIN: 45,
  START_COINS: 60, START_TANK: 80,
  FESTIVAL_DAY: 21,
  LAYOUT: {
    topBar: { x: 0, y: 0, w: 1280, h: 46 },
    calendar: { x: 8, y: 50, w: 1264, h: 46 },
    seedBag: { x: 8, y: 104, w: 188, h: 452 },
    tools: { x: 8, y: 564, w: 188, h: 228 },
    garden: { x: 204, y: 104, w: 872, h: 540 },
    orders: { x: 1084, y: 104, w: 188, h: 300 },
    basket: { x: 1084, y: 412, w: 188, h: 232 },
    status: { x: 204, y: 652, w: 872, h: 140 }
  },
  PLOT: { cols: 4, rows: 3, w: 190, h: 140, gap: 14, x0: 239, y0: 150 }
};

// Posisi hiasan di strip atas area kebun (y 104..146).
CFG.DECOR = {
  pond: { x: 1000, y: 112, w: 70, h: 32 },
  scarecrow: { x: 232, y: 108 },
  shed: { x: 330, y: 106, w: 64, h: 40 },
  compost: { x: 430, y: 112, w: 56, h: 34 }
};
