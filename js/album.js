"use strict";
/* Cubiq — yapboz albümü ve günlük takvim hesapları.
   Çizimler bu dosyada elle yazılmış SVG'dir. Her resim 10 macera bölümüne bölünür (5 sütun × 2 satır);
   ilerleme ayrıca saklanmaz, "cubiq.adv" içindeki bölüm yıldızlarından okunur. */

const ALBUM_PIECES = 10;
const ALBUM = [
  {
    name: "Deniz Feneri",
    art: `<rect width="500" height="200" fill="#ffb38a"/><rect width="500" height="70" fill="#ff8f8f"/><circle cx="350" cy="104" r="34" fill="#fff0b8"/>
      <g fill="#ffd9c2"><ellipse cx="250" cy="38" rx="52" ry="9"/><ellipse cx="292" cy="48" rx="40" ry="7"/><ellipse cx="452" cy="30" rx="38" ry="7"/></g>
      <rect y="118" width="500" height="82" fill="#2f7fa6"/><g fill="#58a8c9"><rect x="300" y="126" width="100" height="5" rx="2"/><rect x="318" y="138" width="64" height="5" rx="2"/><rect x="190" y="152" width="80" height="5" rx="2"/><rect x="404" y="160" width="76" height="5" rx="2"/><rect x="236" y="178" width="104" height="5" rx="2"/></g>
      <path d="M0 200V142Q40 118 92 126T190 200Z" fill="#4b3b57"/><path d="M80 130 88 46h30l8 84Z" fill="#fff6ec"/><path d="m86 72 34 0 2 20H84ZM82 112h42l2 18H80Z" fill="#e2504f"/>
      <rect x="84" y="38" width="38" height="8" rx="2" fill="#33294a"/><rect x="92" y="20" width="22" height="18" fill="#ffe27a"/><path d="M88 20 103 6l15 14Z" fill="#e2504f"/><path d="M114 24 260 2v52L114 34Z" fill="#fff3b0" opacity=".45"/>
      <path d="M392 150h72l-12 16h-48Z" fill="#7a3b3b"/><path d="M426 148V92l34 52ZM422 148v-44l-24 40Z" fill="#fff6ec"/>`,
  },
  {
    name: "Dağ Gölü",
    art: `<rect width="500" height="200" fill="#8fd3f0"/><circle cx="90" cy="42" r="22" fill="#fff3b0"/>
      <g fill="#fff" opacity=".9"><ellipse cx="200" cy="34" rx="36" ry="10"/><ellipse cx="222" cy="26" rx="22" ry="11"/><ellipse cx="430" cy="28" rx="34" ry="9"/></g>
      <path d="M0 130 90 62l60 52 90-94 92 92 60-50 108 70v20H0Z" fill="#5a78a8"/><path d="m240 20 38 38-18-4-14 14-16-12-18 10ZM90 62l24 21-14-2-10 9-10-8-12 6ZM392 62l24 16-16 0-8 8-10-8-10 2Z" fill="#fff"/>
      <path d="M0 122q60-18 130 0t140 0 130-2 100 4v16H0Z" fill="#3b8b5e"/><rect y="132" width="500" height="68" fill="#3fa7c4"/>
      <path d="m170 134 70 46 78-46Z" fill="#5a78a8" opacity=".45"/><g fill="#8fd9ea"><rect x="60" y="152" width="70" height="4" rx="2"/><rect x="350" y="148" width="90" height="4" rx="2"/><rect x="200" y="182" width="120" height="4" rx="2"/></g>
      <g fill="#1f5d45"><path d="m34 60 22 44H44l18 36H6l18-36H12ZM440 66l22 42h-12l18 36h-56l18-36h-12ZM478 84l18 36h-10l14 28h-44l14-28h-10Z"/></g><g fill="#6b4a35"><rect x="30" y="138" width="8" height="14"/><rect x="436" y="142" width="8" height="14"/></g>
      <path d="M228 158h64l-10 14h-44Z" fill="#c4553d"/><circle cx="256" cy="142" r="6" fill="#ffd9b8"/><path d="M248 158q8-16 16 0Z" fill="#ffd93d"/><path d="m268 146 26 22" stroke="#6b4a35" stroke-width="4"/>`,
  },
  {
    name: "Balon Şenliği",
    art: `<rect width="500" height="200" fill="#ffd9a8"/><rect width="500" height="90" fill="#ffc3a0"/><circle cx="250" cy="150" r="40" fill="#fff0b8"/>
      <path d="M0 160 30 118l22 26 26-52 30 56 34-22 40 34 60-18 58 18 46-40 30 26 28-50 26 48 26-24 44 40v40H0Z" fill="#d98f6c"/><path d="M0 176q80-22 170-4t170-2 160 0v30H0Z" fill="#b56a52"/><g fill="#8a4a40"><path d="M74 176v-14q8-12 16 0v14ZM106 180v-10q6-10 12 0v10ZM418 178v-14q8-12 16 0v14Z"/></g>
      <g><path d="M120 16c34 0 46 26 40 46-5 16-20 26-28 38h-24c-8-12-23-22-28-38-6-20 6-46 40-46Z" fill="#e2504f"/><path d="M120 16c14 0 19 26 17 46-2 16-6 26-9 38h-16c-3-12-7-22-9-38-2-20 3-46 17-46Z" fill="#ffd93d"/><rect x="110" y="108" width="20" height="13" rx="3" fill="#7a4a35"/><path d="m111 100 2 8M129 100l-2 8" stroke="#7a4a35" stroke-width="2"/></g>
      <g><path d="M372 8c40 0 54 30 47 54-6 18-23 30-33 44h-28c-10-14-27-26-33-44-7-24 7-54 47-54Z" fill="#4d8fe0"/><path d="M372 8c16 0 22 30 20 54-2 18-7 30-11 44h-18c-4-14-9-26-11-44-2-24 4-54 20-54Z" fill="#fff6ec"/><rect x="360" y="115" width="24" height="15" rx="3" fill="#7a4a35"/><path d="m361 106 2 9M383 106l-2 9" stroke="#7a4a35" stroke-width="2"/></g>
      <g><path d="M250 30c22 0 30 17 26 30-3 10-13 17-18 25h-16c-5-8-15-15-18-25-4-13 4-30 26-30Z" fill="#6bcb77"/><path d="M226 50h48l2 8h-52Z" fill="#fff6ec"/><rect x="243" y="90" width="14" height="9" rx="2" fill="#7a4a35"/></g>
      <g><path d="M464 74c14 0 19 11 17 19-2 7-8 11-11 16h-12c-3-5-9-9-11-16-2-8 3-19 17-19Z" fill="#b678f0"/><rect x="460" y="112" width="8" height="6" fill="#7a4a35"/></g><g><path d="M28 60c14 0 19 11 17 19-2 7-8 11-11 16H22c-3-5-9-9-11-16-2-8 3-19 17-19Z" fill="#38c5d6"/><rect x="24" y="98" width="8" height="6" fill="#7a4a35"/></g>`,
  },
  {
    name: "Gece Şehri",
    art: `<rect width="500" height="200" fill="#23235c"/><rect y="90" width="500" height="110" fill="#3f3787"/><circle cx="410" cy="42" r="24" fill="#fff0b8"/><circle cx="400" cy="36" r="22" fill="#23235c"/>
      <g fill="#fff"><circle cx="40" cy="26" r="2"/><circle cx="96" cy="50" r="1.6"/><circle cx="150" cy="20" r="2"/><circle cx="214" cy="44" r="1.6"/><circle cx="266" cy="18" r="2"/><circle cx="318" cy="52" r="1.6"/><circle cx="350" cy="22" r="2"/><circle cx="470" cy="30" r="2"/><circle cx="484" cy="76" r="1.6"/></g>
      <g fill="#5a4fb0"><rect x="20" y="96" width="46" height="70"/><rect x="112" y="78" width="40" height="88"/><rect x="204" y="88" width="52" height="78"/><rect x="330" y="82" width="44" height="84"/><rect x="438" y="92" width="50" height="74"/></g>
      <g fill="#17173f"><rect y="112" width="34" height="60"/><rect x="58" y="84" width="48" height="88"/><path d="M148 172V64l24-26 24 26v108Z"/><rect x="246" y="58" width="44" height="114"/><rect x="264" y="34" width="6" height="26"/><rect x="298" y="102" width="50" height="70"/><rect x="366" y="96" width="42" height="76"/><path d="M404 172V80h44v92Z"/><rect x="466" y="116" width="34" height="56"/></g>
      <g fill="#ffd93d"><path d="M66 94h8v8h-8zM90 94h8v8h-8zM66 112h8v8h-8zM78 130h8v8h-8zM90 130h8v8h-8zM158 74h8v8h-8zM178 74h8v8h-8zM158 96h8v8h-8zM178 118h8v8h-8zM254 68h8v8h-8zM274 68h8v8h-8zM254 90h8v8h-8zM274 112h8v8h-8zM254 134h8v8h-8zM306 112h8v8h-8zM330 112h8v8h-8zM318 132h8v8h-8zM374 106h8v8h-8zM392 124h8v8h-8zM412 90h8v8h-8zM432 90h8v8h-8zM412 112h8v8h-8zM432 134h8v8h-8zM8 122h8v8H8zM474 126h8v8h-8z"/></g>
      <rect y="168" width="500" height="32" fill="#1c4a7a"/><path d="M0 168h500v4H0Z" fill="#ff8f8f"/><g fill="#ffd93d" opacity=".6"><rect x="70" y="178" width="26" height="3"/><rect x="160" y="186" width="30" height="3"/><rect x="252" y="178" width="34" height="3"/><rect x="380" y="186" width="40" height="3"/></g>`,
  },
  {
    name: "Uzay Yolu",
    art: `<rect width="500" height="200" fill="#170f3a"/><ellipse cx="150" cy="60" rx="180" ry="50" fill="#3a1f6b" opacity=".7"/><ellipse cx="400" cy="150" rx="170" ry="50" fill="#1f3f7a" opacity=".7"/>
      <g fill="#fff"><circle cx="24" cy="30" r="2"/><circle cx="62" cy="150" r="2"/><circle cx="130" cy="24" r="1.6"/><circle cx="182" cy="172" r="2"/><circle cx="214" cy="40" r="2"/><circle cx="300" cy="22" r="1.6"/><circle cx="322" cy="180" r="2"/><circle cx="352" cy="70" r="1.6"/><circle cx="470" cy="24" r="2"/><circle cx="484" cy="120" r="2"/><circle cx="110" cy="110" r="1.6"/></g>
      <circle cx="420" cy="84" r="44" fill="#ffa62b"/><path d="M378 72q42 12 84 0l2 10q-44 12-88 0ZM380 100q40 12 80 0l-6 12q-34 8-68 0Z" fill="#e2703a"/><ellipse cx="420" cy="86" rx="74" ry="13" fill="none" stroke="#ffe3a8" stroke-width="7"/><path d="M377 76a44 44 0 0 1 86 0q-43 12-86 0Z" fill="#ffb84d"/>
      <circle cx="70" cy="74" r="28" fill="#4dd0e1"/><path d="M52 58q14-12 26-2 2 10-10 12t-18 6ZM76 84q14-6 18 2-6 12-16 14-6-8-2-16Z" fill="#6bcb77"/><circle cx="118" cy="158" r="14" fill="#c9c6dd"/><circle cx="113" cy="154" r="4" fill="#a3a0bd"/><circle cx="123" cy="162" r="3" fill="#a3a0bd"/>
      <g transform="rotate(38 250 104)"><path d="M250 30c22 22 26 52 22 92h-44c-4-40 0-70 22-92Z" fill="#fff6ec"/><path d="M250 30c10 10 16 21 19 34h-38c3-13 9-24 19-34Z" fill="#e2504f"/><circle cx="250" cy="84" r="11" fill="#4d8fe0" stroke="#33294a" stroke-width="4"/><path d="M228 96 210 130l20-8ZM272 96l18 34-20-8Z" fill="#e2504f"/><path d="M236 122h28l-14 46Z" fill="#ffa62b"/><path d="M242 122h16l-8 26Z" fill="#ffe27a"/></g>`,
  },
];

