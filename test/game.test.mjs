// Günlük Görev: tahta ne durumda olursa olsun herkes aynı parça sırasını almalı.
import test from "node:test";
import assert from "node:assert/strict";
import { loadGame, replay } from "../replay.mjs";

function newGame() {
  const { Game, LEVELS } = loadGame();
  Game.levels = LEVELS;
  return Game;
}

function sequence(fillBoard) {
  const g = newGame();
  g.start("daily");
  const out = [];
  for (let i = 0; i < 12; i++) {
    if (fillBoard) g.grid.forEach((row, r) => row.fill(r <= i % 8 ? 1 : null));
    out.push(...g.tray.map((p) => JSON.stringify([p.cells, p.color])));
    g.tray = [null, null, null];
    g.refill();
  }
  return out;
}

test("günlük parça sırası tahtadan bağımsız", () => {
  assert.deepEqual(sequence(true), sequence(false));
});

test("macera bölümleri hazır karelerle oynanabilir başlar", () => {
  const g = newGame();
  assert.equal(g.levels.length, 50);
  g.levels.forEach((level, i) => {
    g.start("adventure", i);
    assert.equal(g.grid.flat().filter((v) => v !== null).length, level.fill || 0, level.name);
    assert.equal(g.fullLines().rows.length + g.fullLines().cols.length, 0);
    assert.ok(g.tray.some((p) => g.anyPlacement(p)), level.name);
  });
});

test("ilk bölümlerin yıldız sınırı değişmedi", () => {
  const g = newGame();
  g.start("adventure", 0);
  assert.deepEqual([22, 23, 34, 35].map((m) => { g.stats.moves = m; return g.levelStars(); }), [3, 2, 2, 1]);
});

/* Sığan ilk yere koyan oyuncu */
function autoplay(g, limit = 400) {
  while (!g.over && g.log.length < limit) {
    const i = g.tray.findIndex((p) => p && g.anyPlacement(p));
    const { r, c } = g.anyPlacement(g.tray[i]);
    g.place(i, r, c);
  }
}
const sent = (g) => JSON.parse(JSON.stringify({ mode: g.mode, seed: g.seed, level: g.levelIdx, moves: g.log }));

test("sunucu aynı hamlelerden aynı skoru bulur", () => {
  const g = newGame();
  for (const mode of ["classic", "time", "daily"]) {
    for (let i = 0; i < 20; i++) {
      g.start(mode);
      autoplay(g);
      if (mode === "classic") {
        assert.ok(g.revive(false));
        autoplay(g);
      }
      assert.deepEqual({ ...replay(sent(g)) }, { score: g.score, lines: g.stats.lines, streak: g.stats.bestStreak });
    }
  }
  g.start("adventure", 20);
  while (!g.over && !g.goalMet()) {
    const i = g.tray.findIndex((p) => p && g.anyPlacement(p));
    const { r, c } = g.anyPlacement(g.tray[i]);
    g.place(i, r, c);
  }
  assert.equal(replay(sent(g)).score, g.score);
});

test("uydurma kayıtlar reddedilir", () => {
  const g = newGame();
  g.start("classic");
  autoplay(g);
  const ok = sent(g);
  assert.equal(replay({ ...ok, moves: undefined, score: 999999 }), null);
  assert.equal(replay({ ...ok, moves: [...ok.moves, [0, 0, 0]] }), null); // oyun bittikten sonra hamle
  assert.equal(replay({ ...ok, moves: [ok.moves[0], ok.moves[0]] }), null); // aynı parça iki kez
  assert.equal(replay({ ...ok, moves: ["free"] }), null); // oyun bitmeden devam jetonu
  assert.equal(replay({ ...ok, mode: "daily" }), null); // bugünün dizisi değil
  assert.equal(replay({ ...ok, mode: "hile" }), null);
  assert.equal(replay({ ...ok, moves: [["0", 0, 0]] }), null);
});
