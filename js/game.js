"use strict";
/* Cubiq — çekirdek oyun mantığı (arayüzden ve çizimden bağımsız) */

/* Puanlama katsayıları (v4: tavlanmış his için yükseltildi)
   - yerleştirme: hücre başına perBlock
   - patlama: lineBase × L × (L+1) / 2 (1 çizgi 200, 2 çizgi 600, 3 çizgi 1200, 4 çizgi 2000)
   - seri çarpanı: 1 + streakStep × (seri−1) → seri 5'te ×3 */
const SCORE = { perBlock: 2, lineBase: 200, streakStep: 0.5 };

const TIME_MODE_MS = 120000; // Zamana Karşı: 2 dakika

/* Macera modu bölümleri — hedef tipleri: score | lines | streak | combo | gems | ice
   fill: başlangıçta dolu gelen kare sayısı · par: 3 yıldız için en çok hamle (yoksa 22)
   ice: hazır karelerin kaçı buzlu (çizgi ilk seferde buzu kırar, blok ikincide patlar)
   gems: hazır karelerin kaçında mücevher var; hedefin kalanı yeni parçalarla gelir */
const LEVELS = [
  { name: "İlk Adım", goal: { type: "score", v: 300 } },
  { name: "Çizgi Ustası", goal: { type: "lines", v: 3 } },
  { name: "Bin Puan", goal: { type: "score", v: 1000 } },
  { name: "Alev Al", goal: { type: "streak", v: 2 } },
  { name: "Çift Vuruş", goal: { type: "combo", v: 2 } },
  { name: "Sekiz Çizgi", goal: { type: "lines", v: 8 } },
  { name: "Alev Ustası", goal: { type: "streak", v: 4 } },
  { name: "Üç Bin", goal: { type: "score", v: 3000 } },
  { name: "Üçlü Vuruş", goal: { type: "combo", v: 3 } },
  { name: "Final: 6000", goal: { type: "score", v: 6000 } },
  { name: "Yeni Ufuk", goal: { type: "lines", v: 10 }, par: 27 },
  { name: "Taşlı Yol", goal: { type: "lines", v: 6 }, fill: 16, par: 16 },
  { name: "Dört Bin", goal: { type: "score", v: 4000 }, par: 40 },
  { name: "Üçlü Seri", goal: { type: "streak", v: 3 }, fill: 12, par: 42 },
  { name: "Sıkı Çift", goal: { type: "combo", v: 2 }, fill: 20, par: 40 },
  { name: "On İki Çizgi", goal: { type: "lines", v: 12 }, fill: 12, par: 32 },
  { name: "Dar Geçit", goal: { type: "score", v: 3000 }, fill: 20, par: 30 },
  { name: "Kıvılcım", goal: { type: "streak", v: 3 }, fill: 18, par: 42 },
  { name: "Beş Bin", goal: { type: "score", v: 5000 }, par: 50 },
  { name: "Kale: 15 Çizgi", goal: { type: "lines", v: 15 }, fill: 16, par: 40 },
  { name: "Moloz", goal: { type: "lines", v: 10 }, fill: 22, par: 27 },
  { name: "Altı Bin", goal: { type: "score", v: 6000 }, fill: 12, par: 60 },
  { name: "Hızlı Alev", goal: { type: "streak", v: 3 }, fill: 22, par: 42 },
  { name: "Çift Kapı", goal: { type: "combo", v: 2 }, fill: 24, par: 40 },
  { name: "On Sekiz Çizgi", goal: { type: "lines", v: 18 }, par: 49 },
  { name: "Kaya Bahçesi", goal: { type: "score", v: 5000 }, fill: 22, par: 50 },
  { name: "Dörtlü Alev", goal: { type: "streak", v: 4 }, par: 100 },
  { name: "Yirmi Çizgi", goal: { type: "lines", v: 20 }, fill: 12, par: 54 },
  { name: "Yedi Bin", goal: { type: "score", v: 7000 }, par: 70 },
  { name: "Kale: Üçlü Vuruş", goal: { type: "combo", v: 3 }, par: 110 },
  { name: "Enkaz", goal: { type: "lines", v: 15 }, fill: 24, par: 40 },
  { name: "Sekiz Bin", goal: { type: "score", v: 8000 }, par: 80 },
  { name: "Taşta Alev", goal: { type: "streak", v: 4 }, fill: 12, par: 100 },
  { name: "Yirmi Dört Çizgi", goal: { type: "lines", v: 24 }, par: 65 },
  { name: "Çatlak Zemin", goal: { type: "score", v: 7000 }, fill: 20, par: 70 },
  { name: "Dar Alanda Çift", goal: { type: "combo", v: 2 }, fill: 26, par: 40 },
  { name: "Yirmi Beş Çizgi", goal: { type: "lines", v: 25 }, fill: 16, par: 68 },
  { name: "Dokuz Bin", goal: { type: "score", v: 9000 }, par: 90 },
  { name: "Kor", goal: { type: "streak", v: 4 }, fill: 16, par: 100 },
  { name: "Kale: 30 Çizgi", goal: { type: "lines", v: 30 }, par: 81 },
  { name: "Yıkıntı", goal: { type: "lines", v: 20 }, fill: 24, par: 54 },
  { name: "On Bin", goal: { type: "score", v: 10000 }, par: 100 },
  { name: "Üçlü Taş", goal: { type: "combo", v: 3 }, fill: 12, par: 110 },
  { name: "Otuz Çizgi", goal: { type: "lines", v: 30 }, fill: 16, par: 81 },
  { name: "Fırtına", goal: { type: "score", v: 9000 }, fill: 20, par: 90 },
  { name: "Sönmeyen Alev", goal: { type: "streak", v: 4 }, fill: 20, par: 100 },
  { name: "Otuz Beş Çizgi", goal: { type: "lines", v: 35 }, par: 94 },
  { name: "On İki Bin", goal: { type: "score", v: 12000 }, par: 120 },
  { name: "Beşli Alev", goal: { type: "streak", v: 5 }, par: 140 },
  { name: "Büyük Final: 45 Çizgi", goal: { type: "lines", v: 45 }, fill: 16, par: 122 },
  { name: "İlk İnci", goal: { type: "gems", v: 4 }, fill: 12, gems: 4, par: 15 },
  { name: "Kıyı", goal: { type: "lines", v: 10 }, fill: 12, par: 26 },
  { name: "İlk Buz", goal: { type: "ice", v: 4 }, fill: 12, ice: 4, par: 17 },
  { name: "İnci Avı", goal: { type: "gems", v: 8 }, fill: 14, gems: 5, par: 18 },
  { name: "Donmuş Kıyı", goal: { type: "lines", v: 12 }, fill: 14, ice: 5, par: 32 },
  { name: "Mercan Kırığı", goal: { type: "ice", v: 7 }, fill: 16, ice: 7, par: 20 },
  { name: "Derin Dalış", goal: { type: "score", v: 5000 }, fill: 14, ice: 4, par: 52 },
  { name: "Hazine Sandığı", goal: { type: "gems", v: 12 }, fill: 16, gems: 6, par: 22 },
  { name: "Akıntı", goal: { type: "streak", v: 3 }, fill: 14, ice: 3, par: 56 },
  { name: "Kale: Resifin Kalbi", goal: { type: "gems", v: 14 }, fill: 18, ice: 5, gems: 7, par: 26 },
  { name: "Kar Tanesi", goal: { type: "ice", v: 8 }, fill: 16, ice: 8, par: 20 },
  { name: "Buz Pateni", goal: { type: "lines", v: 15 }, fill: 16, ice: 5, par: 39 },
  { name: "Kızak", goal: { type: "score", v: 6000 }, fill: 12, ice: 5, par: 61 },
  { name: "Donmuş Göl", goal: { type: "ice", v: 10 }, fill: 18, ice: 10, par: 23 },
  { name: "Fener Işığı", goal: { type: "gems", v: 12 }, fill: 18, ice: 4, gems: 7, par: 24 },
  { name: "Kartopu", goal: { type: "combo", v: 2 }, fill: 20, ice: 5, par: 33 },
  { name: "Buz Sarkıtı", goal: { type: "ice", v: 12 }, fill: 20, ice: 12, par: 23 },
  { name: "Tipi", goal: { type: "lines", v: 18 }, fill: 18, ice: 6, par: 46 },
  { name: "Kayıp Eldiven", goal: { type: "gems", v: 15 }, fill: 18, ice: 6, gems: 8, par: 30 },
  { name: "Kale: Buz Sarayı", goal: { type: "ice", v: 14 }, fill: 22, ice: 14, par: 24 },
  { name: "İlk Hasat", goal: { type: "gems", v: 14 }, fill: 14, gems: 6, par: 30 },
  { name: "Mor Tarla", goal: { type: "lines", v: 20 }, fill: 16, ice: 4, par: 52 },
  { name: "Rüzgâr", goal: { type: "streak", v: 3 }, fill: 18, ice: 4, par: 29 },
  { name: "Değirmen Taşı", goal: { type: "score", v: 7000 }, fill: 18, ice: 5, par: 68 },
  { name: "Çiy Damlası", goal: { type: "gems", v: 16 }, fill: 18, ice: 4, gems: 8, par: 31 },
  { name: "Sabah Ayazı", goal: { type: "ice", v: 12 }, fill: 20, ice: 12, par: 23 },
  { name: "Balözü", goal: { type: "gems", v: 18 }, fill: 20, ice: 5, gems: 8, par: 36 },
  { name: "Çift Sıra", goal: { type: "combo", v: 2 }, fill: 22, ice: 6, par: 23 },
  { name: "Uzun Yol", goal: { type: "lines", v: 24 }, fill: 16, ice: 6, par: 64 },
  { name: "Kale: Büyük Hasat", goal: { type: "gems", v: 20 }, fill: 22, ice: 6, gems: 9, par: 39 },
  { name: "Kum Tepesi", goal: { type: "lines", v: 20 }, fill: 22, ice: 5, par: 52 },
  { name: "Vaha", goal: { type: "gems", v: 18 }, fill: 18, ice: 5, gems: 8, par: 36 },
  { name: "Serap", goal: { type: "score", v: 8000 }, fill: 18, ice: 6, par: 78 },
  { name: "Gece Ayazı", goal: { type: "ice", v: 14 }, fill: 22, ice: 14, par: 24 },
  { name: "Kervan Yükü", goal: { type: "gems", v: 20 }, fill: 20, ice: 6, gems: 9, par: 38 },
  { name: "Kum Fırtınası", goal: { type: "streak", v: 4 }, fill: 12, ice: 3, par: 125 },
  { name: "Dar Kanyon", goal: { type: "lines", v: 22 }, fill: 24, ice: 6, par: 56 },
  { name: "Gömülü Taşlar", goal: { type: "gems", v: 22 }, fill: 22, ice: 7, gems: 9, par: 43 },
  { name: "Donmuş Kuyu", goal: { type: "ice", v: 15 }, fill: 24, ice: 15, par: 28 },
  { name: "Kale: Kayıp Şehir", goal: { type: "gems", v: 24 }, fill: 24, ice: 7, gems: 10, par: 49 },
  { name: "Kutup Yolu", goal: { type: "ice", v: 14 }, fill: 20, ice: 14, par: 28 },
  { name: "Yeşil Perde", goal: { type: "score", v: 9000 }, fill: 16, ice: 6, par: 92 },
  { name: "Yıldız Tozu", goal: { type: "gems", v: 22 }, fill: 20, ice: 7, gems: 9, par: 45 },
  { name: "Buzul", goal: { type: "ice", v: 16 }, fill: 24, ice: 16, par: 26 },
  { name: "Otuz Çizgi: Kutup", goal: { type: "lines", v: 30 }, fill: 18, ice: 8, par: 75 },
  { name: "Kutup Alevi", goal: { type: "streak", v: 4 }, fill: 14, ice: 4, par: 83 },
  { name: "Buzdağı", goal: { type: "ice", v: 17 }, fill: 22, ice: 17, par: 28 },
  { name: "Işık Avcısı", goal: { type: "gems", v: 25 }, fill: 24, ice: 8, gems: 10, par: 50 },
  { name: "On Bin: Ayaz", goal: { type: "score", v: 10000 }, fill: 20, ice: 7, par: 99 },
  { name: "Büyük Final: Kuzey Tacı", goal: { type: "gems", v: 30 }, fill: 26, ice: 10, gems: 12, par: 60 },
];