/* bölüm yıldızları → resim başına açılan parça sayısı */
const albumProgress = (stars) => ALBUM.map((_, a) => {
  let open = 0;
  for (let i = 1; i <= ALBUM_PIECES; i++) if (Number(stars[String(a * ALBUM_PIECES + i)]) > 0) open++;
  return open;
});

/* ---------- günlük takvim ---------- */
const dayKey = (d) =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
/* öğlen saatiyle kaydırılır; yaz saati geçişinde gün atlamaz */
const shiftDayKey = (key, n) => {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + n, 12));
};

/* günlük görev serisi: bugün henüz oynanmadıysa dünden geriye sayılır, seri bozulmuş görünmez */
function dailyStreaks(keys, today) {
  const days = new Set(keys);
  const run = (key) => {
    let n = 0;
    for (; days.has(key); key = shiftDayKey(key, -1)) n++;
    return n;
  };
  let best = 0;
  for (const k of days) if (!days.has(shiftDayKey(k, 1))) best = Math.max(best, run(k));
  return { current: run(days.has(today) ? today : shiftDayKey(today, -1)), best };
}

/* pazartesiyle başlayan ay: baştaki boşluklar null */
function monthDays(year, month) {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => dayKey(new Date(year, month, i + 1, 12)))];
}
