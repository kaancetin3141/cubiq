/* Skor doğrulama: istemcinin yolladığı hamleleri oyunun kendi koduyla (js/game.js) yeniden oynar.
   shortcut: başlangıç sayısını istemci seçer, yani oyunu oynayan bir bot engellenmez;
   gerekirse sayıyı oyun başında sunucu versin. */
import { readFileSync } from "node:fs";
import vm from "node:vm";

const MAX_MOVES = 10_000;
const MIN_MOVE_MS = 300; // Zamana Karşı'da bir hamle en az bu kadar sürer
const MODES = ["classic", "time", "daily", "adventure"];

/** Oyunun tarayıcıdan bağımsız kopyası. Renk sayısı puanı etkilemez. */
export function loadGame() {
  const ctx = vm.createContext({
    COLORS: Array(6).fill(""),
    performance,
    DB: { get: (_key, fallback) => fallback, set() {} },
  });
  const source = ["pieces", "game"]
    .map((n) => readFileSync(new URL(`./js/${n}.js`, import.meta.url), "utf8").replace('"use strict";', ""))
    .join("\n");
  vm.runInContext(source + "\nglobalThis.exported = { Game, LEVELS, TIME_MODE_MS, dailySeed };", ctx);
  ctx.exported.Game.init();
  return ctx.exported;
}

const { Game, LEVELS, TIME_MODE_MS, dailySeed } = loadGame();

/** Hamleler geçerliyse { score, lines, streak }, değilse null. */
export function replay({ mode, seed, level = 0, moves }, now = Date.now()) {
  if (!MODES.includes(mode) || !Number.isInteger(seed) || !Array.isArray(moves) || moves.length > MAX_MOVES) return null;
  // Oyuncunun yerel günü UTC'den bir gün ileride ya da geride olabilir
  if (mode === "daily" && ![-1, 0, 1].some((d) => dailySeed(new Date(now + d * 864e5)) === seed)) return null;
  if (mode === "adventure" && !(Number.isInteger(level) && level >= 0 && level < LEVELS.length)) return null;

  Game.start(mode, level, seed);
  let timeMs = TIME_MODE_MS;
  for (const move of moves) {
    if (mode === "adventure" && Game.goalMet()) return null;
    if (move === "free" || move === "coin") {
      if (!Game.revive(move === "coin")) return null;
      continue;
    }
    if (!Array.isArray(move) || move.length !== 3 || !move.every(Number.isInteger)) return null;
    const res = Game.place(...move);
    if (!res) return null;
    if (res.lines >= 4 && !res.over) timeMs += 10_000;
  }
  if (mode === "time" && moves.length * MIN_MOVE_MS > timeMs) return null;
  return { score: Game.score, lines: Game.stats.lines, streak: Game.stats.bestStreak };
}
