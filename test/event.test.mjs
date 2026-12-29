import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(new URL("../js/event.js", import.meta.url), "utf8") +
  "\nglobalThis.out = { EVENTS, EVENT_COINS, eventWeek, eventEnd, eventOf, eventColor, eventTier, eventRoll };", ctx);
const { EVENTS, EVENT_COINS, eventWeek, eventEnd, eventOf, eventColor, eventTier, eventRoll } = ctx.out;

test("hafta pazartesi değişir ve bitiş anı bir sonraki haftanın başıdır", () => {
  const sun = new Date(2026, 11, 27, 23, 59), mon = new Date(2026, 11, 28, 0, 0);
  assert.equal(eventWeek(mon), eventWeek(sun) + 1);
  assert.equal(eventWeek(new Date(2027, 0, 3, 23, 59)), eventWeek(mon));
  for (const d of [sun, mon, new Date(2027, 2, 27, 12)]) assert.equal(eventWeek(eventEnd(d)), eventWeek(d) + 1);
  assert.equal(eventEnd(sun).getTime(), mon.getTime());
});
test("her etkinliğin ödül sayısı kadar artan hedefi var", () => {
  for (const e of EVENTS) {
    assert.equal(e.goals.length, EVENT_COINS.length);
    assert.ok(e.goals.every((g, i) => i === 0 || g > e.goals[i - 1]));
  }
});
test("sayaçlar yalnız kendi hamlesini sayar", () => {
  const week = 5, hit = eventColor(week);
  const res = { lines: 2, streak: 1, cleared: [{ color: hit }, { color: hit }, { color: (hit + 1) % 7 }] };
  const n = Object.fromEntries(EVENTS.map((e) => [e.id, e.count(res, week)]));
  assert.deepEqual(n, { lines: 2, color: 2, combo: 1, streak: 0 });
  const none = { lines: 0, streak: 0, cleared: [] };
  assert.ok(EVENTS.every((e) => e.count(none, week) === 0));
});
test("yeni haftada puan sıfırlanır, alınmamış ödül kaybolmaz", () => {
  const w = 4, pts = eventOf(w).goals[2];
  assert.equal(eventTier(w, pts), 3);
  const r = eventRoll({ week: w, pts, claimed: 1 }, w + 1);
  assert.equal(r.owed, EVENT_COINS[1] + EVENT_COINS[2]);
  assert.deepEqual({ ...r.state }, { week: w + 1, pts: 0, claimed: 0 });
  assert.equal(eventRoll({ week: w, pts, claimed: 1 }, w).owed, 0);
  assert.equal(eventRoll(null, w).owed, 0);
});
