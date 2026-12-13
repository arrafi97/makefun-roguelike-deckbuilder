// Hand-drawn SVG art, all generated in code: the pinisi schooner, the sea
// beasts of the route, and the sunset archipelago backdrop. No image files.
export function shipSvg(cls = '') {
  return `<svg class="ship ${cls}" viewBox="0 0 220 190" aria-hidden="true">
    <path d="M110 8 L110 128" stroke="#5b3a1e" stroke-width="5"/>
    <path d="M58 30 L58 118 M162 30 L162 118" stroke="#5b3a1e" stroke-width="4"/>
    <path d="M110 12 Q168 44 160 104 Q132 88 110 96 Z" fill="#f3e2b3" stroke="#c9a45c" stroke-width="2"/>
    <path d="M110 12 Q52 44 60 104 Q88 88 110 96 Z" fill="#e8cf92" stroke="#c9a45c" stroke-width="2"/>
    <path d="M58 34 Q20 58 26 102 Q44 90 58 96 Z" fill="#d96f4e" stroke="#a34a2e" stroke-width="2"/>
    <path d="M162 34 Q200 58 194 102 Q176 90 162 96 Z" fill="#d96f4e" stroke="#a34a2e" stroke-width="2"/>
    <path d="M110 8 l26 7 l-26 7 Z" fill="#b33a2b"/>
    <path d="M18 128 Q110 158 202 128 L186 162 Q110 182 34 162 Z" fill="#7a4a22" stroke="#4e2d12" stroke-width="3"/>
    <path d="M18 128 Q110 150 202 128" fill="none" stroke="#e0aa4e" stroke-width="5"/>
    <circle cx="70" cy="146" r="6" fill="#ffd97a"/><circle cx="110" cy="152" r="6" fill="#ffd97a"/>
    <circle cx="150" cy="146" r="6" fill="#ffd97a"/>
    <path d="M196 122 q18-16 8-34 q14 10 6 30 q-4 10-14 4Z" fill="#e0aa4e"/>
  </svg>`;
}

