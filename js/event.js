"use strict";
/* Cubiq — haftalık etkinlik: pazartesi başlar, pazar gecesi biter (oyuncunun yerel saati).
   Etkinlik türü ve öne çıkan renk haftadan hesaplanır; sunucu gerekmez, herkes aynı haftada aynı etkinliği görür. */

const EVENT_COINS = [10, 15, 25, 40, 80];
const EVENTS = [
  { id: "lines", icon: "boom", name: "Çizgi Yağmuru", desc: "Çizgi temizle", goals: [20, 60, 120, 200, 300], count: (res) => res.lines },
  { id: "color", icon: "gem", name: "Renk Avı", desc: "Bu renkteki blokları patlat", goals: [20, 60, 120, 200, 300],
    count: (res, week) => res.cleared.filter((k) => k.color === eventColor(week)).length },
  { id: "combo", icon: "bomb", name: "Çoklu Vuruş", desc: "Tek hamlede 2 veya daha çok çizgi temizle", goals: [3, 10, 20, 35, 55], count: (res) => (res.lines >= 2 ? 1 : 0) },
  { id: "streak", icon: "flame", name: "Alev Haftası", desc: "Seri sürerken çizgi temizle", goals: [5, 15, 30, 55, 90], count: (res) => (res.lines > 0 && res.streak >= 2 ? 1 : 0) },
];

/* yerel pazartesiye göre hafta sayısı (yaz saati kaymasın diye gün sayısı UTC'de hesaplanır) */
const eventWeek = (d) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7);
const eventEnd = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 - ((d.getDay() + 6) % 7));
const eventOf = (week) => EVENTS[week % EVENTS.length];
const eventColor = (week) => (week * 3) % 7;
const eventTier = (week, pts) => eventOf(week).goals.filter((g) => pts >= g).length;

/* Kaydı bu haftaya taşır. Geçen haftadan alınmamış ödül kaybolmaz: "owed" olarak döner. */
function eventRoll(saved, week) {
  const s = saved && Number.isInteger(saved.week) ? saved : null;
  if (s && s.week === week) return { state: s, owed: 0 };
  let owed = 0;
  if (s) for (let i = s.claimed; i < eventTier(s.week, s.pts); i++) owed += EVENT_COINS[i];
  return { state: { week, pts: 0, claimed: 0 }, owed };
}

const eventLeft = (now) => {
  const h = Math.max(0, Math.floor((eventEnd(now) - now) / 36e5));
  return h >= 24 ? `${Math.floor(h / 24)} gün ${h % 24} sa` : h >= 1 ? `${h} saat` : "1 saatten az";
};
