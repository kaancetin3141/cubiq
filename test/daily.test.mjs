// Günlük Görev: tahta ne durumda olursa olsun herkes aynı parça sırasını almalı.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

function newGame() {
  const store = new Map();
  const ctx = vm.createContext({
    Math, Date, COLORS: ["a", "b", "c", "d", "e", "f"], performance,
    DB: { get: (k, d) => store.get(k) ?? d, set: (k, v) => store.set(k, v), getJSON: (k, d) => d, setJSON() {}, bumpStats() {} },
  });
  const src = ["pieces", "game"].map((n) => readFileSync(new URL(`../js/${n}.js`, import.meta.url), "utf8").replace('"use strict";', "")).join("\n");
  vm.runInContext(src + "\nglobalThis.Game = Game;", ctx);
  ctx.Game.init();
  return ctx.Game;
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
