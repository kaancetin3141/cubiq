import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { loadGame } from "../replay.mjs";

const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(new URL("../js/album.js", import.meta.url), "utf8") +
  "\nglobalThis.out = { ALBUM, ALBUM_PIECES, albumProgress, dailyStreaks, monthDays, shiftDayKey };", ctx);
const { ALBUM, ALBUM_PIECES, albumProgress, dailyStreaks, monthDays, shiftDayKey } = ctx.out;

test("albüm bütün macera bölümlerini tam karşılar", () => {
  assert.equal(ALBUM.length * ALBUM_PIECES, loadGame().LEVELS.length);
});
test("parçalar bölüm yıldızlarından açılır", () => {
  assert.deepEqual([...albumProgress({})], Array(10).fill(0));
  assert.deepEqual([...albumProgress({ 1: 3, 10: 1, 11: 2, 50: 1, 12: 0, 100: 2 })], [2, 1, 0, 0, 1, 0, 0, 0, 0, 1]);
});
test("seri: bugün oynanmadıysa bozulmaz, gün atlanınca sıfırlanır", () => {
  const days = ["2026-12-25", "2026-12-26", "2026-12-27", "2026-12-20", "2026-12-19"];
  assert.deepEqual({ ...dailyStreaks(days, "2026-12-28") }, { current: 3, best: 3 });
  assert.deepEqual({ ...dailyStreaks([...days, "2026-12-28"], "2026-12-28") }, { current: 4, best: 4 });
  assert.deepEqual({ ...dailyStreaks(days, "2026-12-29") }, { current: 0, best: 3 });
  assert.deepEqual({ ...dailyStreaks([], "2026-12-29") }, { current: 0, best: 0 });
});
test("ay ve yıl sınırı", () => {
  assert.equal(shiftDayKey("2027-01-01", -1), "2026-12-31");
  const m = monthDays(2026, 11); // 1 Aralık 2026 salı
  assert.equal(m[0], null);
  assert.equal(m[1], "2026-12-01");
  assert.equal(m.at(-1), "2026-12-31");
});
