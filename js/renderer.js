"use strict";
/* Cubiq — canvas düzeni, premium blok sprite'ları, atmosfer ve animasyonlar */

const Renderer = (() => {
  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  let dpr = 1;

  const L = { w: 0, h: 0, boardX: 0, boardY: 0, boardSize: 0, cell: 0, trayY: 0, trayH: 0, trayCell: 0, slots: [] };

  const anims = { place: [], clear: [], beams: [], snap: [], floats: [], parts: [], rings: [], gems: [], hint: null, shake: null };
  const PART_BUDGET = 240; // aynı andaki parçacık tavanı (perf)
  let drag = null;
  let bg = null;
  let shakeEnabled = true; // ayarlardan okunur
  const calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); // az hareket isteyenler

  /* --- hareket durumu --- */
  const DROP = 110;                 // parçanın tahtaya iniş süresi (ms)
  const SETTLE = 190;               // inişten sonraki esneme süresi
  const slotIds = [null, null, null], slotT0 = [0, 0, 0]; // tepsiye yeni gelen parçanın belirme anı
  const fitCache = [null, null, null];
  let pickT0 = 0, tilt = 0, lastPx = 0; // sürüklenen parça: büyüme anı ve eğim
  let overT0 = 0;                   // oyun bittiğinde grileşme dalgasının başlangıcı

  /* --- blok sprite önbelleği --- */
  const MARGIN = 0.18; // sprite'ın gölge payı (blok boyutunun oranı)
  const sprites = new Map();
  let blockStyle = "candy"; // "candy" | "gem" | "wood" | "marble" | "neon"

  const easeOutBack = (t) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  /* candy blok: gölge + gradyan gövde + koyu dikiş konturu + köşe ışıması + bevel + parlama + speküler nokta
     (benzer premium blok oyunları standardı: keskin köşe, karoları ayıran ince koyu kenar, çapraz cam parlaması) */
  function drawCandyBlock(c, x, y, s, color) {
    const rad = Math.max(3, s * 0.17);
    c.save();
    c.shadowColor = "rgba(0,0,0,0.38)";
    c.shadowBlur = s * 0.14;
    c.shadowOffsetY = s * 0.07;
    rr(c, x, y, s, s, rad);
    c.fillStyle = colorOf(color).base;
    c.fill();
    c.restore();

    const g = c.createLinearGradient(x, y, x, y + s);
    g.addColorStop(0, colorOf(color).light);
    g.addColorStop(0.45, colorOf(color).base);
    g.addColorStop(1, colorOf(color).dark);
    rr(c, x, y, s, s, rad);
    c.fillStyle = g;
    c.fill();

    /* koyu dikiş konturu: yan yana gelen aynı renkli karolar bile ayrı okunur */
    rr(c, x + 0.75, y + 0.75, s - 1.5, s - 1.5, rad);
    c.strokeStyle = "rgba(0,0,0,0.30)";
    c.lineWidth = Math.max(1, s * 0.03);
    c.stroke();

    /* sol üst köşeden yumuşak ışıma (hacim hissi) */
    const rg = c.createRadialGradient(x + s * 0.26, y + s * 0.22, s * 0.04, x + s * 0.26, y + s * 0.22, s * 0.8);
    rg.addColorStop(0, "rgba(255,255,255,0.32)");
    rg.addColorStop(1, "rgba(255,255,255,0)");
    rr(c, x, y, s, s, rad);
    c.fillStyle = rg;
    c.fill();

    rr(c, x + 1.5, y + 1.5, s - 3, s - 3, rad * 0.85);
    const bevel = c.createLinearGradient(x, y, x, y + s);
    bevel.addColorStop(0, "rgba(255,255,255,0.35)");
    bevel.addColorStop(0.35, "rgba(255,255,255,0.06)");
    bevel.addColorStop(0.75, "rgba(0,0,0,0.06)");
    bevel.addColorStop(1, "rgba(0,0,0,0.22)");
    c.strokeStyle = bevel;
    c.lineWidth = Math.max(1.5, s * 0.055);
    c.stroke();

    /* 4 kenarlı bevel: üst/sol aydınlık, alt/sağ gölgeli kenar şeritleri */
    c.save();
    rr(c, x, y, s, s, rad);
    c.clip();
    c.fillStyle = "rgba(255,255,255,0.32)";
    c.fillRect(x + rad * 0.6, y + 1, s - rad * 1.2, Math.max(1, s * 0.05));
    c.fillStyle = "rgba(0,0,0,0.24)";
    c.fillRect(x + rad * 0.6, y + s - 1 - Math.max(1, s * 0.06), s - rad * 1.2, Math.max(1, s * 0.06));
    c.fillStyle = "rgba(255,255,255,0.09)";
    c.fillRect(x + 1, y + rad * 0.6, Math.max(1, s * 0.04), s - rad * 1.2);
    c.fillStyle = "rgba(0,0,0,0.12)";
    c.fillRect(x + s - 1 - Math.max(1, s * 0.05), y + rad * 0.6, Math.max(1, s * 0.05), s - rad * 1.2);
    /* çapraz cam parlaması: üst-soldan geçen yumuşak diyalgonal şerit */
    const dg = c.createLinearGradient(x, y + s * 0.62, x + s * 0.82, y);
    dg.addColorStop(0, "rgba(255,255,255,0)");
    dg.addColorStop(0.5, "rgba(255,255,255,0.15)");
    dg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = dg;
    c.fillRect(x, y, s, s * 0.72);
    c.restore();

    rr(c, x + s * 0.14, y + s * 0.10, s * 0.55, s * 0.20, s * 0.10);
    c.fillStyle = "rgba(255,255,255,0.34)";
    c.fill();
    /* kavisli parıltı */
    c.strokeStyle = "rgba(255,255,255,0.20)";
    c.lineWidth = Math.max(1.2, s * 0.035);
    c.beginPath();
    c.arc(x + s * 0.38, y + s * 0.44, s * 0.26, Math.PI * 1.02, Math.PI * 1.5);
    c.stroke();
    rr(c, x + s * 0.20, y + s * 0.13, s * 0.10, s * 0.10, s * 0.05);
    c.fillStyle = "rgba(255,255,255,0.55)";
    c.fill();
  }

  /* ---------- 3B malzemeler ----------
     img/blocks.webp kendi 3B modellerimizden üretilir (art/blocks.py): üst satır beyaz bloğun
     ışık-gölge haritası, alt satır yalnızca parlaması. Blok = tema rengi × ışık + parlama;
     böylece tek görsel bütün temalarda çalışır. Görsel yüklenmezse koddaki çizim kullanılır. */
  const MAT = ["candy", "gem", "wood", "marble", "well"], MAP = 192;
  const mats = {};
  const masters = new Map();
  const matsReady = (() => {
    const im = new Image();
    im.src = "img/blocks.webp";
    return im.decode().then(() => {
      const c = document.createElement("canvas");
      c.width = im.width; c.height = im.height;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.drawImage(im, 0, 0);
      MAT.forEach((k, i) => {
        mats[k] = { d: x.getImageData(i * MAP, 0, MAP, MAP).data, s: x.getImageData(i * MAP, MAP, MAP, MAP).data };
      });
      dropSprites();
      ambientSprites.clear();
      buildBg();
    }).catch(() => {});
  })();

  function dropSprites() { sprites.clear(); masters.clear(); shards.clear(); }

  function rgbOf(col) { return String(col).match(/\d+/g).slice(0, 3).map(Number); }

  function tint(kind, rgb) {
    const m = mats[kind], cv = document.createElement("canvas");
    cv.width = cv.height = MAP;
    const c = cv.getContext("2d"), im = c.createImageData(MAP, MAP), o = im.data;
    /* gölgede renk hem koyulaşır hem doyar: 256 ışık düzeyi için tablo */
    const lut = rgb.map((v) => {
      const t = new Float32Array(256);
      for (let i = 0; i < 256; i++) t[i] = 255 * Math.pow(v / 255, 1 + 0.9 * (1 - i / 255)) * (i / 255);
      return t;
    });
    for (let i = 0; i < o.length; i += 4) {
      const d = m.d[i], sp = m.s[i];
      o[i] = lut[0][d] + sp; o[i + 1] = lut[1][d] + sp; o[i + 2] = lut[2][d] + sp;
      o[i + 3] = m.d[i + 3];
    }
    c.putImageData(im, 0, 0);
    return cv;
  }

  const GREY = "grey";
  const colorOf = (color) => (color === GREY ? { base: "rgb(116,121,142)", light: "rgb(160,165,186)", dark: "rgb(78,82,100)" } : COLORS[color]);

  /* stil + renk için gölgesiz, büyük boy blok */
  function master(color) {
    const key = blockStyle + ":" + color;
    let cv = masters.get(key);
    if (!cv) {
      if (mats[blockStyle]) cv = tint(blockStyle, rgbOf(colorOf(color).base));
      else {
        cv = document.createElement("canvas");
        cv.width = cv.height = MAP;
        drawFlatBlock(cv.getContext("2d"), 0, 0, MAP, color);
      }
      masters.set(key, cv);
    }
    return cv;
  }

  /* kırılan bloğun parçaları: kare, merkeze yakın bir noktadan 5 düzensiz parçaya bölünür */
  const shards = new Map();
  const CUTS = (() => {
    const mid = [0.46, 0.53], rim = [[0, 0], [0.55, 0], [1, 0.12], [1, 0.7], [0.62, 1], [0, 1], [0, 0.42]];
    return [[0, 1], [1, 2, 3], [3, 4], [4, 5, 6], [6, 0]].map((ix) => [mid, ...ix.map((i) => rim[i])]);
  })();
  function shardSet(color) {
    const key = blockStyle + ":" + color;
    let set = shards.get(key);
    if (!set) {
      const S = 72, src = master(color);
      set = CUTS.map((poly) => {
        const mx = poly.reduce((a, p) => a + p[0], 0) / poly.length, my = poly.reduce((a, p) => a + p[1], 0) / poly.length;
        const cv = document.createElement("canvas");
        cv.width = cv.height = S;
        const c = cv.getContext("2d");
        c.translate(S / 2 - mx * S, S / 2 - my * S);
        c.beginPath();
        poly.forEach((p, i) => (i ? c.lineTo(p[0] * S, p[1] * S) : c.moveTo(p[0] * S, p[1] * S)));
        c.closePath();
        c.save(); c.clip();
        c.drawImage(src, 0, 0, S, S);
        c.restore();
        c.strokeStyle = "rgba(255,255,255,0.45)";
        c.lineWidth = 2;
        c.stroke();
        return { cv, x: mx - 0.5, y: my - 0.5 };
      });
      shards.set(key, set);
    }
    return set;
  }

  /* yumuşak ışık lekesi (parıltı, alev, ışın ucu) */
  const glows = new Map();
  function glow(hex) {
    let cv = glows.get(hex);
    if (!cv) {
      cv = document.createElement("canvas");
      cv.width = cv.height = 64;
      const c = cv.getContext("2d"), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, withAlpha(hex, 1));
      g.addColorStop(0.35, withAlpha(hex, 0.45));
      g.addColorStop(1, withAlpha(hex, 0));
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
      if (glows.size > 40) glows.clear();
      glows.set(hex, cv);
    }
    return cv;
  }

  function paintBlock(c, x, y, s, color) {
    if (!mats[blockStyle]) { drawFlatBlock(c, x, y, s, color); return; }
    c.save();
    c.shadowColor = "rgba(0,0,0,0.42)";
    c.shadowBlur = s * 0.12 * dpr;
    c.shadowOffsetY = s * 0.06 * dpr;
    rr(c, x + s * 0.05, y + s * 0.05, s * 0.9, s * 0.9, s * 0.18);
    c.fillStyle = colorOf(color).dark;
    c.fill();
    c.restore();
    c.imageSmoothingQuality = "high";
    c.drawImage(master(color), x, y, s, s);
  }

  /* macera işaretleri: bloğun içindeki mücevher, bloğu saran buz */
  const MARK_IMG = Object.fromEntries(["gem", "ice"].map((k) => { const im = new Image(); im.src = `img/${k}.webp`; return [k, im]; }));
  function drawMark(c, kind, x, y, s) {
    const im = MARK_IMG[kind];
    if (!kind || !im.naturalWidth) return;
    c.save();
    c.imageSmoothingQuality = "high";
    if (kind === "ice") c.drawImage(im, x, y, s, s);
    else { /* koyu yuva: mavi mücevher her blok renginde seçilir */
      c.beginPath();
      c.arc(x + s / 2, y + s / 2, s * 0.39, 0, Math.PI * 2);
      c.fillStyle = "rgba(12,14,38,0.55)";
      c.fill();
      c.drawImage(im, x + s * 0.2, y + s * 0.21, s * 0.6, s * 0.6);
    }
    c.restore();
  }

  function blockSprite(color, size) {
    const s = Math.round(size);
    const key = blockStyle + ":" + color + ":" + s;
    if (sprites.has(key)) return sprites.get(key);
    const side = Math.ceil(s * (1 + 2 * MARGIN));
    const cv = document.createElement("canvas");
    cv.width = cv.height = Math.max(1, Math.round(side * dpr));
    const c = cv.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintBlock(c, s * MARGIN, s * MARGIN, s, color);
    sprites.set(key, cv);
    return cv;
  }

  /* havadaki parçanın yere düşen gölgesi */
  let shadowCv = null;
  function shadowSprite() {
    if (!shadowCv) {
      shadowCv = document.createElement("canvas");
      shadowCv.width = shadowCv.height = 96;
      const c = shadowCv.getContext("2d");
      c.shadowColor = "#000";
      c.shadowBlur = 14;
      c.shadowOffsetX = 200;
      rr(c, 16 - 200, 16, 64, 64, 12);
      c.fill();
    }
    return shadowCv;
  }
  function drawShadow(c, cells, x, y, cell, alpha) {
    const sp = shadowSprite(), k = cell * 1.5, o = cell * 0.25;
    c.globalAlpha = alpha;
    for (const [r, q] of cells) c.drawImage(sp, x + q * cell - o, y + r * cell - o, k, k);
    c.globalAlpha = 1;
  }

  /* rgb() ya da #hex dizgesine alfa ekler */
  function withAlpha(colStr, a) {
    const s = String(colStr);
    const m = s.match(/\d+/g);
    if (m && m.length >= 3) return `rgba(${m[0]},${m[1]},${m[2]},${a})`;
    const h = s.replace("#", "");
    const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
    const n = parseInt(full, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* görsel gelene kadar (ve neon stilinde) koddan çizilen blok */
  function drawFlatBlock(c, x, y, s, color) {
    if (blockStyle === "neon") return drawNeonBlock(c, x, y, s, color);
    return drawCandyBlock(c, x, y, s, color);
  }

  /* ---------- stil: neon (koyu cam + parlayan çerçeve) ---------- */
  function drawNeonBlock(c, x, y, s, color) {
    const rad = Math.max(2, s * 0.12);
    const col = colorOf(color);
    rr(c, x, y, s, s, rad);
    c.fillStyle = "rgba(10,12,30,0.92)";
    c.fill();
    c.save();
    rr(c, x, y, s, s, rad);
    c.clip();
    const g = c.createRadialGradient(x + s / 2, y + s / 2, 0, x + s / 2, y + s / 2, s * 0.7);
    g.addColorStop(0, withAlpha(col.base, 0.38));
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(x, y, s, s);
    c.restore();
    c.save();
    c.shadowColor = col.base;
    c.shadowBlur = s * 0.28;
    rr(c, x + 2, y + 2, s - 4, s - 4, rad);
    c.strokeStyle = col.light;
    c.lineWidth = Math.max(1.5, s * 0.06);
    c.stroke();
    c.restore();
    rr(c, x + s * 0.22, y + s * 0.22, s * 0.56, s * 0.56, rad * 0.6);
    c.strokeStyle = withAlpha(col.light, 0.5);
    c.lineWidth = 1;
    c.stroke();
  }

  function drawBlock(c, x, y, size, color, alpha = 1, scale = 1) {
    const s = size * scale;
    if (s < 2) return;
    const spr = blockSprite(color, size);
    const inset = (size - s) / 2;
    c.globalAlpha = alpha;
    c.drawImage(spr, x + inset - size * MARGIN, y + inset - size * MARGIN, s * (1 + 2 * MARGIN), s * (1 + 2 * MARGIN));
    c.globalAlpha = 1;
  }

  function drawPiece(c, piece, cx, cy, cell, alpha) {
    /* üst satırdan alta: alttaki bloğun gövdesi üsttekinin gölgesini örter */
    const w = piece.w * cell, h = piece.h * cell;
    for (const [dr, dc] of piece.cells) {
      drawBlock(c, cx - w / 2 + dc * cell, cy - h / 2 + dr * cell, cell, piece.color, alpha);
    }
    if (piece.gem != null) {
      const [dr, dc] = piece.cells[piece.gem];
      c.globalAlpha = alpha;
      drawMark(c, "gem", cx - w / 2 + dc * cell, cy - h / 2 + dr * cell, cell);
      c.globalAlpha = 1;
    }
  }

  let menuMode = true; // ana menüde yalnızca atmosfer çizilir

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    /* iOS Safari: innerHeight araç çubuğu durumuna göre değişir; visualViewport
       şu an GERÇEKTEN görünen alanı verir. CSS boyutu da açıkça piksel olarak
       atanır ki buffer ile CSS boyutu hiçbir zaman ayrışmasın (dikey kayma/ezilme). */
    const vv = window.visualViewport;
    L.w = Math.max(1, Math.round(vv ? vv.width : window.innerWidth));
    L.h = Math.max(1, Math.round(vv ? vv.height : window.innerHeight));
    canvas.style.width = L.w + "px";
    canvas.style.height = L.h + "px";
    canvas.width = Math.max(1, Math.round(L.w * dpr));
    canvas.height = Math.max(1, Math.round(L.h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = Math.max(10, L.w * 0.02);
    const gap = 14;
    const trayH = Math.min(150, Math.max(84, L.h * 0.22));
    const hudEl = document.getElementById("hud");
    L.top = menuMode || !hudEl || hudEl.classList.contains("hidden") ? 0 : hudEl.offsetHeight;
    /* -36: tahta ile tepsi arasına ipucu şeridi için pay */
    L.boardSize = Math.max(150, Math.min(L.w - pad * 2, L.h - L.top - pad - trayH - gap - 36));
    L.cell = L.boardSize / 8;
    L.boardX = (L.w - L.boardSize) / 2;
    /* uzun ekranlarda artan boşluk tahtanın üstüne, araya ve alta paylaştırılır */
    const spare = Math.max(0, L.h - L.top - pad - L.boardSize - gap - trayH - 24);
    L.boardY = pad + L.top + spare * 0.3;
    L.trayH = trayH;
    L.trayY = L.boardY + L.boardSize + Math.max(gap, Math.min(48, gap + spare * 0.3));
    L.trayCell = Math.max(10, Math.min(L.cell * 0.55, (trayH - 16) / 5, (L.w / 3 - 18) / 5));
    L.slots = [0, 1, 2].map((i) => ({ cx: (L.w / 3) * i + L.w / 6, cy: L.trayY + trayH / 2 }));

    dropSprites();
    initAmbient();
    buildBg();
  }

  /* --- arka plan atmosferi: süzülen soluk bloklar + yıldız tozu --- */
  const ambient = [];
  const dust = [];
  const ambientSprites = new Map(); /* boyut kovası + renk anahtarlı mini sprite'lar */
  function initAmbient() {
    ambient.length = 0;
    const n = Math.min(18, Math.max(10, Math.round(L.w / 70)));
    for (let i = 0; i < n; i++) {
      ambient.push({
        x: Math.random() * L.w,
        y: Math.random() * L.h,
        s: 10 + Math.random() * 26,
        vy: 8 + Math.random() * 18,
        sway: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        color: (Math.random() * COLORS.length) | 0,
        alpha: 0.05 + Math.random() * 0.06,
        spin: (Math.random() - 0.5) * 0.5,
      });
    }
    dust.length = 0;
    const dn = Math.min(16, Math.max(8, Math.round((L.w * L.h) / 42000)));
    for (let i = 0; i < dn; i++) {
      dust.push({
        x: Math.random() * L.w,
        y: Math.random() * L.h,
        r: 0.8 + Math.random() * 1.5,
        sp: 0.5 + Math.random() * 1.1,
        ph: Math.random() * Math.PI * 2,
      });
    }
    ambientSprites.clear();
  }

  function ambientSprite(color, s) {
    const bucket = Math.max(6, Math.round(s / 4) * 4); /* 4px kovası: sprite sayısı sınırlı kalır */
    const key = color + ":" + bucket;
    let cv = ambientSprites.get(key);
    if (!cv) {
      const pad = 2;
      cv = document.createElement("canvas");
      cv.width = bucket + pad * 2;
      cv.height = bucket + pad * 2;
      const c2 = cv.getContext("2d");
      c2.imageSmoothingQuality = "high";
      c2.drawImage(master(color), pad, pad, bucket, bucket);
      ambientSprites.set(key, cv);
    }
    return cv;
  }

  function drawAmbient(now) {
    const t = now / 1000;
    /* yıldız tozu: sabit konum, sinüsle yanıp sönen minik noktalar */
    ctx.fillStyle = "#ffffff";
    for (const d of dust) {
      ctx.globalAlpha = 0.08 + 0.18 * (0.5 + 0.5 * Math.sin(t * d.sp + d.ph));
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    const span = L.h + 60;
    for (const a of ambient) {
      const y = (((a.y - a.vy * t) % span) + span) % span - 30;
      const x = a.x + Math.sin(t * 0.4 + a.phase) * a.sway;
      /* menüde bloklar belirgin süzülür, oyunda dikkat dağıtmayacak kadar silik kalır */
      const s = menuMode ? a.s * 1.3 : a.s;
      ctx.save();
      ctx.globalAlpha = menuMode ? a.alpha * 4.5 : a.alpha;
      ctx.translate(x, y);
      ctx.rotate(a.phase + (calm ? 0 : t * a.spin));
      ctx.drawImage(ambientSprite(a.color, s), -s / 2, -s / 2, s, s);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function buildBg() {
    if (L.w <= 0 || L.cell <= 0) return; /* düzen henüz hesaplanmadı (resize sonrası yeniden kurulur) */
    bg = document.createElement("canvas");
    bg.width = Math.max(1, Math.round(L.w * dpr));
    bg.height = Math.max(1, Math.round(L.h * dpr));
    const b = bg.getContext("2d");
    b.setTransform(dpr, 0, 0, dpr, 0, 0);

    /* derinlik: tema paletinden ışımalar + vinyet (statik olduğu için önbelleğe pişer) */
    const CV = activeTheme().canvas || {};
    const big = Math.max(L.w, L.h);
    const blobs = [
      { x: L.w * 0.16, y: L.h * 0.22, r: big * 0.32, c: withAlpha(COLORS[5].base, 0.10) },
      { x: L.w * 0.86, y: L.h * 0.62, r: big * 0.30, c: withAlpha(COLORS[6].base, 0.09) },
      { x: L.w * 0.52, y: L.h * 0.98, r: big * 0.28, c: withAlpha(COLORS[4].base, 0.08) },
      { x: L.w * 0.50, y: L.h * 0.06, r: big * 0.24, c: withAlpha(COLORS[2].base, 0.07) },
    ];
    for (const bl of blobs) {
      const rg = b.createRadialGradient(bl.x, bl.y, 0, bl.x, bl.y, bl.r);
      rg.addColorStop(0, bl.c);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      b.fillStyle = rg;
      b.fillRect(0, 0, L.w, L.h);
    }
    const vg = b.createRadialGradient(L.w / 2, L.h / 2, Math.min(L.w, L.h) * 0.45, L.w / 2, L.h / 2, big * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, CV.vignette || "rgba(0,0,0,0.26)");
    b.fillStyle = vg;
    b.fillRect(0, 0, L.w, L.h);

    const light = activeTheme().ui === "light";
    const mix = (a, k, to) => a.map((v, i) => v + (to[i] - v) * k);
    const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const css = (a) => `rgb(${a.map(Math.round).join(",")})`;
    const deep = hexRgb(activeTheme().bg[light ? 0 : 1]), top = hexRgb(activeTheme().bg[0]);
    const pad = Math.max(8, Math.min(12, L.boardX - 1));
    const px = L.boardX - pad, py = L.boardY - pad;
    const pw = L.boardSize + pad * 2, ph = L.boardSize + pad * 2;
    const prad = Math.max(12, L.cell * 0.34);

    /* çerçeve: ışığı üstten alan kalın, yuvarlak kenarlı tabla */
    b.save();
    b.shadowColor = CV.panelShadow || (light ? "rgba(70,90,150,0.35)" : "rgba(0,0,0,0.5)");
    b.shadowBlur = 30 * dpr;
    b.shadowOffsetY = 14 * dpr;
    rr(b, px, py, pw, ph, prad);
    const fg = b.createLinearGradient(0, py, 0, py + ph);
    fg.addColorStop(0, css(mix(top, light ? 0.75 : 0.30, [255, 255, 255])));
    fg.addColorStop(0.5, css(mix(top, light ? 0.45 : 0.14, [255, 255, 255])));
    fg.addColorStop(1, css(mix(top, light ? 0.10 : 0.12, light ? [120, 140, 190] : [0, 0, 0])));
    b.fillStyle = fg;
    b.fill();
    b.restore();
    const line = (o, col0, col1, lw) => {
      rr(b, px + o, py + o, pw - o * 2, ph - o * 2, prad - o);
      const g = b.createLinearGradient(0, py, 0, py + ph);
      g.addColorStop(0, col0);
      g.addColorStop(1, col1);
      b.strokeStyle = g;
      b.lineWidth = lw;
      b.stroke();
    };
    line(1, light ? "#ffffff" : "rgba(255,255,255,0.55)", light ? "rgba(90,110,170,0.35)" : "rgba(0,0,0,0.45)", 1.6);
    line(pad - 3, light ? "rgba(80,100,160,0.35)" : "rgba(0,0,0,0.55)", light ? "#ffffff" : "rgba(255,255,255,0.28)", 2);
    /* iç zemin */
    rr(b, L.boardX - 2, L.boardY - 2, L.boardSize + 4, L.boardSize + 4, prad - pad + 6);
    b.fillStyle = css(light ? mix(deep, 0.12, [90, 110, 170]) : mix(deep, 0.35, [0, 0, 0]));
    b.fill();

    if (mats.well) {
      const well = tint("well", light ? mix(deep, 0.10, [120, 140, 190]) : mix(top, 0.35, deep));
      b.imageSmoothingQuality = "high";
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) b.drawImage(well, L.boardX + c * L.cell, L.boardY + r * L.cell, L.cell, L.cell);
    } else {
      const inset = Math.max(2, L.cell * 0.06);
      b.fillStyle = CV.socketTop || "rgba(0,0,0,0.28)";
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        rr(b, L.boardX + c * L.cell + inset, L.boardY + r * L.cell + inset, L.cell - inset * 2, L.cell - inset * 2, Math.max(3, L.cell * 0.15));
        b.fill();
      }
    }

    /* tepsi yuvaları: parçaların altında yumuşak "kuyu" (statik, bedava) */
    if (!menuMode && L.slots.length === 3) {
      const wellW = Math.min(L.w / 3 - 12, L.trayCell * 5 + 14);
      const wellH = L.trayH - 6;
      for (const s of L.slots) {
        const wx = s.cx - wellW / 2, wy = s.cy - wellH / 2;
        rr(b, wx, wy, wellW, wellH, 16);
        const wg = b.createLinearGradient(0, wy, 0, wy + wellH);
        wg.addColorStop(0, CV.socketTop || "rgba(0,0,0,0.24)");
        wg.addColorStop(1, CV.socketBottom || "rgba(0,0,0,0.10)");
        b.fillStyle = wg;
        b.fill();
        b.strokeStyle = "rgba(255,255,255,0.05)";
        b.lineWidth = 1;
        rr(b, wx + 1, wy + 1, wellW - 2, wellH - 2, 15);
        b.stroke();
      }
    }
  }

  /* --- parçacıklar --- */
  const cellMid = (c) => L.boardX + (c + 0.5) * L.cell, rowMid = (r) => L.boardY + (r + 0.5) * L.cell;

  /* bir blok kırılır: dokulu parçalar yerleştirilen parçadan dışa savrulur, üstüne kıvılcım */
  function spawnBreak(cell, from, t0, power) {
    const x = cellMid(cell.c), y = rowMid(cell.r);
    const away = Math.atan2(y - from.y, x - from.x || 0.01);
    const set = shardSet(cell.color);
    const n = calm ? 0 : set.length;
    for (let i = 0; i < n && anims.parts.length < PART_BUDGET; i++) {
      const sh = set[i], a = Math.atan2(sh.y, sh.x), v = 90 + Math.random() * 120;
      anims.parts.push({
        kind: "shard", img: sh.cv,
        x: x + sh.x * L.cell, y: y + sh.y * L.cell,
        vx: Math.cos(a) * v + Math.cos(away) * 60 * power,
        vy: Math.sin(a) * v + Math.sin(away) * 40 * power - 130 - Math.random() * 120,
        g: 1250, s: L.cell * (0.86 + Math.random() * 0.14),
        rot: 0, vr: (Math.random() - 0.5) * 13,
        t0, life: 560 + Math.random() * 260,
      });
    }
    for (let i = 0; i < 2 && anims.parts.length < PART_BUDGET; i++) {
      const a = Math.random() * Math.PI * 2, v = 50 + Math.random() * 150;
      anims.parts.push({
        kind: "spark", hex: Math.random() < 0.35 ? "#ffffff" : colorOf(cell.color).light,
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 120,
        s: L.cell * (0.12 + Math.random() * 0.16), rot: Math.random() * 3, vr: (Math.random() - 0.5) * 5,
        t0: t0 + Math.random() * 60, life: 420 + Math.random() * 380,
      });
    }
  }

  /* kırılan buz: aynı köşeli parçalar, buz renginde */
  function spawnIce(cell, t0) {
    const x = cellMid(cell.c), y = rowMid(cell.r);
    anims.rings.push({ x, y, r0: L.cell * 0.2, r1: L.cell * 0.9, t0, dur: 360 });
    for (let i = 0; i < (calm ? 0 : 9) && anims.parts.length < PART_BUDGET; i++) {
      const a = Math.random() * Math.PI * 2, v = 70 + Math.random() * 150;
      anims.parts.push({
        kind: "spark", hex: i % 3 ? "#bfeaff" : "#ffffff", x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 420, s: L.cell * (0.16 + Math.random() * 0.2),
        rot: Math.random() * 3, vr: (Math.random() - 0.5) * 6, t0, life: 420 + Math.random() * 260,
      });
    }
  }

  /* yerleştirmede hücre diplerinden ufak toz */
  function spawnDust(placed, t0) {
    if (calm) return;
    const has = new Set(placed.map(([r, c]) => r * 8 + c));
    for (const [r, c] of placed) {
      if (has.has((r + 1) * 8 + c)) continue; /* yalnız parçanın alt kenarından */
      for (const side of [-1, 1]) {
        if (anims.parts.length >= PART_BUDGET) return;
        anims.parts.push({
          kind: "dust", hex: "#ffffff",
          x: cellMid(c) + side * L.cell * (0.2 + Math.random() * 0.25), y: L.boardY + (r + 0.96) * L.cell,
          vx: side * (20 + Math.random() * 45), vy: -(6 + Math.random() * 16), g: -10,
          s: L.cell * (0.16 + Math.random() * 0.16), rot: 0, vr: 0,
          t0: t0 + Math.random() * 30, life: 320 + Math.random() * 220,
        });
      }
    }
  }

  /* seri sürerken tahtanın kenarından yükselen alevler: seri büyüdükçe sıklaşır, 4'ten sonra yanlara yayılır */
  function spawnFlames(now) {
    if (Game.over || Game.streak < 2 || calm || anims.parts.length >= PART_BUDGET * 0.7) return;
    const k = Math.min(Game.streak, 8);
    const n = k * 0.32;
    for (let i = 0; i < n; i++) {
      if (i + 1 > n && Math.random() > n % 1) break;
      const u = Math.random(), side = k >= 4 && Math.random() < 0.45;
      const right = Math.random() < 0.5;
      anims.parts.push({
        kind: "flame",
        x: side ? (right ? L.boardX + L.boardSize + 5 : L.boardX - 5) : L.boardX + u * L.boardSize,
        y: side ? L.boardY + (0.25 + u * 0.75) * L.boardSize : L.boardY + L.boardSize + 8,
        vx: side ? (right ? 6 : -6) : (Math.random() - 0.5) * 24,
        vy: -(38 + Math.random() * 40 + k * 7), g: -60,
        s: L.cell * (0.26 + Math.random() * 0.24 + k * 0.025), rot: Math.random() * 6, vr: 0,
        t0: now, life: 420 + Math.random() * 340,
      });
    }
  }

  /* rekor kutlaması: kademeli konfeti yağmuru */
  function spawnConfetti(now) {
    for (let i = 0; i < 90 && anims.parts.length < PART_BUDGET + 60; i++) {
      anims.parts.push({
        x: Math.random() * L.w,
        y: -20 - Math.random() * L.h * 0.5,
        vx: (Math.random() - 0.5) * 40,
        vy: 70 + Math.random() * 130,
        g: 26,
        s: 4 + Math.random() * 5,
        hex: COLORS[(Math.random() * COLORS.length) | 0].light,
        kind: "confetti",
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 8,
        sway: Math.random() * Math.PI * 2,
        t0: now + Math.random() * 900,
        life: 2400 + Math.random() * 1400,
      });
    }
  }

  function drawParts(now) {
    /* yerinde sıkıştırma: kare başına yeni dizi tahsisi yok */
    let w = 0;
    for (let i = 0; i < anims.parts.length; i++) {
      const p = anims.parts[i];
      if (now - p.t0 < p.life) anims.parts[w++] = p;
    }
    anims.parts.length = w;
    for (const p of anims.parts) {
      if (now < p.t0) continue;
      const k = (now - p.t0) / p.life;
      const tt = k * (p.life / 1000);
      const x = p.x + p.vx * tt;
      const y = p.y + p.vy * tt + 0.5 * p.g * tt * tt;
      if (p.kind === "flame") {
        /* sarıdan turuncuya, oradan kızıla soğuyup incelen dil */
        const hex = k < 0.3 ? "#ffe27a" : k < 0.62 ? "#ff9a2e" : "#ff4b2b";
        const s = p.s * (1 - k * 0.65);
        ctx.save();
        if (!lightUi) ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.min(1, k * 8) * (1 - k) * 0.85;
        ctx.drawImage(glow(hex), x + Math.sin(p.rot + k * 7) * s * 0.35 - s, y - s * 1.7, s * 2, s * 3);
        ctx.restore();
        continue;
      }
      if (p.kind === "dust") {
        const s = p.s * (0.6 + k * 1.2);
        ctx.globalAlpha = (1 - k) * 0.28;
        ctx.drawImage(glow(p.hex), x - s, y - s, s * 2, s * 2);
        ctx.globalAlpha = 1;
        continue;
      }
      ctx.globalAlpha = Math.max(0, 1 - k);
      ctx.fillStyle = p.hex;
      if (p.kind === "spark") {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.rot + p.vr * tt);
        const s1 = p.s * Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.12)), s2 = s1 * 0.2;
        if (!lightUi) ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.5 * (1 - k);
        ctx.drawImage(glow(p.hex), -s1 * 1.5, -s1 * 1.5, s1 * 3, s1 * 3);
        ctx.globalAlpha = 1 - k * k;
        ctx.beginPath();
        ctx.moveTo(0, -s1); ctx.quadraticCurveTo(s2 * 0.4, -s2 * 0.4, s1, 0); ctx.quadraticCurveTo(s2 * 0.4, s2 * 0.4, 0, s1);
        ctx.quadraticCurveTo(-s2 * 0.4, s2 * 0.4, -s1, 0); ctx.quadraticCurveTo(-s2 * 0.4, -s2 * 0.4, 0, -s1);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "shard") {
        const s = p.s * (1 - k * 0.45);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.rot + p.vr * tt);
        ctx.globalAlpha = k < 0.55 ? 1 : (1 - k) / 0.45;
        ctx.drawImage(p.img, -s / 2, -s / 2, s, s);
        ctx.restore();
      } else if (p.kind === "confetti") {
        ctx.save();
        ctx.translate(x + Math.sin(tt * 4 + p.sway) * 12, y);
        ctx.rotate(p.rot + p.vr * tt);
        const flip = Math.cos(tt * 7 + p.sway); /* havada takla atan kâğıt */
        ctx.scale(1, 0.15 + Math.abs(flip) * 0.85);
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.8);
        ctx.fillStyle = flip < 0 ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.18)";
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.8);
        ctx.restore();
      } else {
        rr(ctx, x, y, p.s, p.s, p.s * 0.35);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  let lightUi = false; // açık temada toplamalı ışık beyazda kaybolur

  /* satır/sütun boyunca yerleştirilen parçadan iki yana koşan ışın */
  function drawBeams(now) {
    let w = 0;
    for (let i = 0; i < anims.beams.length; i++) {
      const b = anims.beams[i], t = (now - b.t0) / 420;
      if (t < 1) anims.beams[w++] = b;
      if (t <= 0 || t >= 1) continue;
      const grow = easeOut(Math.min(1, t * 1.7)), half = L.cell / 2;
      const lo = b.at * (1 - grow), hi = b.at + (L.boardSize - b.at) * grow;
      const th = half * (1 - t * 0.8) * (0.9 + 0.15 * Math.min(3, b.power));
      ctx.save();
      ctx.translate(b.col ? cellMid(b.i) : L.boardX, b.col ? L.boardY : rowMid(b.i));
      if (b.col) ctx.transform(0, 1, 1, 0, 0, 0);
      if (!lightUi) ctx.globalCompositeOperation = "lighter";
      const g = ctx.createLinearGradient(0, -th, 0, th);
      g.addColorStop(0, withAlpha(b.hex, 0));
      g.addColorStop(0.36, withAlpha(b.hex, 0.55));
      g.addColorStop(0.5, "rgba(255,255,255,0.95)");
      g.addColorStop(0.64, withAlpha(b.hex, 0.55));
      g.addColorStop(1, withAlpha(b.hex, 0));
      ctx.globalAlpha = 1 - t * t;
      ctx.fillStyle = g;
      ctx.fillRect(lo, -th, hi - lo, th * 2);
      const e = L.cell * (1.1 - t * 0.6), sp = glow("#ffffff");
      ctx.drawImage(sp, lo - e, -e, e * 2, e * 2);
      ctx.drawImage(sp, hi - e, -e, e * 2, e * 2);
      ctx.restore();
    }
    anims.beams.length = w;
  }

  /* parça tahtada hiçbir yere sığmıyorsa tepside soluk durur (hamle başına bir kez hesaplanır) */
  function fits(i, piece) {
    const key = piece.id + ":" + Game.stats.moves + ":" + Game.score;
    if (!fitCache[i] || fitCache[i].key !== key) fitCache[i] = { key, ok: !!Game.anyPlacement(piece) };
    return fitCache[i].ok;
  }

  let frozen = false; // QA görüntü yakalama için çizim anahtarı

  function renderFrame(now) {
    lightUi = activeTheme().ui === "light";
    ctx.clearRect(0, 0, L.w, L.h);
    drawAmbient(now);
    if (menuMode) return; // ana menü: yalnızca atmosfer

    let sx = 0, sy = 0;
    if (anims.shake && shakeEnabled && !calm) {
      const t = (now - anims.shake.t0) / 380;
      if (t >= 1) anims.shake = null;
      else if (t > 0) {
        const m = anims.shake.mag * (1 - t);
        sx = Math.sin(now / 22) * m;
        sy = Math.cos(now / 17) * m;
      }
    }

    ctx.save();
    ctx.translate(sx, sy);
    if (bg) ctx.drawImage(bg, 0, 0, L.w, L.h);

    /* seri aurası: çerçevede nabız gibi atan kor ışıması (alevler parçacık olarak yükselir) */
    if (!Game.over && Game.streak >= 2) {
      const k = Math.min(Game.streak, 8), beat = calm ? 0.8 : 0.72 + 0.28 * Math.sin(now / 210);
      ctx.save();
      if (!lightUi) ctx.globalCompositeOperation = "lighter";
      for (const [lw, a, hex] of [[14, 0.10, "255,80,30"], [8, 0.18, "255,130,40"], [3, 0.55, "255,205,110"]]) {
        rr(ctx, L.boardX - 5, L.boardY - 5, L.boardSize + 10, L.boardSize + 10, L.cell * 0.3);
        ctx.strokeStyle = `rgba(${hex},${(a * beat * (0.6 + k * 0.08)).toFixed(3)})`;
        ctx.lineWidth = lw + k * 0.6;
        ctx.stroke();
      }
      ctx.restore();
    }
    spawnFlames(now);

    // yeni konan parçalar tek gövde gibi iner ve esner: hücreleri aşağıda ayrıca çizilir
    anims.place = anims.place.filter((a) => now - a.t0 < DROP + SETTLE);
    const moving = new Set();
    for (const a of anims.place) for (const [r, c] of a.cells) moving.add(r * 8 + c);

    // oyun bittiyse bloklar alttan üste grileşir
    if (Game.over && !Game.completed) { if (!overT0) overT0 = now; } else overT0 = 0;

    // sürüklenen parça hangi çizgileri dolduruyor? (o çizgiler parçanın rengine bürünür)
    const tgt = drag && drag.target && drag.target.valid ? drag.target : null;
    const lit = tgt && (tgt.sim.rows.length || tgt.sim.cols.length) ? tgt.sim : null;

    // dolu hücreler
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const col = Game.grid[r][c];
        if (col === null || moving.has(r * 8 + c)) continue;
        const x = L.boardX + c * L.cell, y = L.boardY + r * L.cell;
        if (overT0) {
          const k = Math.max(0, Math.min(1, (now - overT0 - (7 - r) * 45) / 160));
          drawBlock(ctx, x, y, L.cell, k > 0.5 ? GREY : col, 1, 1 - 0.14 * Math.sin(k * Math.PI));
        } else if (lit && (lit.rows.includes(r) || lit.cols.includes(c))) {
          drawBlock(ctx, x, y, L.cell, drag.piece.color, 1, calm ? 1 : 0.97 + 0.03 * Math.sin(now / 90));
        } else drawBlock(ctx, x, y, L.cell, col);
        drawMark(ctx, Game.marks[r][c], x, y, L.cell);
      }
    }

    for (const a of anims.place) {
      const e = now - a.t0, fall = Math.min(1, e / DROP), set = Math.max(0, (e - DROP) / SETTLE);
      const lift = calm ? 0 : (1 - fall * fall) * L.cell * 0.42;
      const sq = calm || e < DROP ? 0 : Math.sin(set * Math.PI * 2) * (1 - set) * 0.09; /* çök, geri esne */
      if (lift > 0.5) drawShadow(ctx, a.cells, L.boardX + L.cell * 0.05, L.boardY + L.cell * 0.1, L.cell, 0.35 * fall + 0.1);
      ctx.save();
      ctx.translate(a.cx, a.by - lift);
      ctx.scale(1 + sq * 0.7, 1 - sq);
      ctx.translate(-a.cx, -a.by);
      for (const [r, c] of a.cells) {
        if (a.gone && e >= DROP) continue; /* bu hamlede patladı: kırılma animasyonu devralır */
        drawBlock(ctx, L.boardX + c * L.cell, L.boardY + r * L.cell, L.cell, a.color);
        drawMark(ctx, Game.marks[r][c], L.boardX + c * L.cell, L.boardY + r * L.cell, L.cell);
      }
      if (e > DROP && !a.gone) { /* inişte yüzeyden geçen ışık */
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.35 * (1 - set);
        for (const [r, c] of a.cells) ctx.drawImage(glow("#ffffff"), L.boardX + (c - 0.15) * L.cell, L.boardY + (r - 0.15) * L.cell, L.cell * 1.3, L.cell * 1.3);
      }
      ctx.restore();
    }

    // ipucu: en iyi hamle hücrelerinde nabızlı çerçeve
    if (anims.hint) {
      const t = (now - anims.hint.t0) / anims.hint.dur;
      if (t >= 1) anims.hint = null;
      else {
        const a = 0.45 + 0.3 * Math.sin(now / 140);
        ctx.save();
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 14;
        ctx.strokeStyle = `rgba(255,255,255,${(a * (1 - t * 0.35)).toFixed(3)})`;
        ctx.lineWidth = 3;
        for (const [r, c] of anims.hint.cells) {
          rr(ctx, L.boardX + c * L.cell + 2, L.boardY + r * L.cell + 2, L.cell - 4, L.cell - 4, L.cell * 0.16);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // patlayan hücreler: mantıkta silindi; sırası gelene kadar durur, parlar ve kırılır
    let cw = 0;
    for (let i = 0; i < anims.clear.length; i++) {
      const a = anims.clear[i], e = now - a.t0;
      if (!a.broke && e >= 90) { a.broke = true; spawnBreak(a, a.from, now, a.power); }
      if (e >= 250) continue;
      anims.clear[cw++] = a;
      const x = L.boardX + a.c * L.cell, y = L.boardY + a.r * L.cell;
      if (e < 90) {
        const k = Math.max(0, e / 90);
        if (a.held && now < a.land) continue; /* hâlâ inen parçanın parçası */
        drawBlock(ctx, x, y, L.cell, a.color, 1, 1 + 0.1 * k);
        if (a.gem) drawMark(ctx, "gem", x, y, L.cell);
        if (k > 0) {
          ctx.save();
          ctx.globalAlpha = k * 0.85;
          ctx.fillStyle = "#ffffff";
          const g = L.cell * 0.05 * k;
          rr(ctx, x - g, y - g, L.cell + g * 2, L.cell + g * 2, L.cell * 0.2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        const k = (e - 90) / 160, s = L.cell * (0.9 + k * 0.7);
        ctx.save();
        if (!lightUi) ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = (1 - k) * 0.9;
        ctx.drawImage(glow(k < 0.4 ? "#ffffff" : colorOf(a.color).light), x + L.cell / 2 - s, y + L.cell / 2 - s, s * 2, s * 2);
        ctx.restore();
      }
    }
    anims.clear.length = cw;
    drawBeams(now);

    // şok dalgası halkaları
    {
      let rw = 0;
      for (let i = 0; i < anims.rings.length; i++) {
        const ring = anims.rings[i];
        const t = (now - ring.t0) / ring.dur;
        if (t < 1) anims.rings[rw++] = ring;
        if (t <= 0 || t >= 1) continue;
        const rad = ring.r0 + (ring.r1 - ring.r0) * easeOut(t);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = (1 - t) * 0.38;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1, L.cell * 0.16 * (1 - t));
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      anims.rings.length = rw;
    }

    // sürükleme hedefi: yuvada parçanın yarı saydam izi
    if (tgt) {
      for (const [dr, dc] of drag.piece.cells) {
        drawBlock(ctx, L.boardX + (tgt.c + dc) * L.cell, L.boardY + (tgt.r + dr) * L.cell, L.cell, drag.piece.color, lit ? 0.8 : 0.5);
      }
      if (lit) {
        ctx.save();
        ctx.globalAlpha = 0.55 + 0.25 * Math.sin(now / 110);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.5;
        for (const r of lit.rows) { rr(ctx, L.boardX + 1, L.boardY + r * L.cell + 1, L.boardSize - 2, L.cell - 2, L.cell * 0.2); ctx.stroke(); }
        for (const c of lit.cols) { rr(ctx, L.boardX + c * L.cell + 1, L.boardY + 1, L.cell - 2, L.boardSize - 2, L.cell * 0.2); ctx.stroke(); }
        ctx.restore();
      }
    }

    // tepsi
    for (let i = 0; i < 3; i++) {
      const piece = Game.tray[i];
      if (!piece) { slotIds[i] = null; continue; }
      if (slotIds[i] !== piece.id) { slotIds[i] = piece.id; slotT0[i] = now + i * 70; }
      if ((drag && drag.idx === i) || anims.snap.some((a) => a.idx === i)) continue;
      const k = calm ? 1 : Math.max(0, Math.min(1, (now - slotT0[i]) / 300));
      if (k <= 0) continue;
      drawPiece(ctx, piece, L.slots[i].cx, L.slots[i].cy + (1 - easeOut(k)) * 26, L.trayCell * Math.max(0.05, easeOutBack(k)), overT0 || !fits(i, piece) ? 0.38 : 1);
    }

    // tepsisine geri seken parçalar
    anims.snap = anims.snap.filter((a) => now - a.t0 < 200);
    for (const a of anims.snap) {
      const t = easeOut(Math.min(1, (now - a.t0) / 200));
      drawPiece(ctx, a.piece, a.fx + (a.tx - a.fx) * t, a.fy + (a.ty - a.fy) * t, L.cell + (L.trayCell - L.cell) * t, 1);
    }

    // sürüklenen parça: parmakla büyüyerek kalkar, gittiği yöne hafifçe yatar, altına gölge düşer
    if (drag) {
      const k = calm ? 1 : easeOut(Math.min(1, (now - pickT0) / 130));
      const cell = L.trayCell + (L.cell - L.trayCell) * k;
      const want = calm || tgt ? 0 : Math.max(-0.13, Math.min(0.13, (drag.px - lastPx) * 0.014));
      tilt += (want - tilt) * 0.18;
      lastPx = drag.px;
      const y = drag.py - drag.lift, w = drag.piece.w * cell, h = drag.piece.h * cell;
      ctx.save();
      ctx.translate(drag.px, y);
      ctx.rotate(tilt);
      drawShadow(ctx, drag.piece.cells, -w / 2 + cell * 0.12, -h / 2 + cell * 0.42 * k, cell, 0.34 * k);
      drawPiece(ctx, drag.piece, 0, 0, cell, 1);
      ctx.restore();
    }

    drawParts(now);

    // toplanan mücevherler hedef göstergesine uçar
    anims.gems = anims.gems.filter((g) => now - g.t0 < 620);
    for (const g of anims.gems) {
      const t = (now - g.t0) / 620;
      if (t < 0) continue;
      const e = t * t, s = L.cell * (0.62 + 0.3 * Math.sin(Math.min(1, t * 2) * Math.PI)) * (1 - 0.35 * e);
      ctx.drawImage(MARK_IMG.gem, g.x + (g.tx - g.x) * e - s / 2, g.y + (g.ty - g.y) * e - Math.sin(t * Math.PI) * L.cell * 0.8 - s / 2, s, s);
    }

    // uçan yazılar
    anims.floats = anims.floats.filter((f) => now - f.t0 < 950);
    for (const f of anims.floats) {
      const t = (now - f.t0) / 950;
      const sc = 0.7 + 0.3 * easeOutBack(Math.min(1, t * 4));
      ctx.globalAlpha = t < 0.7 ? 1 : Math.max(0, (1 - t) / 0.3);
      ctx.font = `900 ${Math.round((f.big ? 30 : 20) * sc)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 5;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(0,0,0,0.45)";
      const y = f.y - t * 46;
      ctx.strokeText(f.text, f.x, y);
      ctx.fillStyle = f.color || "#ffffff";
      ctx.fillText(f.text, f.x, y);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  /* --- boşta performans: hareket yoksa kareleri sektir (~20fps'e düşer) ---
     busy = sürükleme, herhangi bir animasyon (yerleşme/patlama/süpürme/halka/
     yazı/parçacık), ipucu, sarsıntı, seri aurası… hiçbiri yoksa ekran yalnızca
     yavaş süzülen atmosferden ibarettir; tam kalitede çizmeye gerek yok. */
  let idleSkip = 0;
  function isBusy() {
    if (frozen) return true; /* dondurma karelerinde tutarlılık */
    if (drag) return true;
    if (anims.shake || anims.hint || anims.beams.length) return true;
    if (!menuMode) {
      const now = performance.now();
      if (overT0 ? now - overT0 < 700 : Game.over && !Game.completed) return true;
      for (let i = 0; i < 3; i++) {
        const p = Game.tray[i];
        if (p && (slotIds[i] !== p.id || now - slotT0[i] < 320)) return true;
      }
    }
    if (anims.place.length || anims.clear.length || anims.snap.length) return true;
    if (anims.gems.length || anims.floats.length || anims.parts.length || anims.rings.length) return true;
    if (!menuMode && !Game.over && Game.streak >= 2) return true; /* alevli seri aurası nabız verir */
    return false;
  }

  return {
    canvas, L, resize,
    draw(now) {
      if (frozen) return;
      if (!isBusy()) {
        idleSkip = (idleSkip + 1) % 3;
        if (idleSkip !== 0) return; /* bu kareyi çizme — bir sonraki kareye atla */
      } else {
        idleSkip = 0;
      }
      renderFrame(now);
    },
    setFrozen(v) { frozen = !!v; },
    getHint() { return anims.hint; },
    confetti() { spawnConfetti(performance.now()); },
    retheme() { dropSprites(); ambientSprites.clear(); buildBg(); },
    setBlockStyle(id) { blockStyle = id; dropSprites(); ambientSprites.clear(); },
    ready: matsReady,
    previewBlock(canvasEl, color, styleId) {
      const prev = blockStyle;
      if (styleId) blockStyle = styleId;
      const c = canvasEl.getContext("2d");
      const d = Math.min(window.devicePixelRatio || 1, 2.5);
      const s = canvasEl.width / d;
      canvasEl.height = canvasEl.width;
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, s, s);
      paintBlock(c, s * 0.08, s * 0.05, s * 0.84, color);
      blockStyle = prev;
    },
    showHint(cells) {
      anims.hint = { cells, t0: performance.now(), dur: 2600 };
    },
    setMenuMode(m) { menuMode = !!m; resize(); },
    setDrag(d) {
      if (d && (!drag || drag.idx !== d.idx)) { pickT0 = performance.now(); lastPx = d.px; tilt = 0; }
      drag = d;
    },
    getDrag() { return drag; },
    placeEffect(res) {
      const now = performance.now();
      let from = { x: L.boardX + L.boardSize / 2, y: L.boardY + L.boardSize / 2 };
      let land = now;
      if (res.placed.length) {
        const cells = res.placed.map(([r, c]) => [r, c]);
        const cs = cells.map((p) => p[1]), rs = cells.map((p) => p[0]);
        from = { x: L.boardX + ((Math.min(...cs) + Math.max(...cs) + 1) / 2) * L.cell, y: L.boardY + ((Math.min(...rs) + Math.max(...rs) + 1) / 2) * L.cell };
        land = now + (calm ? 0 : DROP);
        const gone = new Set(res.cleared.map((k) => k.r * 8 + k.c));
        const col = (r, c) => { const k = res.cleared.find((q) => q.r === r && q.c === c); return k ? k.color : Game.grid[r][c]; };
        const add = (list, isGone) => list.length && anims.place.push({ cells: list, color: col(list[0][0], list[0][1]), cx: from.x, by: L.boardY + (Math.max(...rs) + 1) * L.cell, gone: isGone, t0: now });
        add(cells.filter(([r, c]) => !gone.has(r * 8 + c)), false);
        add(cells.filter(([r, c]) => gone.has(r * 8 + c)), true);
        spawnDust(res.placed, land);
      }
      for (const k of res.cracked || []) spawnIce(k, land);
      if (!res.cleared.length) return;
      const lines = Math.max(1, res.lines);
      const held = new Set(res.placed.map(([r, c]) => r * 8 + c));
      for (const k of res.cleared) {
        const dist = Math.hypot(cellMid(k.c) - from.x, rowMid(k.r) - from.y) / L.cell;
        anims.clear.push({ r: k.r, c: k.c, color: k.color, gem: k.gem, from, power: lines, held: held.has(k.r * 8 + k.c), land, t0: land + dist * 30 });
        if (k.gem && MARK_IMG.gem.naturalWidth) anims.gems.push({ x: cellMid(k.c), y: rowMid(k.r), tx: L.w / 2, ty: L.boardY - L.cell * 0.5, t0: land + dist * 30 + 90 });
      }
      const hex = res.placed.length ? colorOf(res.cleared.find((k) => held.has(k.r * 8 + k.c))?.color ?? res.cleared[0].color).light : "#ffffff";
      for (const r of res.rows) anims.beams.push({ i: r, col: false, at: from.x - L.boardX, hex, power: lines, t0: land });
      for (const c of res.cols) anims.beams.push({ i: c, col: true, at: from.y - L.boardY, hex, power: lines, t0: land });
      /* etki, temizlenen çizgi sayısıyla büyür */
      if (lines >= 2) {
        anims.shake = { t0: land + 40, mag: Math.min(10, 3 + lines * 1.7) };
        anims.rings.push({ x: from.x, y: from.y, r0: L.cell * 0.4, r1: L.boardSize * (0.35 + lines * 0.1), t0: land + 40, dur: 520 });
      }
      if (lines >= 3) anims.rings.push({ x: from.x, y: from.y, r0: L.cell * 0.3, r1: L.boardSize * 0.8, t0: land + 170, dur: 560 });
    },
    snapBack(idx, fx, fy) {
      const piece = Game.tray[idx];
      if (!piece) return;
      anims.snap.push({ idx, piece, fx, fy, tx: L.slots[idx].cx, ty: L.slots[idx].cy, t0: performance.now() });
    },
    float(text, x, y, big, color) {
      anims.floats.push({ text, x, y, big: !!big, color, t0: performance.now() });
    },
    boardCenter() { return { x: L.boardX + L.boardSize / 2, y: L.boardY + L.boardSize / 2 }; },
    slotCenter(i) { return { cx: L.slots[i].cx, cy: L.slots[i].cy }; },
    clearFx() {
      anims.place.length = 0;
      anims.clear.length = 0;
      anims.snap.length = 0;
      anims.floats.length = 0;
      anims.parts.length = 0;
      anims.rings.length = 0;
      anims.beams.length = 0;
      anims.gems.length = 0;
      overT0 = 0;
      anims.shake = null;
      anims.hint = null;
    },
    setShake(v) { shakeEnabled = !!v; },
  };
})();