const BEASTS = {
  crab: (h) => `<ellipse cx="100" cy="118" rx="58" ry="40" fill="hsl(${h} 65% 45%)"/>
    <path d="M48 96 Q6 70 14 34 Q44 44 58 78Z" fill="hsl(${h} 70% 52%)"/>
    <path d="M152 96 Q194 70 186 34 Q156 44 142 78Z" fill="hsl(${h} 70% 52%)"/>
    <path d="M50 140 l-34 22 M64 152 l-24 26 M150 140 l34 22 M136 152 l24 26" stroke="hsl(${h} 60% 38%)" stroke-width="9" stroke-linecap="round"/>
    <circle cx="80" cy="74" r="10" fill="#fff"/><circle cx="120" cy="74" r="10" fill="#fff"/>
    <circle cx="80" cy="76" r="5" fill="#1c1410"/><circle cx="120" cy="76" r="5" fill="#1c1410"/>
    <path d="M78 128 q22 12 44 0" stroke="#5e1f12" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M66 92 l14-8 M134 92 l-14-8" stroke="#5e1f12" stroke-width="6" stroke-linecap="round"/>
    <rect x="84" y="34" width="32" height="20" rx="4" fill="#2b2b3a"/><rect x="76" y="50" width="48" height="7" rx="3" fill="#2b2b3a"/>
    <circle cx="100" cy="44" r="6" fill="#f3e2b3"/>`,
  eel: (h) => `<path d="M30 168 Q60 110 44 74 Q92 96 104 52 Q150 84 168 30" fill="none" stroke="hsl(${h} 80% 55%)" stroke-width="26" stroke-linecap="round"/>
    <path d="M30 168 Q60 110 44 74 Q92 96 104 52 Q150 84 168 30" fill="none" stroke="hsl(${h} 90% 72%)" stroke-width="9" stroke-linecap="round" stroke-dasharray="4 18"/>
    <circle cx="168" cy="30" r="17" fill="hsl(${h} 80% 60%)"/>
    <circle cx="174" cy="26" r="4" fill="#0b1020"/>
    <path d="M182 38 l14 6 l-13 5Z" fill="#fff"/>
    <path d="M120 60 l-8-26 l20 16Z M66 92 l-20-16 l26 2Z" fill="#ffe066"/>`,
  skiff: (h) => `<path d="M100 16 L100 118" stroke="#4e2d12" stroke-width="5"/>
    <path d="M100 20 Q150 52 142 104 Q120 90 100 96Z" fill="#33334a"/>
    <path d="M100 20 Q50 52 58 104 Q80 90 100 96Z" fill="#23233a"/>
    <circle cx="100" cy="58" r="13" fill="#f3e2b3"/><circle cx="95" cy="56" r="3" fill="#23233a"/><circle cx="105" cy="56" r="3" fill="#23233a"/>
    <path d="M92 68 h16 M94 64 v8 M100 64 v8 M106 64 v8" stroke="#23233a" stroke-width="2"/>
    <path d="M22 118 Q100 142 178 118 L164 152 Q100 168 36 152Z" fill="hsl(${h} 45% 32%)" stroke="#2c1a0c" stroke-width="3"/>
    <rect x="52" y="126" width="20" height="9" rx="4" fill="#1c1c26"/><rect x="128" y="126" width="20" height="9" rx="4" fill="#1c1c26"/>`,
  golem: (h) => `<path d="M52 170 L44 84 Q48 40 100 36 Q152 40 156 84 L148 170Z" fill="hsl(${h} 45% 55%)"/>
    <path d="M44 96 L8 140 M156 96 L192 140" stroke="hsl(${h} 45% 48%)" stroke-width="24" stroke-linecap="round"/>
    <circle cx="78" cy="84" r="8" fill="#2b1030"/><circle cx="122" cy="84" r="8" fill="#2b1030"/>
    <path d="M74 122 q26 14 52 0" stroke="#2b1030" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M60 44 q-8-30 14-38 M100 38 q0-32 20-40 M138 46 q12-26 30-28" stroke="hsl(${h} 80% 68%)" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="130" r="9" fill="hsl(${h} 80% 72%)"/><circle cx="132" cy="140" r="7" fill="hsl(${h} 80% 72%)"/>`,
  witch: (h) => `<path d="M100 44 Q150 70 142 172 L58 172 Q50 70 100 44Z" fill="hsl(${h} 55% 38%)"/>
    <circle cx="100" cy="72" r="27" fill="#e8c39a"/>
    <path d="M100 6 Q126 40 140 52 Q100 62 60 52 Q78 34 100 6Z" fill="hsl(${h} 60% 26%)"/>
    <circle cx="90" cy="70" r="4" fill="#241430"/><circle cx="110" cy="70" r="4" fill="#241430"/>
    <path d="M88 88 q12 8 24 0" stroke="#7a3b2e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M142 110 Q182 96 186 60" stroke="#5b3a1e" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="186" cy="54" r="11" fill="#7ee8fa"/>
    <path d="M58 118 Q26 108 22 82" stroke="#e8c39a" stroke-width="11" fill="none" stroke-linecap="round"/>`,
  serpent: (h) => `<path d="M24 172 Q70 150 62 112 Q54 74 104 70 Q156 66 150 30" fill="none" stroke="hsl(${h} 65% 42%)" stroke-width="30" stroke-linecap="round"/>
    <path d="M24 172 Q70 150 62 112 Q54 74 104 70" fill="none" stroke="hsl(${h} 70% 62%)" stroke-width="10" stroke-linecap="round" stroke-dasharray="3 16"/>
    <ellipse cx="156" cy="30" rx="24" ry="17" fill="hsl(${h} 65% 48%)"/>
    <circle cx="162" cy="24" r="4.5" fill="#0c2018"/>
    <path d="M176 36 l18 4 l-16 8Z" fill="#fff"/>
    <path d="M138 14 l-6-14 M152 10 l2-15" stroke="#ffe066" stroke-width="5" stroke-linecap="round"/>`,
  admiral: (h) => `<path d="M100 52 Q146 76 140 172 L60 172 Q54 76 100 52Z" fill="hsl(${h} 60% 30%)"/>
    <circle cx="100" cy="66" r="26" fill="#d9a06b"/>
    <path d="M58 52 Q100 22 142 52 L150 40 Q100 6 50 40Z" fill="#2b2b3a"/>
    <circle cx="100" cy="34" r="8" fill="#e0aa4e"/>
    <circle cx="90" cy="64" r="4" fill="#1c1410"/><path d="M104 58 l14 10" stroke="#1c1410" stroke-width="4"/>
    <path d="M84 86 q16 10 32 0 l-4 18 h-24Z" fill="#3a3a4a"/>
    <path d="M140 104 Q178 92 184 58" stroke="#d9a06b" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M184 58 l16-34" stroke="#cfd6e4" stroke-width="6" stroke-linecap="round"/>
    <circle cx="78" cy="120" r="6" fill="#e0aa4e"/><circle cx="78" cy="142" r="6" fill="#e0aa4e"/>`,
  kraken: (h) => `<ellipse cx="100" cy="78" rx="54" ry="58" fill="hsl(${h} 50% 48%)"/>
    <path d="M52 122 Q22 150 34 178 M78 134 Q66 162 84 180 M122 134 Q134 162 116 180 M148 122 Q178 150 166 178" stroke="hsl(${h} 50% 42%)" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="78" cy="72" r="11" fill="#fff"/><circle cx="122" cy="72" r="11" fill="#fff"/>
    <circle cx="78" cy="74" r="5.5" fill="#1c1030"/><circle cx="122" cy="74" r="5.5" fill="#1c1030"/>
    <path d="M62 52 l24 8 M138 52 l-24 8" stroke="#1c1030" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="100" cy="106" rx="14" ry="9" fill="#2b1745"/>
    <circle cx="66" cy="40" r="7" fill="hsl(${h} 70% 68%)"/><circle cx="128" cy="34" r="5" fill="hsl(${h} 70% 68%)"/>`,
  king: (h) => `<path d="M100 60 Q164 92 154 182 L46 182 Q36 92 100 60Z" fill="hsl(${h} 70% 34%)"/>
    <path d="M46 182 Q70 140 100 182 Q130 140 154 182" fill="hsl(${h} 85% 55%)"/>
    <circle cx="100" cy="76" r="30" fill="#b8d4ea"/>
    <path d="M66 58 L78 22 L94 48 L106 16 L118 48 L134 24 L136 58Z" fill="#e0aa4e" stroke="#a8781e" stroke-width="2"/>
    <circle cx="88" cy="74" r="5" fill="#0b2038"/><circle cx="112" cy="74" r="5" fill="#0b2038"/>
    <path d="M84 96 q16-10 32 0" stroke="#0b2038" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M40 110 Q6 92 14 54 M160 110 Q194 92 186 54" stroke="hsl(${h} 80% 58%)" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M14 54 q-6-18 10-26 M186 54 q6-18-10-26" stroke="#eaf6ff" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="128" r="13" fill="#7ee8fa"/><path d="M92 128 a8 8 0 1 1 8 8" fill="none" stroke="#0b4a66" stroke-width="4"/>`,
};

