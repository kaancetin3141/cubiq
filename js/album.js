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
  {
    name: "Mercan Resifi",
    art: `<rect width="500" height="200" fill="#1c7fae"/><rect width="500" height="60" fill="#3fb0d3"/><rect y="150" width="500" height="50" fill="#155f8c"/>
      <g fill="#bff0fb" opacity=".22"><path d="M60 0h50L40 200H-30ZM190 0h36L150 200H90ZM330 0h60L300 200H210ZM460 0h40v40L420 200H350Z"/></g>
      <path d="M0 178q70-22 150-8t170-4 180 2v32H0Z" fill="#e8c98a"/><path d="M0 190q90-14 210-4t290-6v20H0Z" fill="#d1a965"/>
      <g fill="none" stroke-linecap="round"><path d="M52 182v-46M52 160l-20-24M52 150l20-22M32 142v-20M72 132v-18" stroke="#ff6f7d" stroke-width="9"/><path d="M418 180v-54M418 158l-24-22M418 146l24-26M394 140v-22M442 124v-20" stroke="#ff9d4d" stroke-width="10"/></g>
      <g fill="#b678f0"><path d="M112 184q-26-4-22-30t30-26 30 26-22 30Z"/><path d="M462 186q-20-4-16-24t24-20 24 20-18 24Z"/></g><g fill="#8a4fcf"><circle cx="104" cy="148" r="4"/><circle cx="122" cy="142" r="4"/><circle cx="136" cy="156" r="4"/><circle cx="114" cy="164" r="4"/><circle cx="130" cy="172" r="4"/><circle cx="464" cy="156" r="3"/><circle cx="478" cy="166" r="3"/></g>
      <g fill="#2fa866"><path d="M182 184q-16-26 0-48t-4-44q22 20 12 46t6 46ZM204 184q12-20 2-36t6-34q12 22 6 38t0 32ZM352 184q-14-22 0-42t-2-38q18 18 10 40t4 40Z"/></g>
      <g><path d="M226 66q34-34 78 0-44 34-78 0Z" fill="#ffa62b"/><path d="m298 66 30-22v44Z" fill="#ffa62b"/><path d="M250 49q10 17 0 34l14 4q8-20 0-42ZM280 47q8 19 0 38l10-6q4-13 0-26Z" fill="#fff6ec"/><circle cx="241" cy="62" r="5" fill="#fff"/><circle cx="240" cy="62" r="2.6" fill="#1b1b3a"/></g>
      <g><path d="M90 60q20-20 46 0-26 20-46 0Z" fill="#ffe27a"/><path d="m132 60 18-13v26Z" fill="#ffc22e"/><circle cx="99" cy="57" r="3" fill="#1b1b3a"/><path d="M366 98q20-18 44 0-24 18-44 0Z" fill="#ff8ac0"/><path d="m406 98 17-12v24Z" fill="#e2609e"/><circle cx="375" cy="95" r="3" fill="#1b1b3a"/></g>
      <g><path d="M432 50q0-24 26-24t26 24Z" fill="#e7b7ff"/><path d="M438 50q4 14-2 26M450 50q6 16 0 34M464 50q6 16 0 34M477 50q4 14-2 26" fill="none" stroke="#e7b7ff" stroke-width="4" stroke-linecap="round"/></g>
      <g><path d="M250 178q-12-20 14-22t42 12-6 16Z" fill="#c65a4a"/><path d="m268 168 6-12 6 12 13 1-10 9 3 12-12-7-12 7 3-12-10-9Z" fill="#ffd93d"/></g>
      <g fill="none" stroke="#d6f6ff" stroke-width="2"><circle cx="216" cy="50" r="5"/><circle cx="208" cy="34" r="3.5"/><circle cx="218" cy="20" r="6"/><circle cx="80" cy="48" r="4"/><circle cx="356" cy="86" r="4"/><circle cx="350" cy="70" r="3"/></g>`,
  },
  {
    name: "Kış Köyü",
    art: `<rect width="500" height="200" fill="#2f4a8a"/><rect y="70" width="500" height="80" fill="#5a78b8"/><circle cx="72" cy="38" r="20" fill="#fff6d0"/>
      <path d="M0 130 70 72l52 44 74-78 78 74 60-52 74 62 92-70v80H0Z" fill="#8aa6d6"/><path d="m196 38 32 30-14-4-14 12-12-10-20 6ZM334 60l22 19-14-3-9 8-9-8-12 2ZM70 72l20 17-12-2-9 7-9-7-10 3Z" fill="#fff"/>
      <path d="M0 146q120-34 250-10t250-8v72H0Z" fill="#eaf3ff"/><path d="M0 172q130-22 270-4t230-8v40H0Z" fill="#d3e3f8"/>
      <g fill="#1f5d56"><path d="m30 74 20 34H40l16 28H4l16-28H10ZM470 70l20 34h-10l16 30h-52l16-30h-10ZM204 100l14 24h-7l11 20h-36l11-20h-7Z"/></g><g fill="#fff"><path d="m30 74 9 16q-9 6-18 0ZM470 70l9 16q-9 6-18 0ZM204 100l6 11q-6 4-12 0Z"/></g>
      <g><rect x="84" y="112" width="74" height="50" fill="#b5563f"/><path d="m74 116 47-40 47 40Z" fill="#7a3030"/><path d="M70 118 121 74l51 44-10 4-41-34-41 34Z" fill="#fff"/><rect x="140" y="76" width="12" height="24" fill="#7a3030"/><rect x="138" y="72" width="16" height="6" fill="#fff"/><rect x="112" y="132" width="18" height="30" fill="#5a2a25"/><path d="M92 124h14v14H92zM136 124h14v14h-14z" fill="#ffe27a"/></g>
      <g><rect x="246" y="104" width="86" height="56" fill="#4d7fb0"/><path d="m236 108 53-44 53 44Z" fill="#2c4f80"/><path d="m232 110 57-48 57 48-11 4-46-38-46 38Z" fill="#fff"/><rect x="280" y="128" width="20" height="32" fill="#2a3a60"/><path d="M256 118h16v14h-16zM308 118h16v14h-16z" fill="#ffe27a"/><circle cx="289" cy="98" r="7" fill="#ffe27a"/></g>
      <g><rect x="380" y="110" width="58" height="48" fill="#d99a4a"/><path d="m372 114 37-60 37 60Z" fill="#8a4a35"/><path d="m368 116 41-66 41 66-10 3-31-50-31 50Z" fill="#fff"/><rect x="401" y="130" width="16" height="28" fill="#5a3020"/><path d="M386 122h10v12h-10zM422 122h10v12h-10z" fill="#ffe27a"/></g>
      <g><circle cx="196" cy="176" r="15" fill="#fff"/><circle cx="196" cy="154" r="11" fill="#fff"/><circle cx="192" cy="152" r="1.6" fill="#1b1b3a"/><circle cx="200" cy="152" r="1.6" fill="#1b1b3a"/><path d="m196 155 11 2-11 2Z" fill="#ff8a3c"/><path d="M185 162q11 7 22 0v5q-11 6-22 0Z" fill="#e2504f"/><path d="M187 146h18v-4h-3v-10h-12v10h-3Z" fill="#33294a"/></g>
      <g fill="#fff"><circle cx="150" cy="26" r="2.4"/><circle cx="230" cy="30" r="2"/><circle cx="280" cy="22" r="2.6"/><circle cx="318" cy="44" r="2"/><circle cx="366" cy="26" r="2.4"/><circle cx="410" cy="36" r="2"/><circle cx="452" cy="20" r="2.6"/><circle cx="26" cy="60" r="2"/><circle cx="120" cy="58" r="2"/><circle cx="486" cy="52" r="2"/><circle cx="352" cy="92" r="2"/><circle cx="222" cy="86" r="2"/></g><path d="M340 184h64q10 0 12-8M350 184v-10h44v10" fill="none" stroke="#a8482f" stroke-width="5" stroke-linecap="round"/>`,
  },
  {
    name: "Lavanta Vadisi",
    art: `<rect width="500" height="200" fill="#ffd0b8"/><rect width="500" height="56" fill="#f7b3c2"/><circle cx="132" cy="70" r="26" fill="#fff0b8"/><g fill="#ffe6dc"><ellipse cx="240" cy="28" rx="44" ry="8"/><ellipse cx="274" cy="36" rx="34" ry="6"/><ellipse cx="60" cy="36" rx="36" ry="7"/></g>
      <path d="M0 98q70-34 150-8t150-10 200 12v30H0Z" fill="#a58ac8"/><path d="M0 112q110-24 230-4t270-6v30H0Z" fill="#7f9a6a"/>
      <path d="M0 124h500v76H0Z" fill="#8f6bd0"/><g fill="#6a47ad"><path d="M236 122h8L150 200h-34ZM262 122h6l-24 78h-40ZM284 122h8l68 78h-42ZM212 122h8L60 200H18ZM308 122h8l150 78h-44ZM190 122h8L0 178v-18ZM332 122h8l160 50v20Z"/></g>
      <g fill="#c4a5f5"><circle cx="90" cy="172" r="5"/><circle cx="112" cy="160" r="4"/><circle cx="132" cy="148" r="3.4"/><circle cx="180" cy="180" r="5"/><circle cx="196" cy="162" r="4"/><circle cx="210" cy="144" r="3.4"/><circle cx="276" cy="176" r="5"/><circle cx="272" cy="154" r="4"/><circle cx="352" cy="164" r="5"/><circle cx="330" cy="146" r="4"/><circle cx="420" cy="170" r="5"/><circle cx="392" cy="154" r="4"/><circle cx="46" cy="190" r="5"/><circle cx="470" cy="190" r="5"/><circle cx="30" cy="152" r="4"/><circle cx="452" cy="148" r="4"/></g>
      <g><path d="M366 126 374 58h34l8 68Z" fill="#fff6ec"/><path d="M368 60q23-30 46 0Z" fill="#c4553d"/><rect x="383" y="102" width="16" height="24" rx="8" fill="#7a4a35"/><rect x="386" y="76" width="10" height="12" rx="5" fill="#5a78a8"/><g fill="#fffaf0" stroke="#7a4a35" stroke-width="2"><path d="m393 58 6-50 13 3-13 47ZM389 62l-50 6-3-13 50 3ZM393 66l-6 50-13-3 13-47ZM397 62l50-6 3 13-50-3Z"/></g><circle cx="393" cy="62" r="6" fill="#7a4a35"/></g>
      <g><rect x="60" y="98" width="52" height="28" fill="#f2dcb8"/><path d="m52 100 34-22 34 22Z" fill="#d1694a"/><rect x="80" y="108" width="12" height="18" fill="#7a4a35"/><rect x="66" y="106" width="8" height="8" fill="#5a78a8"/><rect x="98" y="106" width="8" height="8" fill="#5a78a8"/></g>
      <g fill="#4f7a4a"><path d="M36 126q-10-34 4-56 14 22 4 56ZM134 126q-8-26 3-44 11 18 3 44Z"/></g>
      <g><path d="M232 82q-14-14-20 0 4 12 20 4 16 8 20-4-6-14-20 0Z" fill="#ffa62b"/><path d="M232 76v14" stroke="#33294a" stroke-width="3" stroke-linecap="round"/><path d="M300 56q-10-10-15 0 3 9 15 3 12 6 15-3-5-10-15 0Z" fill="#fff"/><path d="M300 52v10" stroke="#33294a" stroke-width="2.4" stroke-linecap="round"/></g>`,
  },
  {
    name: "Çöl Kervanı",
    art: `<rect width="500" height="200" fill="#ffb066"/><rect width="500" height="60" fill="#ff8a6b"/><circle cx="380" cy="64" r="34" fill="#fff0b8"/><g fill="#ffcaa0"><ellipse cx="150" cy="34" rx="50" ry="7"/><ellipse cx="196" cy="42" rx="34" ry="5"/><ellipse cx="462" cy="30" rx="30" ry="6"/></g>
      <g fill="#c98352"><path d="m96 120 60-74 62 74Z"/><path d="m196 122 42-50 44 50Z"/></g><g fill="#a8643f"><path d="m156 46 62 74h-46ZM238 72l44 50h-32Z"/></g>
      <path d="M0 128q90-34 190-8t170-12 140 6v86H0Z" fill="#e8a552"/><path d="M0 128q90-34 190-8-60 16-190 34ZM360 108q80-14 140 6v14q-70-16-140-20Z" fill="#f5c07a"/><path d="M0 164q120-30 250-6t250-14v56H0Z" fill="#d18a3c"/><path d="M0 164q120-30 250-6-90 6-250 28Z" fill="#e8a552"/>
      <g><path d="M96 150q2-26 18-26 8-20 20 0 6-22 20-2 12 2 12 22l-4 10H100Z" fill="#7f4526"/><path d="M164 142q16 2 16-22l-2-12h16l8 6-2 6h-12q0 34-22 36Z" fill="#7f4526"/><path d="M104 150v32M114 152v30M150 152v30M160 150v32" stroke="#7f4526" stroke-width="6" stroke-linecap="round"/><path d="M116 124h34l6 22h-44Z" fill="#c23b5a"/><path d="M112 140h44v6h-44Z" fill="#ffd93d"/><circle cx="133" cy="104" r="7" fill="#7a4a35"/><path d="M122 124q0-18 11-18t11 18Z" fill="#fff6ec"/><path d="M124 104q9-14 18 0Z" fill="#fff6ec"/></g>
      <g><path d="M246 156q2-22 15-22 7-17 17 0 5-19 17-2 10 2 10 19l-3 8h-52Z" fill="#8f5232"/><path d="M303 149q14 2 14-19l-2-10h14l7 5-2 5h-10q0 29-19 31Z" fill="#8f5232"/><path d="M253 156v27M261 158v25M292 158v25M300 156v27" stroke="#8f5232" stroke-width="5" stroke-linecap="round"/><path d="M262 134h30l5 19h-38Z" fill="#2f7fa6"/><path d="M259 147h38v6h-38Z" fill="#ffe27a"/><path d="M264 134v-12h26v12Z" fill="#d99a4a"/></g><path d="M202 118q24 22 44 26" fill="none" stroke="#7a4a35" stroke-width="2"/>
      <g><path d="M424 176q-4-46 6-76l7 2q-8 32-4 74Z" fill="#7a4a35"/><g fill="#3f8a4a"><path d="M432 100q-34-16-46 12 24-14 46-8ZM432 100q-24-32-50-12 30 0 48 16ZM432 100q34-18 48 8-26-12-48-4ZM432 100q20-34 48-18-30 4-46 22ZM432 100q-8 22-26 26 8-20 24-28ZM434 100q14 16 34 18-14-18-32-22Z"/></g><g fill="#c4553d"><circle cx="427" cy="106" r="4"/><circle cx="438" cy="107" r="4"/></g></g>
      <g fill="#3f8a4a"><path d="M36 184v-44q0-8 7-8t7 8v44Z"/><path d="M36 166H26q-6 0-6-6v-12h8v10h8ZM50 160h10q6 0 6-6v-12h-8v10h-8Z"/></g>`,
  },
  {
    name: "Kuzey Işıkları",
    art: `<rect width="500" height="200" fill="#0f1c45"/><rect y="110" width="500" height="50" fill="#1b2f63"/>
      <g fill="#fff"><circle cx="30" cy="22" r="2"/><circle cx="84" cy="60" r="1.6"/><circle cx="142" cy="14" r="2"/><circle cx="212" cy="26" r="1.6"/><circle cx="268" cy="70" r="1.6"/><circle cx="312" cy="16" r="2"/><circle cx="364" cy="34" r="1.6"/><circle cx="428" cy="14" r="2"/><circle cx="478" cy="46" r="2"/><circle cx="452" cy="84" r="1.6"/><circle cx="20" cy="92" r="1.6"/></g>
      <g opacity=".75"><path d="M0 74q80-60 170-22t170-18 160 10v34q-80-40-160-8T170 92 0 112Z" fill="#35d6a0"/><path d="M40 40q90-34 180 4t280-26v24q-120 50-250 26T40 66Z" fill="#7be8b8"/><path d="M0 104q90-40 190-10t310-32v18q-130 50-290 30T0 122Z" fill="#8b6cf0"/></g>
      <g fill="#b8fbe0" opacity=".35"><path d="M60 46h10v62H60zM108 34h8v64h-8zM168 44h12v56h-12zM232 52h8v50h-8zM290 46h12v54h-12zM352 28h8v58h-8zM412 26h12v54h-12zM466 22h8v56h-8z"/></g>
      <path d="M0 146 60 104l44 32 66-58 70 60 54-38 62 44 66-54 78 58v20H0Z" fill="#2a4a85"/><path d="m170 78 26 22-14-2-10 8-10-8-14 4ZM422 90l22 16-13-1-8 7-9-7-11 3ZM60 104l16 12-10-1-6 5-7-5-8 1Z" fill="#eaf3ff"/>
      <rect y="150" width="500" height="50" fill="#16305f"/><g fill="#35d6a0" opacity=".35"><rect x="40" y="158" width="120" height="4" rx="2"/><rect x="200" y="164" width="150" height="4" rx="2"/><rect x="90" y="172" width="90" height="4" rx="2"/><rect x="380" y="160" width="90" height="4" rx="2"/></g>
      <path d="M0 176q70-14 150 0t120 0v24H0Z" fill="#eaf3ff"/><path d="M330 188q60-18 170-10v22H330Z" fill="#d3e3f8"/>
      <g><path d="M60 182q0-40 44-40t44 40Z" fill="#fff"/><path d="M60 182q0-40 44-40-8 0-8 40ZM74 160h60M66 172h76M104 142v18M88 160v12M120 160v12" fill="none" stroke="#a9c4ea" stroke-width="2.4"/><path d="M92 184v-12q0-12 12-12t12 12v12Z" fill="#ffb84d"/><path d="M97 184v-11q0-8 7-8t7 8v11Z" fill="#fff0b8"/></g>
      <g><ellipse cx="212" cy="168" rx="24" ry="14" fill="#fff6ec"/><circle cx="236" cy="156" r="11" fill="#fff6ec"/><circle cx="229" cy="147" r="4" fill="#fff6ec"/><circle cx="242" cy="147" r="4" fill="#fff6ec"/><circle cx="241" cy="154" r="1.8" fill="#1b1b3a"/><circle cx="247" cy="158" r="2.4" fill="#1b1b3a"/><path d="M196 174v14M208 178v10M222 178v10M230 172v16" stroke="#fff6ec" stroke-width="8" stroke-linecap="round"/></g>
      <g><path d="m376 170 26-46 20 18 16-14 26 42Z" fill="#9fd4f5"/><path d="m402 124 20 18-10 28h-36ZM438 128l26 42h-22Z" fill="#c9ecff"/><path d="M368 170h104l-10 8h-84Z" fill="#6fb4e0"/></g>
      <g fill="#123a3a"><path d="m24 122 16 28h-8l13 24H3l13-24H8ZM484 116l16 28v40h-37l13-24h-8Z"/></g>`,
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