/* seed'li RNG: Günlük Görev'de tüm oyuncular aynı gün aynı parça dizisini alır */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = Math.random;

/* Günlük Görev'in başlangıç sayısı: 28 Aralık 2026 → 20261228 */
const dailySeed = (d) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

const Game = {
  N: 8,
  grid: null,            // 8x8; hücre: null veya renk indeksi
  marks: null,           // 8x8; hücre: null, "gem" (mücevher) ya da "ice" (buz)
  gems: 0,               // toplanan mücevher
  tray: [null, null, null],
  score: 0,
  best: 0,
  streak: 0,             // üst üste patlama serisi
  over: false,
  paused: false,
  reviveUsed: false,
  coinReviveUsed: false,
  hintUsed: false,
  completed: false,
  mode: "classic",       // "classic" | "time" | "daily" | "adventure"
  levelIdx: 0,           // yalnızca adventure modunda
  timeLeft: 0,           // yalnızca time modunda (ms)
  stats: null,           // oyun içi: { lines, maxCombo, bestStreak }

  init() {
    this.grid = Array.from({ length: this.N }, () => Array(this.N).fill(null));
    this.marks = Array.from({ length: this.N }, () => Array(this.N).fill(null));
    this.fallingPieces = []; // { piece, startR, targetR, c, color, t0, duration }
    this.reset();
  },

  /* Mod başlatma: mod rekorunu yükler (eski tek-rekor anahtarını klasik'e taşır) */
  start(mode, levelIdx, seed) {
    this.mode = mode === "time" ? "time" : mode === "daily" ? "daily" : mode === "adventure" ? "adventure" : "classic";
    /* seed + log: sunucu oyunu baştan oynatıp skoru doğrular (replay.mjs) */
    this.seed = seed ?? (this.mode === "daily" ? dailySeed(new Date()) : (Math.random() * 2 ** 32) >>> 0);
    rng = mulberry32(this.seed);
    if (this.mode === "adventure") {
      /* levelIdx verilmezse (yeniden başlat) mevcut bölüm korunur */
      this.levelIdx = Math.max(0, Math.min(LEVELS.length - 1,
        levelIdx != null ? Number(levelIdx) || 0 : this.levelIdx || 0));
    }
    const key = this.bestKey();
    let raw = DB.get(key, null);
    if (raw === null && this.mode === "classic") raw = DB.get("cubiq.best", null); // v2 tek rekor
    this.best = raw === null ? 0 : Number(raw) || 0;
    if (this.best > 0) DB.set(key, String(this.best));
    this.paused = false;
    this.timeLeft = this.mode === "time" ? TIME_MODE_MS : 0;
    this.reset();
  },

  bestKey() { return "cubiq.best." + this.mode; },

  /* Zamana Karşı sayacı; true dönerse süre bitti (arayüz oyunu bitirmeli) */
  advanceTime(dt) {
    if (this.mode !== "time" || this.paused || this.over) return false;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    return this.timeLeft === 0;
  },

  reset() {
    for (let r = 0; r < this.N; r++) { this.grid[r].fill(null); this.marks[r].fill(null); }
    this.gems = 0;
    this.fallingPieces = [];
    this.score = 0;
    this.streak = 0;
    this.over = false;
    this.paused = false;
    this.reviveUsed = false;
    this.coinReviveUsed = false;
    this.hintUsed = false;
    this.completed = false;
    this.log = [];
    this.stats = { lines: 0, maxCombo: 0, bestStreak: 0, moves: 0 };
    this.tray = [null, null, null];
    if (this.mode === "adventure") this.fillStart(LEVELS[this.levelIdx]);
    this.refill();
  },

  /* Bölümün hazır kareleri: hiçbir satır/sütun 5'ten fazla dolmaz, tahta oynanabilir kalır */
  fillStart({ fill: count = 0, ice = 0, gems = 0 }) {
    const cells = [];
    for (let i = 0; i < this.N * this.N; i++) cells.push([rng(), (i / this.N) | 0, i % this.N]);
    cells.sort((a, b) => a[0] - b[0]);
    const rows = Array(this.N).fill(0), cols = Array(this.N).fill(0);
    for (const [, r, c] of cells) {
      if (count === 0) break;
      if (rows[r] >= 5 || cols[c] >= 5) continue;
      this.grid[r][c] = (rng() * COLORS.length) | 0;
      this.marks[r][c] = ice-- > 0 ? "ice" : gems-- > 0 ? "gem" : null;
      rows[r]++; cols[c]++; count--;
    }
  },

  /* Bölüm yıldızı: par hamlede 3, bir buçuk katında 2, sonrası 1 */
  levelStars() {
    const par = LEVELS[this.levelIdx].par || 22;
    return this.stats.moves <= par ? 3 : this.stats.moves <= Math.round(par * 1.55) ? 2 : 1;
  },

  refill() {
    if (this.tray.every((p) => p === null)) {
      this.tray = [this.smartPiece(), this.smartPiece(), this.smartPiece()];
      this.addTrayGem();
    }
  },

  countMarks(kind) { return this.marks.flat().filter((m) => m === kind).length; },

  /* Mücevher bölümünde tahtadakiler hedefe yetmiyorsa yeni üçlünün bir parçası mücevher taşır */
  addTrayGem() {
    const goal = this.mode === "adventure" ? LEVELS[this.levelIdx].goal : null;
    if (!goal || goal.type !== "gems" || this.gems + this.countMarks("gem") >= goal.v) return;
    const piece = this.tray[(rng() * 3) | 0];
    piece.gem = (rng() * piece.cells.length) | 0;
  },

  /* ---------- akıllı parça dağıtımı ----------
     - tekli (1x1) olasılığı dolulukla artar: %50 boşta %10, neredeyse doluda %70
     - her parça %40 ihtimalle tahtadaki boşluklara uyan şekillerden seçilir
     - kalan durumlarda klasik ağırlıklı çekmece kullanılır
     - Günlük Görev tahtaya bakmaz: herkes gün boyu aynı parça sırasını alır */
  smartPiece() {
    if (this.mode === "daily") return randomPiece();
    const filled = this.grid.flat().filter((v) => v !== null).length;
    const f = filled / (this.N * this.N);
    const singleChance = f <= 0.5 ? 0.10 : Math.min(0.70, 0.10 + (f - 0.5) * 2.4);
    const roll = rng();
    if (roll < singleChance) {
      return { cells: [[0, 0]], color: (rng() * COLORS.length) | 0, w: 1, h: 1, id: Math.random().toString(36).slice(2, 9) };
    }
    if (roll < singleChance + 0.40) {
      const fit = this.findFittingPiece();
      if (fit) return fit;
    }
    return randomPiece();
  },

  findFittingPiece() {
    const empties = [];
    for (let r = 0; r < this.N; r++) {
      for (let c = 0; c < this.N; c++) {
        if (this.grid[r][c] === null) empties.push([r, c]);
      }
    }
    if (!empties.length) return null;
    for (let attempt = 0; attempt < 24; attempt++) {
      const shape = SHAPES[(rng() * SHAPES.length) | 0];
      const [er, ec] = empties[(rng() * empties.length) | 0];
      const [dr, dc] = shape.c[(rng() * shape.c.length) | 0];
      const r0 = er - dr, c0 = ec - dc;
      if (this.canPlaceRaw(shape.c, r0, c0)) {
        const maxR = Math.max(...shape.c.map((p) => p[0]));
        const maxC = Math.max(...shape.c.map((p) => p[1]));
        return {
          cells: shape.c.map(([a, b]) => [a, b]),
          color: (rng() * COLORS.length) | 0,
          w: maxC + 1, h: maxR + 1,
          id: Math.random().toString(36).slice(2, 9),
        };
      }
    }
    return null;
  },

  canPlaceRaw(cells, r, c) {
    for (const [dr, dc] of cells) {
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || rr >= this.N || cc < 0 || cc >= this.N || this.grid[rr][cc] !== null) return false;
    }
    return true;
  },

  canPlace(piece, r, c) {
    for (const [dr, dc] of piece.cells) {
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || rr >= this.N || cc < 0 || cc >= this.N || this.grid[rr][cc] !== null) return false;
    }
    return true;
  },

  anyPlacement(piece) {
    for (let r = 0; r <= this.N - piece.h; r++)
      for (let c = 0; c <= this.N - piece.w; c++)
        if (this.canPlace(piece, r, c)) return { r, c };
    return null;
  },

  fullLines() {
    const rows = [], cols = [];
    for (let r = 0; r < this.N; r++) if (this.grid[r].every((v) => v !== null)) rows.push(r);
    for (let c = 0; c < this.N; c++) {
      let full = true;
      for (let r = 0; r < this.N; r++) if (this.grid[r][c] === null) { full = false; break; }
      if (full) cols.push(c);
    }
    return { rows, cols };
  },

  /* Parça (r,c)'ye konursa hangi çizgiler dolar? (ızgarayı geçici olarak doldurur) */
  previewLines(piece, r, c) {
    for (const [dr, dc] of piece.cells) this.grid[r + dr][c + dc] = piece.color;
    const res = this.fullLines();
    for (const [dr, dc] of piece.cells) this.grid[r + dr][c + dc] = null;
    return res;
  },

  place(trayIdx, r, c) {
    const piece = this.tray[trayIdx];
    if (!piece || this.over || this.paused || !this.canPlace(piece, r, c)) return null;

    this.log.push([trayIdx, r, c]);
    const placed = piece.cells.map(([dr, dc]) => [r + dr, c + dc]);
    for (const [rr, cc] of placed) this.grid[rr][cc] = piece.color;
    if (piece.gem != null) this.marks[placed[piece.gem][0]][placed[piece.gem][1]] = "gem";
    this.tray[trayIdx] = null;

    /* düşüş animasyonu için kaydet (renderer kullanır) */
    const minR = Math.min(...placed.map(([rr]) => rr));
    this.fallingPieces.push({
      piece: { cells: piece.cells, color: piece.color, w: piece.w, h: piece.h },
      targetR: r,
      targetC: c,
      startR: minR - piece.h, // tahtanın üstünden başlar
      color: piece.color,
      t0: performance.now(),
      duration: 220 + Math.random() * 80, // 220-300ms
    });

    let gain = SCORE.perBlock * piece.cells.length;
    const { rows, cols } = this.fullLines();
    const lines = rows.length + cols.length;
    const cleared = [], cracked = [];

    if (lines > 0) {
      this.streak += 1;
      const mult = 1 + SCORE.streakStep * (this.streak - 1);
      gain += Math.round((SCORE.lineBase * lines * (lines + 1)) / 2 * mult);
      const seen = new Set();
      const push = (rr, cc) => {
        const k = rr * this.N + cc;
        if (!seen.has(k)) {
          seen.add(k);
          if (this.marks[rr][cc] === "ice") cracked.push({ r: rr, c: cc });
          else cleared.push({ r: rr, c: cc, color: this.grid[rr][cc], gem: this.marks[rr][cc] === "gem" });
        }
      };
      for (const rr of rows) for (let cc = 0; cc < this.N; cc++) push(rr, cc);
      for (const cc of cols) for (let rr = 0; rr < this.N; rr++) push(rr, cc);
      for (const cell of cleared) {
        this.grid[cell.r][cell.c] = null;
        if (cell.gem) this.gems++;
      }
      for (const cell of cleared.concat(cracked)) this.marks[cell.r][cell.c] = null;
    } else {
      this.streak = 0;
    }

    /* TAM TEMİZLİK: tek hamlede tahtadaki bütün kareler temizlendi */
    const fullClear = lines > 0 && this.grid.every((row) => row.every((v) => v === null));
    if (fullClear) gain += 500;

    this.score += gain;
    /* Macera modunda rekor tutulmaz — hedef bazlı ilerleme var */
    if (this.mode !== "adventure" && this.score > this.best) {
      this.best = this.score;
      DB.set(this.bestKey(), String(this.best));
    }

    this.stats.lines += lines;
    this.stats.maxCombo = Math.max(this.stats.maxCombo, lines);
    this.stats.bestStreak = Math.max(this.stats.bestStreak, this.streak);
    this.stats.moves += 1;

    this.refill();

    if (!this.tray.some((p) => p && this.anyPlacement(p))) this.over = true;

    return { placed, cleared, cracked, lines, rows, cols, gain, streak: this.streak, over: this.over, fullClear };
  },

  /* Devam jetonu (biri ücretsiz, biri altınla): alt 4 satırı temizler, temizlenen kareleri döner */
  revive(useCoins) {
    const used = useCoins ? "coinReviveUsed" : "reviveUsed";
    if (!this.over || this.mode !== "classic" || this[used]) return null;
    this[used] = true;
    this.log.push(useCoins ? "coin" : "free");
    const cleared = [];
    for (let r = 4; r < this.N; r++) {
      for (let c = 0; c < this.N; c++) {
        if (this.grid[r][c] !== null) {
          cleared.push({ r, c, color: this.grid[r][c] });
          this.grid[r][c] = null;
        }
      }
    }
    this.over = false;
    return cleared;
  },

  /* Macera bölümünün hedefi tuttu mu? */
  goalMet() {
    const g = LEVELS[this.levelIdx].goal;
    if (g.type === "score") return this.score >= g.v;
    if (g.type === "lines") return this.stats.lines >= g.v;
    if (g.type === "streak") return this.streak >= g.v;
    if (g.type === "combo") return this.stats.maxCombo >= g.v;
    if (g.type === "gems") return this.gems >= g.v;
    if (g.type === "ice") return this.countMarks("ice") === 0;
    return false;
  },

  /* düşüş animasyonlarını güncelle - bitenleri temizle */
  updateFalling(now) {
    if (!this.fallingPieces.length) return;
    this.fallingPieces = this.fallingPieces.filter((fp) => now - fp.t0 < fp.duration);
  },
};