export function beastSvg(art, hue) {
  const draw = BEASTS[art] || BEASTS.crab;
  return `<svg class="beast" viewBox="0 0 200 190" aria-hidden="true">${draw(hue)}</svg>`;
}

export function backdropSvg() {
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1d3a5f"/><stop offset="0.45" stop-color="#7a4a6e"/>
        <stop offset="0.72" stop-color="#e07a4e"/><stop offset="1" stop-color="#f2b25c"/>
      </linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2e7d8c"/><stop offset="1" stop-color="#0d3a4a"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="470" fill="url(#sky)"/>
    <circle cx="1010" cy="392" r="74" fill="#ffd97a" opacity="0.95"/>
    <circle cx="1010" cy="392" r="110" fill="#ffd97a" opacity="0.18"/>
    <g fill="#ffffff" opacity="0.75">
      <circle cx="120" cy="70" r="2.4"/><circle cx="300" cy="44" r="1.8"/><circle cx="520" cy="86" r="2.2"/>
      <circle cx="720" cy="40" r="1.7"/><circle cx="900" cy="92" r="2"/><circle cx="1150" cy="58" r="2.3"/>
      <circle cx="430" cy="140" r="1.6"/><circle cx="160" cy="170" r="1.8"/><circle cx="1080" cy="150" r="1.6"/>
    </g>
    <path d="M0 470 L150 372 L300 442 L430 386 L560 470Z" fill="#274b5e"/>
    <path d="M760 470 L920 398 L1060 452 L1180 410 L1280 452 L1280 470Z" fill="#1d3d4e"/>
    <g stroke="#12303e" stroke-width="6" stroke-linecap="round" fill="none">
      <path d="M196 404 q4-44-14-66"/><path d="M182 338 q-30-18-52-6 M182 338 q-6-30 16-44 M182 338 q28-20 50-10"/>
      <path d="M1120 430 q4-40-12-60"/><path d="M1108 370 q-26-16-46-6 M1108 370 q-4-26 14-38 M1108 370 q24-18 44-8"/>
    </g>
    <rect y="462" width="1280" height="258" fill="url(#sea)"/>
    <g stroke="#bfeaf2" stroke-width="3" fill="none" opacity="0.35" stroke-linecap="round">
      <path d="M60 540 q40-14 80 0 t80 0"/><path d="M880 560 q40-14 80 0 t80 0"/>
      <path d="M300 640 q40-14 80 0 t80 0"/><path d="M1020 660 q40-14 80 0 t80 0"/>
      <path d="M560 520 q30-10 60 0 t60 0"/>
    </g>
    <path d="M950 470 h120 l-14 200 h-92Z" fill="#ffd97a" opacity="0.16"/>
  </svg>`;
}
