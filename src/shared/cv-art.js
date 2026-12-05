// Bespoke content-inspired minimalist Pastel Panorama SVG artwork studio
// Each card's cover art visually interprets its real CV topic while maintaining
// one cohesive serene pastel-editorial palette (porcelain peach, misty slate,
// dusty lavender, soft sage, warm terracotta, sunlit cream).
window.CVArt = (function () {
  function defs(uid, c1, c2, c3) {
    return `<defs>
      <linearGradient id="${uid}_bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}" />
        <stop offset="55%" stop-color="${c2}" />
        <stop offset="100%" stop-color="${c3 || c2}" />
      </linearGradient>
      <filter id="${uid}_grain" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer><feFuncA type="linear" slope="0.055" /></feComponentTransfer>
      </filter>
    </defs>`;
  }

  function wrap(uid, c1, c2, c3, inner) {
    return `<svg class="card-art-svg" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Custom topic illustration">
      ${defs(uid, c1, c2, c3)}
      <rect width="400" height="250" fill="url(#${uid}_bg)" />
      ${inner}
      <rect width="400" height="250" filter="url(#${uid}_grain)" style="mix-blend-mode:multiply;" />
    </svg>`;
  }

  let seq = 0;

  function render(artKey = "reflect-edtech") {
    const uid = `cva_${++seq}`;

    switch (artKey) {
      // 1. Reflect — Human-Centered EdTech (mirrored calm pool + floating reflection cards)
      case "reflect-edtech":
        return wrap(uid, "#DCE8F6", "#FCE5DA", "#ECE1F5", `
          <circle cx="200" cy="86" r="44" fill="#FFF9EE" opacity="0.92" />
          <circle cx="200" cy="86" r="64" fill="#FFF9EE" opacity="0.28" />
          <!-- Calm reflective water horizon -->
          <rect x="0" y="128" width="400" height="122" fill="#89A4C4" opacity="0.34" />
          <ellipse cx="200" cy="148" rx="92" ry="12" fill="none" stroke="#FFFDF9" stroke-width="1.6" opacity="0.72" />
          <ellipse cx="200" cy="160" rx="134" ry="18" fill="none" stroke="#FFFDF9" stroke-width="1.2" opacity="0.48" />
          <!-- Floating calm reflection stones/cards -->
          <rect x="92" y="64" width="54" height="36" rx="9" fill="#FFFFFF" opacity="0.78" />
          <line x1="104" y1="78" x2="134" y2="78" stroke="#D4837C" stroke-width="2.5" stroke-linecap="round" />
          <line x1="104" y1="88" x2="124" y2="88" stroke="#8FA3BE" stroke-width="2" stroke-linecap="round" />
          <rect x="252" y="56" width="60" height="40" rx="9" fill="#FFFFFF" opacity="0.82" />
          <line x1="264" y1="71" x2="298" y2="71" stroke="#7B6C9C" stroke-width="2.5" stroke-linecap="round" />
          <line x1="264" y1="81" x2="286" y2="81" stroke="#D4837C" stroke-width="2" stroke-linecap="round" />
          <!-- Mirrored reflection in water -->
          <rect x="96" y="142" width="46" height="24" rx="7" fill="#FFFFFF" opacity="0.3" />
          <rect x="256" y="138" width="52" height="26" rx="7" fill="#FFFFFF" opacity="0.3" />
          <path d="M0,126 C85,112 145,124 200,128 C260,132 325,110 400,124 L400,132 L0,132 Z" fill="#5E7697" opacity="0.45" />
        `);

      // 2. Robust Optimization for Cancer Radiotherapy (precision converging beams onto protected sphere)
      case "radiotherapy-beams":
        return wrap(uid, "#D8E4F2", "#E6DCEF", "#F9E2DA", `
          <!-- Concentric precision contour rings -->
          <circle cx="206" cy="116" r="88" fill="none" stroke="#6E82A4" stroke-width="1" stroke-dasharray="4 5" opacity="0.45" />
          <circle cx="206" cy="116" r="58" fill="none" stroke="#7B6C9C" stroke-width="1.2" opacity="0.48" />
          <circle cx="206" cy="116" r="32" fill="#FFF7EE" opacity="0.65" />
          <!-- Converging soft precision radiotherapy beams -->
          <polygon points="10,18 54,0 218,116 196,122" fill="#E89D93" opacity="0.34" />
          <polygon points="360,0 400,26 214,124 198,110" fill="#7D9EC2" opacity="0.36" />
          <polygon points="0,176 18,210 212,124 202,108" fill="#A592C4" opacity="0.32" />
          <polygon points="392,190 400,152 212,110 202,126" fill="#EBB48F" opacity="0.34" />
          <!-- Protected central target core -->
          <circle cx="206" cy="116" r="16" fill="#D4837C" opacity="0.88" />
          <circle cx="206" cy="116" r="7" fill="#FFFBF5" />
          <!-- Subtle crosshair -->
          <line x1="206" y1="74" x2="206" y2="158" stroke="#425470" stroke-width="1" opacity="0.28" />
          <line x1="164" y1="116" x2="248" y2="116" stroke="#425470" stroke-width="1" opacity="0.28" />
        `);

      // 3. EEG & Brain Behavior of Creativity (N400 neural waveforms + floating creative sparks)
      case "eeg-waves":
        return wrap(uid, "#DFD6EE", "#F8DDD6", "#D9E7F4", `
          <!-- Glowing neural aura -->
          <circle cx="220" cy="94" r="66" fill="#FFF8EE" opacity="0.58" />
          <!-- Multi-channel EEG ERP waveforms with dramatic N400 peak -->
          <path d="M0,104 C38,104 54,84 78,84 C102,84 114,126 142,126 C170,126 194,40 222,40 C250,40 264,132 296,120 C328,108 352,82 400,92" fill="none" stroke="#685A8B" stroke-width="2.8" stroke-linecap="round" opacity="0.82" />
          <path d="M0,126 C44,126 62,102 88,106 C114,110 132,146 164,142 C196,138 214,68 242,70 C270,72 288,144 322,134 C356,124 374,104 400,112" fill="none" stroke="#D4837C" stroke-width="2.2" stroke-linecap="round" opacity="0.8" />
          <path d="M0,148 C56,144 92,132 134,154 C176,176 212,110 256,118 C300,126 340,152 400,138" fill="none" stroke="#5E7EA1" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.65" />
          <!-- N400 peak marker & floating origami creative sparks -->
          <circle cx="222" cy="40" r="6" fill="#D4837C" />
          <circle cx="222" cy="40" r="13" fill="none" stroke="#D4837C" stroke-width="1.2" opacity="0.55" />
          <polygon points="274,56 286,42 294,60" fill="#FFFDF9" opacity="0.9" />
          <polygon points="154,66 168,54 170,72" fill="#E8A598" opacity="0.82" />
          <circle cx="318" cy="54" r="4" fill="#7B6C9C" opacity="0.6" />
          <circle cx="116" cy="54" r="3.5" fill="#5E7EA1" opacity="0.55" />
        `);

      // 4. Writing Styles & Bias (38k+ Essays NLP clusters & drifting manuscript sheets)
      case "nlp-clusters":
        return wrap(uid, "#FCE1D8", "#F2E9F7", "#DCEAF6", `
          <!-- Soft manuscript cards floating left -->
          <g transform="rotate(-8 88 92)">
            <rect x="44" y="42" width="76" height="96" rx="8" fill="#FFFFFF" opacity="0.84" />
            <line x1="56" y1="62" x2="106" y2="62" stroke="#D4837C" stroke-width="2.2" stroke-linecap="round" />
            <line x1="56" y1="74" x2="98" y2="74" stroke="#A69DB8" stroke-width="1.8" stroke-linecap="round" />
            <line x1="56" y1="86" x2="104" y2="86" stroke="#A69DB8" stroke-width="1.8" stroke-linecap="round" />
            <line x1="56" y1="98" x2="88" y2="98" stroke="#A69DB8" stroke-width="1.8" stroke-linecap="round" />
          </g>
          <!-- Three harmonious NLP essay clusters -->
          <circle cx="212" cy="76" r="38" fill="#E9A79F" opacity="0.28" />
          <circle cx="304" cy="96" r="44" fill="#89A6C8" opacity="0.28" />
          <circle cx="244" cy="148" r="36" fill="#A290C2" opacity="0.28" />
          <!-- Cluster dots & connections -->
          <line x1="202" y1="68" x2="224" y2="84" stroke="#D4837C" stroke-width="1.2" opacity="0.6" />
          <line x1="292" y1="86" x2="318" y2="102" stroke="#5C7596" stroke-width="1.2" opacity="0.6" />
          <line x1="224" y1="84" x2="292" y2="86" stroke="#7B6C9C" stroke-width="1" stroke-dasharray="3 4" opacity="0.45" />
          <circle cx="202" cy="68" r="5" fill="#D4837C" /><circle cx="224" cy="84" r="4" fill="#D4837C" /><circle cx="216" cy="58" r="3.5" fill="#E6A196" />
          <circle cx="292" cy="86" r="5.5" fill="#5C7596" /><circle cx="318" cy="102" r="4" fill="#5C7596" /><circle cx="312" cy="76" r="3.5" fill="#7D9BC0" />
          <circle cx="236" cy="146" r="5" fill="#7B6C9C" /><circle cx="256" cy="154" r="3.8" fill="#7B6C9C" /><circle cx="246" cy="134" r="3.5" fill="#A694C7" />
        `);

      // 5. Food Pantry HCD Inventory App (modular warm harvest shelves & flow)
      case "pantry-hcd":
        return wrap(uid, "#FCE4D2", "#FBEFE4", "#E2EFE8", `
          <circle cx="316" cy="62" r="38" fill="#FFF9EE" opacity="0.9" />
          <!-- Warm minimalist modular pantry shelves -->
          <rect x="64" y="48" width="184" height="128" rx="14" fill="#FFFFFF" opacity="0.72" />
          <line x1="82" y1="92" x2="230" y2="92" stroke="#D6B7A4" stroke-width="2.5" stroke-linecap="round" />
          <line x1="82" y1="136" x2="230" y2="136" stroke="#D6B7A4" stroke-width="2.5" stroke-linecap="round" />
          <!-- Organized pastel jars & crates -->
          <rect x="92" y="64" width="28" height="24" rx="6" fill="#E39B84" opacity="0.85" />
          <rect x="128" y="68" width="22" height="20" rx="5" fill="#8FB5A2" opacity="0.85" />
          <rect x="158" y="60" width="32" height="28" rx="7" fill="#EBC58E" opacity="0.9" />
          <rect x="198" y="66" width="22" height="22" rx="6" fill="#95AFC9" opacity="0.82" />
          <rect x="96" y="108" width="38" height="24" rx="6" fill="#8FB5A2" opacity="0.8" />
          <rect x="142" y="112" width="34" height="20" rx="5" fill="#E39B84" opacity="0.75" />
          <rect x="184" y="106" width="36" height="26" rx="6" fill="#B29EC9" opacity="0.78" />
          <!-- Gentle HCD flow arc -->
          <path d="M266,144 C296,136 322,116 336,86" fill="none" stroke="#C97C63" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="5 5" />
          <circle cx="336" cy="86" r="5" fill="#C97C63" />
        `);

      // 6. FAA UDL Training & Eye-Tracking (gaze fixation scanpath over serene aviation sky)
      case "eyetrack-flight":
        return wrap(uid, "#CFE2F5", "#E9EFF8", "#FCE3D9", `
          <!-- Soft sky clouds -->
          <ellipse cx="92" cy="148" rx="62" ry="18" fill="#FFFFFF" opacity="0.65" />
          <ellipse cx="326" cy="140" rx="68" ry="20" fill="#FFFFFF" opacity="0.6" />
          <!-- Minimalist glider / aircraft silhouette -->
          <path d="M168,128 L234,104 L214,132 L222,144 L204,134 Z" fill="#465E80" opacity="0.72" />
          <!-- Eye-tracking scanpath saccades & fixation circles -->
          <polyline points="84,84 164,62 246,96 314,58 278,136" fill="none" stroke="#D4837C" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.85" />
          <circle cx="84" cy="84" r="14" fill="#D4837C" opacity="0.28" /><circle cx="84" cy="84" r="5" fill="#D4837C" />
          <circle cx="164" cy="62" r="22" fill="#5C7596" opacity="0.24" /><circle cx="164" cy="62" r="6" fill="#5C7596" />
          <circle cx="246" cy="96" r="18" fill="#7B6C9C" opacity="0.26" /><circle cx="246" cy="96" r="5.5" fill="#7B6C9C" />
          <circle cx="314" cy="58" r="16" fill="#D4837C" opacity="0.3" /><circle cx="314" cy="58" r="5" fill="#D4837C" />
          <circle cx="278" cy="136" r="12" fill="#5C7596" opacity="0.26" /><circle cx="278" cy="136" r="4" fill="#5C7596" />
        `);

      // 7. Schlumberger Seal & Force Modeling (concentric O-ring geometry + stress response curves)
      case "seal-mechanics":
        return wrap(uid, "#D8E4F0", "#E4E0EE", "#F5DFD6", `
          <!-- Concentric precision O-ring rings -->
          <circle cx="136" cy="108" r="64" fill="none" stroke="#4D6687" stroke-width="14" opacity="0.34" />
          <circle cx="136" cy="108" r="64" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.8" />
          <circle cx="136" cy="108" r="42" fill="none" stroke="#C9826C" stroke-width="9" opacity="0.45" />
          <circle cx="136" cy="108" r="22" fill="#FFFDF9" opacity="0.7" />
          <!-- Force-response predictive curves -->
          <path d="M196,158 C236,154 268,94 316,66 C348,48 374,46 400,44" fill="none" stroke="#4D6687" stroke-width="2.6" stroke-linecap="round" />
          <path d="M196,170 C244,166 278,118 326,90 C354,74 378,70 400,68" fill="none" stroke="#D4837C" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="6 4" />
          <circle cx="316" cy="66" r="5" fill="#4D6687" />
          <circle cx="270" cy="104" r="4.5" fill="#D4837C" />
        `);

      // 8. Lean Six Sigma (6σ Gaussian bell curve + streamlined golden flow)
      case "six-sigma-flow":
        return wrap(uid, "#DDEEE6", "#F7F0E4", "#F8DFD6", `
          <!-- Calm Gaussian Six Sigma bell curve -->
          <path d="M26,166 C94,166 132,44 200,44 C268,44 306,166 374,166 Z" fill="#6F9A8A" opacity="0.24" />
          <path d="M26,166 C94,166 132,44 200,44 C268,44 306,166 374,166" fill="none" stroke="#4B7B6B" stroke-width="2.6" />
          <!-- Sigma markers -->
          <line x1="200" y1="44" x2="200" y2="166" stroke="#4B7B6B" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.55" />
          <line x1="152" y1="92" x2="152" y2="166" stroke="#4B7B6B" stroke-width="1" opacity="0.3" />
          <line x1="248" y1="92" x2="248" y2="166" stroke="#4B7B6B" stroke-width="1" opacity="0.3" />
          <!-- Streamlined DMAIC golden ribbon -->
          <path d="M0,148 C82,118 140,164 224,132 C292,106 346,126 400,114" fill="none" stroke="#D68C64" stroke-width="3" stroke-linecap="round" />
          <circle cx="200" cy="44" r="5.5" fill="#D68C64" />
          <text x="332" y="58" font-family="Georgia, serif" font-size="28" fill="#4B7B6B" opacity="0.48" font-style="italic">6σ</text>
        `);

      // 9. Personal Portfolio & Quiet CMS Studio (fanned pastel gallery cards)
      case "studio-draft":
        return wrap(uid, "#FDE2D8", "#EFE6F7", "#DCEAF6", `
          <g transform="rotate(-9 140 120)"><rect x="86" y="46" width="84" height="114" rx="14" fill="#FFFFFF" opacity="0.72" /><rect x="86" y="46" width="84" height="54" rx="14" fill="#E8A59E" opacity="0.55" /></g>
          <g transform="rotate(8 265 120)"><rect x="226" y="52" width="84" height="114" rx="14" fill="#FFFFFF" opacity="0.75" /><rect x="226" y="52" width="84" height="54" rx="14" fill="#92ADC9" opacity="0.55" /></g>
          <rect x="150" y="36" width="102" height="132" rx="16" fill="#FFFFFF" opacity="0.95" />
          <path d="M150,52 Q150,36 166,36 L236,36 Q252,36 252,52 L252,96 C222,114 182,84 150,104 Z" fill="#A692C4" opacity="0.65" />
          <line x1="168" y1="122" x2="232" y2="122" stroke="#463E54" stroke-width="3" stroke-linecap="round" opacity="0.6" />
          <line x1="168" y1="136" x2="212" y2="136" stroke="#9B90AD" stroke-width="2.2" stroke-linecap="round" opacity="0.6" />
        `);

      // 10. Creativity Models Atlas (overlapping translucent taxonomy rings & compass)
      case "creativity-atlas":
        return wrap(uid, "#FCE0D6", "#EAE0F4", "#D8E8F4", `
          <circle cx="158" cy="104" r="56" fill="#E69E95" opacity="0.34" />
          <circle cx="242" cy="104" r="56" fill="#82A3C7" opacity="0.34" />
          <circle cx="200" cy="144" r="52" fill="#A592C7" opacity="0.32" />
          <circle cx="200" cy="112" r="24" fill="#FFFDF9" opacity="0.78" />
          <polygon points="200,72 206,108 240,112 206,116 200,152 194,116 160,112 194,108" fill="#5D5175" opacity="0.72" />
          <circle cx="200" cy="112" r="5" fill="#D4837C" />
        `);

      // 11. Intermediate Data Science (poetic ridgeline density joyplot)
      case "data-ridges":
        return wrap(uid, "#DCE8F6", "#F7E2DC", "#EFE5F6", `
          <circle cx="322" cy="50" r="26" fill="#FFF8E8" opacity="0.9" />
          <path d="M0,96 C58,96 86,52 132,54 C178,56 204,92 252,72 C292,56 332,96 400,94 L400,130 L0,130 Z" fill="#8CA8C8" opacity="0.48" />
          <path d="M0,124 C74,122 114,68 176,72 C238,76 266,118 320,96 C356,82 378,120 400,122 L400,160 L0,160 Z" fill="#B09BC9" opacity="0.54" />
          <path d="M0,152 C64,150 96,104 150,108 C204,112 238,148 294,116 C334,94 366,144 400,148 L400,200 L0,200 Z" fill="#E49F96" opacity="0.62" />
          <path d="M0,180 C88,176 144,132 216,138 C288,144 334,176 400,172 L400,250 L0,250 Z" fill="#5C7596" opacity="0.64" />
        `);

      // 12. Intro Data Science / DataFest (luminous scatter constellation + regression ribbon)
      case "data-constellation":
        return wrap(uid, "#D8E7F5", "#ECE2F5", "#FBE4DA", `
          <path d="M24,174 C112,158 214,118 378,52" fill="none" stroke="#FFFFFF" stroke-width="24" stroke-linecap="round" opacity="0.45" />
          <path d="M24,174 C112,158 214,118 378,52" fill="none" stroke="#D4837C" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="72" cy="158" r="6" fill="#5C7596" opacity="0.82" />
          <circle cx="114" cy="138" r="4.5" fill="#7B6C9C" opacity="0.78" />
          <circle cx="146" cy="152" r="7" fill="#E39B91" opacity="0.82" />
          <circle cx="188" cy="116" r="5" fill="#5C7596" opacity="0.85" />
          <circle cx="222" cy="128" r="6" fill="#7B6C9C" opacity="0.76" />
          <circle cx="258" cy="88" r="8" fill="#D4837C" opacity="0.85" />
          <circle cx="296" cy="96" r="4.5" fill="#5C7596" opacity="0.8" />
          <circle cx="334" cy="64" r="6.5" fill="#7B6C9C" opacity="0.85" />
          <circle cx="164" cy="94" r="4" fill="#FFFFFF" opacity="0.9" />
          <circle cx="278" cy="56" r="4" fill="#FFFFFF" opacity="0.9" />
        `);

      // 13. OOP & Abstraction (floating harmonious modular geometric prisms)
      case "oop-prisms":
        return wrap(uid, "#E3E8F6", "#F9E4DC", "#ECE4F6", `
          <line x1="126" y1="88" x2="202" y2="68" stroke="#7B6C9C" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.6" />
          <line x1="202" y1="68" x2="282" y2="108" stroke="#7B6C9C" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.6" />
          <line x1="126" y1="88" x2="202" y2="144" stroke="#5C7596" stroke-width="1.5" opacity="0.45" />
          <!-- Isometric pastel cube 1 -->
          <polygon points="202,44 238,62 202,80 166,62" fill="#FFFDF9" opacity="0.92" />
          <polygon points="166,62 202,80 202,114 166,96" fill="#92ACC9" opacity="0.78" />
          <polygon points="238,62 202,80 202,114 238,96" fill="#637E9E" opacity="0.82" />
          <!-- Cube 2 -->
          <polygon points="118,86 146,100 118,114 90,100" fill="#FFF8F4" opacity="0.9" />
          <polygon points="90,100 118,114 118,142 90,128" fill="#E8A59B" opacity="0.82" />
          <polygon points="146,100 118,114 118,142 146,128" fill="#C97E75" opacity="0.82" />
          <!-- Cube 3 -->
          <polygon points="282,92 310,106 282,120 254,106" fill="#FAF6FD" opacity="0.9" />
          <polygon points="254,106 282,120 282,148 254,134" fill="#B19EC9" opacity="0.82" />
          <polygon points="310,106 282,120 282,148 310,134" fill="#8270A1" opacity="0.82" />
        `);

      // 14. Data Structures (balanced binary tree bonsai over serene hills)
      case "bonsai-tree":
        return wrap(uid, "#E3F0EA", "#FAF1E6", "#FCE3DA", `
          <circle cx="298" cy="62" r="34" fill="#FFF9EC" opacity="0.9" />
          <!-- Tree branches -->
          <line x1="200" y1="54" x2="128" y2="104" stroke="#5E736C" stroke-width="2.4" />
          <line x1="200" y1="54" x2="272" y2="104" stroke="#5E736C" stroke-width="2.4" />
          <line x1="128" y1="104" x2="88" y2="152" stroke="#5E736C" stroke-width="2" />
          <line x1="128" y1="104" x2="164" y2="152" stroke="#5E736C" stroke-width="2" />
          <line x1="272" y1="104" x2="236" y2="152" stroke="#5E736C" stroke-width="2" />
          <line x1="272" y1="104" x2="312" y2="152" stroke="#5E736C" stroke-width="2" />
          <!-- Soft foliage halos + luminous tree nodes -->
          <circle cx="200" cy="54" r="22" fill="#8BB5A2" opacity="0.34" /><circle cx="200" cy="54" r="10" fill="#4E7B6A" />
          <circle cx="128" cy="104" r="18" fill="#E8A59B" opacity="0.38" /><circle cx="128" cy="104" r="9" fill="#D4837C" />
          <circle cx="272" cy="104" r="18" fill="#92ADC9" opacity="0.38" /><circle cx="272" cy="104" r="9" fill="#5C7596" />
          <circle cx="88" cy="152" r="7" fill="#7D9E8E" /><circle cx="164" cy="152" r="7" fill="#7D9E8E" />
          <circle cx="236" cy="152" r="7" fill="#7D9E8E" /><circle cx="312" cy="152" r="7" fill="#7D9E8E" />
        `);

      // 15. Core Concepts in CS (algorithmic river & glowing stepping stones)
      case "algo-stones":
        return wrap(uid, "#FCE3D8", "#F3EBF7", "#D9E8F5", `
          <circle cx="110" cy="62" r="32" fill="#FFF9EC" opacity="0.9" />
          <path d="M0,156 C96,120 156,162 246,118 C306,88 352,114 400,98 L400,250 L0,250 Z" fill="#8FAAC8" opacity="0.36" />
          <!-- Glowing algorithmic stepping stones -->
          <rect x="64" y="130" width="44" height="24" rx="12" fill="#FFFFFF" opacity="0.9" />
          <rect x="140" y="114" width="52" height="26" rx="13" fill="#E8A298" opacity="0.88" />
          <rect x="224" y="96" width="52" height="26" rx="13" fill="#FFFFFF" opacity="0.92" />
          <rect x="304" y="76" width="48" height="24" rx="12" fill="#8A7BA8" opacity="0.82" />
          <path d="M108,142 Q124,132 140,127 M192,127 Q208,116 224,109 M276,109 Q290,96 304,88" fill="none" stroke="#4D5F7A" stroke-width="1.8" stroke-dasharray="3 3" />
        `);

      // 16. Systems Analysis Using Simulation (flowing Arena service queues & tokens)
      case "sim-queues":
        return wrap(uid, "#DCEBF2", "#F4ECE4", "#F7DDD5", `
          <!-- Queue channels -->
          <path d="M24,84 L152,84 C188,84 198,120 236,120 L376,120" fill="none" stroke="#5C7596" stroke-width="3" opacity="0.45" />
          <path d="M24,154 L152,154 C188,154 198,120 236,120" fill="none" stroke="#D4837C" stroke-width="3" opacity="0.45" />
          <!-- Process station gateway -->
          <rect x="192" y="92" width="56" height="56" rx="14" fill="#FFFFFF" opacity="0.92" stroke="#7B6C9C" stroke-width="2" />
          <circle cx="220" cy="120" r="12" fill="#E8A59B" opacity="0.85" />
          <!-- Moving entity tokens -->
          <circle cx="62" cy="84" r="7" fill="#5C7596" /><circle cx="94" cy="84" r="7" fill="#7D9CC0" /><circle cx="126" cy="84" r="7" fill="#A5BEDA" />
          <circle cx="76" cy="154" r="7" fill="#D4837C" /><circle cx="112" cy="154" r="7" fill="#E6A8A0" />
          <circle cx="294" cy="120" r="7.5" fill="#6F9A8A" /><circle cx="336" cy="120" r="7.5" fill="#6F9A8A" opacity="0.7" />
        `);

      // 17. Bioinformatics (graceful pastel double-helix ribbon)
      case "bio-helix":
        return wrap(uid, "#D8E5F4", "#E6DCF2", "#FBE2DA", `
          <path d="M28,156 C92,54 166,184 232,76 C284,-6 334,158 386,78" fill="none" stroke="#6E6091" stroke-width="3.2" stroke-linecap="round" opacity="0.8" />
          <path d="M28,84 C92,184 166,54 232,162 C284,238 334,76 386,154" fill="none" stroke="#D4837C" stroke-width="3.2" stroke-linecap="round" opacity="0.8" />
          <!-- Base-pair rungs -->
          <line x1="78" y1="100" x2="78" y2="140" stroke="#5C7596" stroke-width="2" opacity="0.55" />
          <line x1="128" y1="114" x2="128" y2="126" stroke="#5C7596" stroke-width="2" opacity="0.55" />
          <line x1="178" y1="98" x2="178" y2="144" stroke="#5C7596" stroke-width="2" opacity="0.55" />
          <line x1="232" y1="78" x2="232" y2="160" stroke="#5C7596" stroke-width="2" opacity="0.55" />
          <line x1="292" y1="94" x2="292" y2="148" stroke="#5C7596" stroke-width="2" opacity="0.55" />
          <circle cx="78" cy="100" r="4" fill="#6E6091" /><circle cx="78" cy="140" r="4" fill="#D4837C" />
          <circle cx="232" cy="78" r="4.5" fill="#6E6091" /><circle cx="232" cy="160" r="4.5" fill="#D4837C" />
        `);

      // 18. KFUPM Programming Foundations (architectural code terraces & { } motif)
      case "code-terraces":
        return wrap(uid, "#FCE1D0", "#F7E9E1", "#DCE8F3", `
          <circle cx="200" cy="96" r="48" fill="#FFF9EE" opacity="0.9" />
          <text x="86" y="132" font-family="Georgia, serif" font-size="96" fill="#5C7596" opacity="0.34">{</text>
          <text x="272" y="132" font-family="Georgia, serif" font-size="96" fill="#5C7596" opacity="0.34">}</text>
          <rect x="152" y="76" width="96" height="8" rx="4" fill="#D4837C" opacity="0.78" />
          <rect x="164" y="94" width="72" height="8" rx="4" fill="#7B6C9C" opacity="0.72" />
          <rect x="156" y="112" width="88" height="8" rx="4" fill="#5C7596" opacity="0.68" />
          <rect x="172" y="130" width="56" height="8" rx="4" fill="#6F9A8A" opacity="0.72" />
        `);

      // 19. Macalester College (collegiate spire, northern pines & golden sky)
      case "campus-macalester":
        return wrap(uid, "#DCE7F5", "#FBE2D6", "#F7D3C5", `
          <circle cx="288" cy="74" r="36" fill="#FFF8E8" opacity="0.92" />
          <!-- Collegiate spire silhouette -->
          <path d="M188,162 L188,92 L200,56 L212,92 L212,162 Z" fill="#4B5F7E" opacity="0.86" />
          <rect x="150" y="114" width="100" height="58" rx="4" fill="#5F7596" opacity="0.82" />
          <circle cx="200" cy="96" r="5" fill="#FFF8E8" />
          <!-- Northern pines -->
          <polygon points="88,164 104,108 120,164" fill="#587A6E" opacity="0.84" />
          <polygon points="114,166 128,122 142,166" fill="#6F9485" opacity="0.84" />
          <polygon points="274,164 290,114 306,164" fill="#587A6E" opacity="0.84" />
          <polygon points="302,166 318,124 334,166" fill="#6F9485" opacity="0.82" />
          <path d="M0,156 C120,140 280,144 400,158 L400,250 L0,250 Z" fill="#3B4D68" opacity="0.85" />
        `);

      // 20. Arizona State University (Sonoran desert mesa & warm peach sunset)
      case "campus-asu":
        return wrap(uid, "#FBD6C6", "#FDE9D9", "#E9DCEF", `
          <circle cx="200" cy="92" r="46" fill="#FFF7E2" opacity="0.92" />
          <!-- Desert mesas -->
          <path d="M0,152 L56,112 L138,112 L172,152 Z" fill="#D59684" opacity="0.84" />
          <path d="M236,154 L276,104 L356,104 L400,154 Z" fill="#C48375" opacity="0.82" />
          <path d="M0,154 C118,136 278,138 400,156 L400,250 L0,250 Z" fill="#7D5668" opacity="0.82" />
          <!-- Minimalist saguaro silhouette -->
          <path d="M96,154 L96,118 M96,136 L86,136 L86,126 M96,130 L106,130 L106,121" fill="none" stroke="#4D3546" stroke-width="4" stroke-linecap="round" />
        `);

      // 21. Schlumberger Industry (precision drafting compass & fluid depth strata)
      case "industry-schlumberger":
        return wrap(uid, "#D2E3F4", "#E2EBF6", "#F7E5DD", `
          <!-- Geological depth strata -->
          <path d="M0,136 C120,122 280,148 400,130 L400,250 L0,250 Z" fill="#7A9BC2" opacity="0.45" />
          <path d="M0,162 C136,148 264,174 400,156 L400,250 L0,250 Z" fill="#517199" opacity="0.6" />
          <!-- Precision compass arcs -->
          <circle cx="200" cy="100" r="54" fill="none" stroke="#3D597D" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.55" />
          <line x1="200" y1="36" x2="156" y2="152" stroke="#3D597D" stroke-width="3" stroke-linecap="round" />
          <line x1="200" y1="36" x2="244" y2="152" stroke="#3D597D" stroke-width="3" stroke-linecap="round" />
          <circle cx="200" cy="36" r="8" fill="#D4837C" />
        `);

      // 22. University of Oklahoma (prairie horizon & observatory arch)
      case "campus-ou":
        return wrap(uid, "#F7D9D2", "#ECE0F2", "#D8E6F4", `
          <circle cx="136" cy="78" r="38" fill="#FFF7E6" opacity="0.9" />
          <!-- Prairie sky & subtle Gothic arch silhouette -->
          <path d="M224,162 L224,104 C224,80 256,64 256,64 C256,64 288,80 288,104 L288,162 Z" fill="#9D6B76" opacity="0.72" />
          <path d="M242,162 L242,114 C242,100 256,92 256,92 C256,92 270,100 270,114 L270,162 Z" fill="#FCE9E2" opacity="0.82" />
          <path d="M0,148 C134,132 270,152 400,140 L400,250 L0,250 Z" fill="#7D5668" opacity="0.78" />
        `);

      // 23. UW-Madison (serene Lake Mendota sails & sunset shoreline)
      case "campus-uw":
        return wrap(uid, "#D2E5F6", "#FBE4DB", "#E8DFF4", `
          <circle cx="206" cy="78" r="36" fill="#FFF9EA" opacity="0.92" />
          <rect x="0" y="114" width="400" height="136" fill="#7898BD" opacity="0.46" />
          <line x1="158" y1="136" x2="254" y2="136" stroke="#FFFDF9" stroke-width="2" opacity="0.7" />
          <line x1="176" y1="148" x2="236" y2="148" stroke="#FFFDF9" stroke-width="1.5" opacity="0.55" />
          <!-- Minimalist sails on the lake -->
          <path d="M126,120 L144,72 L156,120 Z" fill="#FFFFFF" opacity="0.92" />
          <path d="M276,126 L290,90 L300,126 Z" fill="#FDE7DF" opacity="0.9" />
          <path d="M0,112 C94,102 186,114 282,106 C336,101 372,106 400,110 L400,118 L0,118 Z" fill="#4F6B8C" opacity="0.65" />
        `);

      // 24. Saudi Aramco (modern architectural tower & sunlit horizon arcs)
      case "industry-aramco":
        return wrap(uid, "#FCE1CE", "#F2E9F5", "#D6E8F2", `
          <circle cx="298" cy="72" r="40" fill="#FFF8E8" opacity="0.9" />
          <path d="M0,154 C112,126 264,162 400,136 L400,250 L0,250 Z" fill="#D59A7C" opacity="0.72" />
          <!-- Sculpted modern prism tower -->
          <polygon points="154,160 176,58 198,160" fill="#4D6782" opacity="0.86" />
          <polygon points="176,58 206,74 222,160 198,160" fill="#7694B2" opacity="0.82" />
          <path d="M0,174 C140,158 280,182 400,166 L400,250 L0,250 Z" fill="#685A78" opacity="0.72" />
        `);

      // 25. KFUPM (iconic campus water-tower silhouette & desert arches)
      case "campus-kfupm":
        return wrap(uid, "#FBDCC8", "#F9EBE3", "#E0DFEF", `
          <circle cx="200" cy="84" r="44" fill="#FFF8E8" opacity="0.92" />
          <!-- Iconic sculpted campus tower silhouette -->
          <rect x="193" y="76" width="14" height="84" fill="#5A6C88" opacity="0.86" />
          <path d="M168,76 C168,54 232,54 232,76 C224,90 176,90 168,76 Z" fill="#475A75" opacity="0.9" />
          <path d="M0,150 C96,130 196,158 308,136 C352,128 380,134 400,142 L400,250 L0,250 Z" fill="#C98D77" opacity="0.78" />
        `);

      // 26. Routledge Book Chapter: Automating Bias (equilibrium balance beam + soft manuscripts)
      case "manuscript-scales":
        return wrap(uid, "#ECE2F5", "#FBE4DC", "#DCEAF6", `
          <line x1="200" y1="48" x2="200" y2="162" stroke="#5B5073" stroke-width="2.6" stroke-linecap="round" />
          <line x1="108" y1="84" x2="292" y2="70" stroke="#5B5073" stroke-width="2.6" stroke-linecap="round" />
          <circle cx="200" cy="77" r="6" fill="#D4837C" />
          <!-- Left balanced page -->
          <line x1="108" y1="84" x2="108" y2="120" stroke="#7B6C9C" stroke-width="1.4" />
          <rect x="82" y="118" width="52" height="34" rx="8" fill="#FFFFFF" opacity="0.92" />
          <line x1="92" y1="131" x2="124" y2="131" stroke="#D4837C" stroke-width="2" stroke-linecap="round" />
          <line x1="92" y1="141" x2="116" y2="141" stroke="#A69CB8" stroke-width="1.8" stroke-linecap="round" />
          <!-- Right balanced page -->
          <line x1="292" y1="70" x2="292" y2="106" stroke="#7B6C9C" stroke-width="1.4" />
          <rect x="266" y="104" width="52" height="34" rx="8" fill="#FFFFFF" opacity="0.92" />
          <line x1="276" y1="117" x2="308" y2="117" stroke="#5C7596" stroke-width="2" stroke-linecap="round" />
          <line x1="276" y1="127" x2="300" y2="127" stroke="#A69CB8" stroke-width="1.8" stroke-linecap="round" />
        `);

      // 27. Weather Forecast Perceptions (sculpted pastel clouds, sunbeam & rain arcs)
      case "weather-clouds":
        return wrap(uid, "#CFE2F4", "#E6ECF7", "#FCE3D8", `
          <circle cx="294" cy="64" r="32" fill="#FFF7DF" opacity="0.94" />
          <!-- Layered cloud sculpture -->
          <circle cx="132" cy="96" r="34" fill="#FFFFFF" opacity="0.9" />
          <circle cx="176" cy="84" r="42" fill="#FFFFFF" opacity="0.92" />
          <circle cx="222" cy="98" r="32" fill="#FFFFFF" opacity="0.88" />
          <rect x="116" y="96" width="124" height="32" rx="16" fill="#FFFFFF" opacity="0.92" />
          <!-- Soft raindrop dashes -->
          <line x1="142" y1="140" x2="136" y2="156" stroke="#6E8EB5" stroke-width="2.4" stroke-linecap="round" opacity="0.7" />
          <line x1="172" y1="142" x2="166" y2="160" stroke="#6E8EB5" stroke-width="2.4" stroke-linecap="round" opacity="0.7" />
          <line x1="202" y1="140" x2="196" y2="156" stroke="#6E8EB5" stroke-width="2.4" stroke-linecap="round" opacity="0.7" />
          <!-- Gentle signal wave -->
          <path d="M274,108 Q294,126 314,108" fill="none" stroke="#D4837C" stroke-width="2" stroke-linecap="round" opacity="0.7" />
          <path d="M264,120 Q294,144 324,120" fill="none" stroke="#D4837C" stroke-width="1.6" stroke-linecap="round" opacity="0.45" />
        `);

      // 28. Printed Arabic Text Database (PATDB) (graceful calligraphic ribbon + archival grid)
      case "arabic-calligraphy":
        return wrap(uid, "#FBE3D2", "#F5ECE5", "#DFDFEE", `
          <!-- Subtle archival manuscript gridlines -->
          <line x1="48" y1="62" x2="352" y2="62" stroke="#8C7F99" stroke-width="1" opacity="0.2" />
          <line x1="48" y1="98" x2="352" y2="98" stroke="#8C7F99" stroke-width="1" opacity="0.2" />
          <line x1="48" y1="134" x2="352" y2="134" stroke="#8C7F99" stroke-width="1" opacity="0.2" />
          <!-- Crescent moon -->
          <circle cx="316" cy="54" r="18" fill="#D4837C" opacity="0.72" />
          <circle cx="323" cy="50" r="15" fill="#F6E8E4" />
          <!-- Sweeping calligraphic stroke ribbon -->
          <path d="M62,134 C118,144 134,74 186,80 C236,86 218,148 280,136 C324,128 344,96 364,86" fill="none" stroke="#4D435C" stroke-width="7.5" stroke-linecap="round" opacity="0.82" />
          <path d="M62,134 C118,144 134,74 186,80 C236,86 218,148 280,136 C324,128 344,96 364,86" fill="none" stroke="#E8A598" stroke-width="2.4" stroke-linecap="round" />
          <!-- Calligraphic diacritic diamond dots -->
          <rect x="182" y="54" width="8" height="8" transform="rotate(45 186 58)" fill="#D4837C" />
          <rect x="268" y="152" width="7" height="7" transform="rotate(45 271 155)" fill="#5C7596" />
        `);

      // 29. Invited Talk Stage (radiant spotlight cone + acoustic wave rings)
      case "talk-stage":
        return wrap(uid, "#DFD8EE", "#FBE1D8", "#DCE9F6", `
          <!-- Soft auditorium spotlight cone -->
          <polygon points="200,12 104,186 296,186" fill="#FFFDF9" opacity="0.48" />
          <!-- Acoustic ripple arcs -->
          <circle cx="200" cy="112" r="28" fill="none" stroke="#D4837C" stroke-width="2" opacity="0.78" />
          <circle cx="200" cy="112" r="52" fill="none" stroke="#7B6C9C" stroke-width="1.6" opacity="0.52" />
          <circle cx="200" cy="112" r="78" fill="none" stroke="#5C7596" stroke-width="1.2" opacity="0.34" />
          <circle cx="200" cy="112" r="10" fill="#D4837C" />
          <rect x="186" y="132" width="28" height="36" rx="6" fill="#483D59" opacity="0.76" />
        `);

      // 30. Career / Job Hunting Talk (golden compass + winding summit trail)
      case "compass-path":
        return wrap(uid, "#DCEBF4", "#FCE4D8", "#EFE4F4", `
          <circle cx="200" cy="70" r="30" fill="#FFF9EC" opacity="0.92" />
          <path d="M0,152 L112,86 L204,136 L306,74 L400,132 L400,250 L0,250 Z" fill="#8EA6C2" opacity="0.55" />
          <path d="M0,174 C124,140 248,164 400,144 L400,250 L0,250 Z" fill="#5D7491" opacity="0.75" />
          <!-- Glowing trail winding toward summit -->
          <path d="M168,210 C186,162 246,144 306,74" fill="none" stroke="#FFF9EE" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 5" />
          <circle cx="306" cy="74" r="6" fill="#D4837C" />
        `);

      // 31. Invited Panel (overlapping harmonious voice-auras)
      case "panel-voices":
        return wrap(uid, "#FBE1DA", "#EAE2F6", "#D9EAF6", `
          <circle cx="114" cy="112" r="42" fill="#E69E95" opacity="0.46" />
          <circle cx="172" cy="96" r="44" fill="#A693C4" opacity="0.46" />
          <circle cx="232" cy="96" r="44" fill="#82A2C6" opacity="0.46" />
          <circle cx="288" cy="112" r="42" fill="#89B4A2" opacity="0.46" />
          <circle cx="114" cy="112" r="8" fill="#FFFDF9" />
          <circle cx="172" cy="96" r="8" fill="#FFFDF9" />
          <circle cx="232" cy="96" r="8" fill="#FFFDF9" />
          <circle cx="288" cy="112" r="8" fill="#FFFDF9" />
        `);

      // 32. Feed My Starving Children (golden harvest wheat stalks & warm sunrise arc)
      case "vol-harvest":
        return wrap(uid, "#FCE3CE", "#FDF1E2", "#F7DDD7", `
          <circle cx="200" cy="126" r="66" fill="#FFF9EA" opacity="0.9" />
          <path d="M0,158 C126,126 274,126 400,158 L400,250 L0,250 Z" fill="#E6AD84" opacity="0.65" />
          <!-- Graceful stylized wheat stalks -->
          <path d="M148,176 Q142,118 124,74" fill="none" stroke="#B6724D" stroke-width="2.4" stroke-linecap="round" />
          <path d="M200,176 Q200,114 200,58" fill="none" stroke="#B6724D" stroke-width="2.6" stroke-linecap="round" />
          <path d="M252,176 Q258,118 276,74" fill="none" stroke="#B6724D" stroke-width="2.4" stroke-linecap="round" />
          <ellipse cx="192" cy="76" rx="8" ry="4" transform="rotate(-30 192 76)" fill="#D48C5E" />
          <ellipse cx="208" cy="76" rx="8" ry="4" transform="rotate(30 208 76)" fill="#D48C5E" />
          <ellipse cx="192" cy="94" rx="8" ry="4" transform="rotate(-30 192 94)" fill="#D48C5E" />
          <ellipse cx="208" cy="94" rx="8" ry="4" transform="rotate(30 208 94)" fill="#D48C5E" />
          <ellipse cx="132" cy="94" rx="7" ry="3.5" transform="rotate(-45 132 94)" fill="#D48C5E" />
          <ellipse cx="268" cy="94" rx="7" ry="3.5" transform="rotate(45 268 94)" fill="#D48C5E" />
        `);

      // 33. HFES Volunteers & Leadership Network (constellation of connected people/nodes)
      case "vol-network":
        return wrap(uid, "#DAE7F6", "#EBE1F5", "#FBE3DA", `
          <circle cx="200" cy="108" r="64" fill="none" stroke="#7B6C9C" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.45" />
          <line x1="200" y1="108" x2="122" y2="74" stroke="#5C7596" stroke-width="1.6" opacity="0.55" />
          <line x1="200" y1="108" x2="282" y2="70" stroke="#5C7596" stroke-width="1.6" opacity="0.55" />
          <line x1="200" y1="108" x2="112" y2="146" stroke="#D4837C" stroke-width="1.6" opacity="0.55" />
          <line x1="200" y1="108" x2="294" y2="144" stroke="#D4837C" stroke-width="1.6" opacity="0.55" />
          <circle cx="200" cy="108" r="18" fill="#D4837C" opacity="0.88" /><circle cx="200" cy="108" r="7" fill="#FFFDF9" />
          <circle cx="122" cy="74" r="11" fill="#5C7596" opacity="0.85" />
          <circle cx="282" cy="70" r="11" fill="#7B6C9C" opacity="0.85" />
          <circle cx="112" cy="146" r="10" fill="#6F9A8A" opacity="0.85" />
          <circle cx="294" cy="144" r="10" fill="#E39D7E" opacity="0.85" />
        `);

      // 34. Great River Greening (pollinator wildflowers + serene curved river bend)
      case "vol-pollinator":
        return wrap(uid, "#DFF0E8", "#F9EFE4", "#FCE2DC", `
          <path d="M0,148 C110,118 228,176 400,126 L400,250 L0,250 Z" fill="#8AB4A0" opacity="0.46" />
          <!-- Wildflower stems & pastel blooms -->
          <path d="M108,184 Q112,134 102,94" fill="none" stroke="#4D7865" stroke-width="2.2" />
          <circle cx="102" cy="90" r="12" fill="#E8A298" opacity="0.88" /><circle cx="102" cy="90" r="4.5" fill="#FFF6D8" />
          <path d="M188,188 Q194,124 202,74" fill="none" stroke="#4D7865" stroke-width="2.4" />
          <circle cx="202" cy="70" r="14" fill="#B19BC9" opacity="0.88" /><circle cx="202" cy="70" r="5" fill="#FFF6D8" />
          <path d="M294,184 Q286,136 296,98" fill="none" stroke="#4D7865" stroke-width="2.2" />
          <circle cx="296" cy="94" r="11" fill="#EBC28C" opacity="0.92" /><circle cx="296" cy="94" r="4" fill="#FFFDF9" />
          <!-- Delicate pollinator flight trail -->
          <path d="M118,76 C158,42 238,44 278,78" fill="none" stroke="#7B6C9C" stroke-width="1.4" stroke-dasharray="3 4" opacity="0.65" />
          <ellipse cx="248" cy="54" rx="6" ry="3.5" fill="#D4837C" />
        `);

      // 35. Peer Reviewer (illuminated manuscripts + subtle lens)
      case "vol-review":
        return wrap(uid, "#E3EAF6", "#F7E7E2", "#EDE5F5", `
          <rect x="88" y="42" width="136" height="122" rx="12" fill="#FFFFFF" opacity="0.88" />
          <line x1="110" y1="68" x2="196" y2="68" stroke="#5C7596" stroke-width="2.8" stroke-linecap="round" />
          <line x1="110" y1="86" x2="184" y2="86" stroke="#A69DB8" stroke-width="2" stroke-linecap="round" />
          <line x1="110" y1="102" x2="192" y2="102" stroke="#A69DB8" stroke-width="2" stroke-linecap="round" />
          <line x1="110" y1="118" x2="162" y2="118" stroke="#A69DB8" stroke-width="2" stroke-linecap="round" />
          <!-- Magnifying lens highlighting insight -->
          <circle cx="242" cy="108" r="36" fill="#FCE5DD" opacity="0.65" stroke="#5C7596" stroke-width="3" />
          <line x1="268" y1="134" x2="298" y2="162" stroke="#5C7596" stroke-width="5.5" stroke-linecap="round" />
          <polyline points="228,108 238,118 258,96" fill="none" stroke="#4D7C6B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        `);

      // 36. K-12 STEM & Coding Outreach (soaring origami paper airplane + stars)
      case "vol-k12":
        return wrap(uid, "#D6E8F8", "#FCE5DA", "#F2E6F7", `
          <path d="M24,164 C96,154 148,128 214,96" fill="none" stroke="#D4837C" stroke-width="2" stroke-dasharray="5 5" opacity="0.75" />
          <!-- Crisp pastel origami paper plane -->
          <polygon points="196,86 304,54 242,118" fill="#FFFFFF" opacity="0.96" />
          <polygon points="224,99 304,54 242,118" fill="#E8A59B" opacity="0.75" />
          <polygon points="224,99 242,118 234,132" fill="#89A4C4" opacity="0.82" />
          <!-- Playful stars & hills -->
          <circle cx="98" cy="64" r="4" fill="#7B6C9C" opacity="0.6" />
          <circle cx="338" cy="86" r="5" fill="#D4837C" opacity="0.7" />
          <circle cx="150" cy="48" r="3" fill="#5C7596" opacity="0.55" />
          <path d="M0,168 C118,136 254,174 400,148 L400,250 L0,250 Z" fill="#8BB5A2" opacity="0.52" />
        `);

      // 37. Community Care / Ronald McDonald House & Habitat (warm welcoming roofline + lantern glow)
      case "vol-hearth":
        return wrap(uid, "#FCE1D6", "#F7EBE3", "#E2E6F4", `
          <circle cx="298" cy="64" r="30" fill="#FFF7DF" opacity="0.9" />
          <path d="M0,162 C116,138 286,144 400,164 L400,250 L0,250 Z" fill="#879DB8" opacity="0.52" />
          <!-- Warm minimalist house silhouette -->
          <polygon points="122,114 200,56 278,114" fill="#C97F73" opacity="0.88" />
          <rect x="142" y="114" width="116" height="62" rx="4" fill="#FFFFFF" opacity="0.94" />
          <!-- Glowing lantern window -->
          <rect x="184" y="128" width="32" height="32" rx="6" fill="#FAD28C" opacity="0.95" />
          <line x1="200" y1="128" x2="200" y2="160" stroke="#FFFFFF" stroke-width="2" />
          <line x1="184" y1="144" x2="216" y2="144" stroke="#FFFFFF" stroke-width="2" />
        `);

      // 38. Graduate Data Science Certificate (luminous seal medallion + orbital analytics rings)
      case "cert-ds":
        return wrap(uid, "#DCE8F6", "#EDE3F6", "#FBE4DA", `
          <ellipse cx="200" cy="108" rx="92" ry="34" transform="rotate(-18 200 108)" fill="none" stroke="#5C7596" stroke-width="1.6" opacity="0.5" />
          <ellipse cx="200" cy="108" rx="92" ry="34" transform="rotate(18 200 108)" fill="none" stroke="#D4837C" stroke-width="1.6" opacity="0.5" />
          <circle cx="200" cy="108" r="44" fill="#FFFFFF" opacity="0.92" />
          <circle cx="200" cy="108" r="34" fill="#E8A59B" opacity="0.34" stroke="#D4837C" stroke-width="2" />
          <polygon points="200,86 206,102 222,102 209,112 214,128 200,118 186,128 191,112 178,102 194,102" fill="#D4837C" />
        `);

      // 39. Lean Six Sigma Fundamentals (sage celebration ribbon + balanced bars)
      case "cert-ribbon":
        return wrap(uid, "#DEF0E8", "#F4EFE6", "#E5E9F5", `
          <rect x="78" y="62" width="244" height="96" rx="16" fill="#FFFFFF" opacity="0.82" />
          <path d="M52,132 C136,84 256,136 348,74" fill="none" stroke="#5D8C7B" stroke-width="14" stroke-linecap="round" opacity="0.46" />
          <rect x="114" y="88" width="112" height="8" rx="4" fill="#5D8C7B" opacity="0.72" />
          <rect x="114" y="106" width="84" height="7" rx="3.5" fill="#9BB5AA" opacity="0.72" />
          <circle cx="274" cy="108" r="22" fill="#E6A398" opacity="0.85" />
          <polyline points="265,108 272,115 285,100" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
        `);

      // 40. Deep Learning & Neural Networks (3-layer glowing pastel neural network)
      case "cert-neural":
        return wrap(uid, "#DDD6EE", "#E3ECFA", "#FCE3DA", `
          <!-- Synaptic connections -->
          <g stroke="#7B6C9C" stroke-width="1.3" opacity="0.42">
            <line x1="104" y1="68" x2="200" y2="54" /><line x1="104" y1="68" x2="200" y2="106" /><line x1="104" y1="68" x2="200" y2="156" />
            <line x1="104" y1="138" x2="200" y2="54" /><line x1="104" y1="138" x2="200" y2="106" /><line x1="104" y1="138" x2="200" y2="156" />
            <line x1="200" y1="54" x2="296" y2="82" /><line x1="200" y1="106" x2="296" y2="82" /><line x1="200" y1="156" x2="296" y2="82" />
            <line x1="200" y1="54" x2="296" y2="132" /><line x1="200" y1="106" x2="296" y2="132" /><line x1="200" y1="156" x2="296" y2="132" />
          </g>
          <circle cx="104" cy="68" r="10" fill="#5C7596" /><circle cx="104" cy="138" r="10" fill="#5C7596" />
          <circle cx="200" cy="54" r="11" fill="#7B6C9C" /><circle cx="200" cy="106" r="12" fill="#D4837C" /><circle cx="200" cy="156" r="11" fill="#7B6C9C" />
          <circle cx="296" cy="82" r="11" fill="#6F9A8A" /><circle cx="296" cy="132" r="11" fill="#6F9A8A" />
        `);

      // 41. Effective Teaching & Inclusive Leadership (open book unfurling into soaring birds)
      case "cert-book":
      default:
        return wrap(uid, "#FCE2D6", "#F8EFEA", "#DCEAF6", `
          <circle cx="200" cy="76" r="38" fill="#FFF9EC" opacity="0.92" />
          <!-- Open book pages -->
          <path d="M98,146 C132,126 172,130 200,150 C228,130 268,126 302,146 L292,168 C260,152 226,154 200,170 C174,154 140,152 108,168 Z" fill="#FFFFFF" opacity="0.95" />
          <path d="M200,150 L200,170" stroke="#D4837C" stroke-width="2" />
          <!-- Soaring ideas lifting off the pages -->
          <path d="M168,94 Q176,86 184,94 Q192,86 200,94" fill="none" stroke="#5C7596" stroke-width="2" stroke-linecap="round" />
          <path d="M214,76 Q220,70 226,76 Q232,70 238,76" fill="none" stroke="#D4837C" stroke-width="1.8" stroke-linecap="round" />
          <path d="M138,74 Q143,69 148,74 Q153,69 158,74" fill="none" stroke="#7B6C9C" stroke-width="1.6" stroke-linecap="round" />
        `);
    }
  }

  const ART_CATALOG = [
  {
    "key": "reflect-edtech",
    "label": "Reflect — Human-Centered EdTech"
  },
  {
    "key": "radiotherapy-beams",
    "label": "Robust Optimization for Cancer Radiotherapy"
  },
  {
    "key": "eeg-waves",
    "label": "EEG & Brain Behavior of Creativity"
  },
  {
    "key": "nlp-clusters",
    "label": "Writing Styles & Bias"
  },
  {
    "key": "pantry-hcd",
    "label": "Food Pantry HCD Inventory App"
  },
  {
    "key": "eyetrack-flight",
    "label": "FAA UDL Training & Eye-Tracking"
  },
  {
    "key": "seal-mechanics",
    "label": "Schlumberger Seal & Force Modeling"
  },
  {
    "key": "six-sigma-flow",
    "label": "Lean Six Sigma"
  },
  {
    "key": "studio-draft",
    "label": "Personal Portfolio & Quiet CMS Studio"
  },
  {
    "key": "creativity-atlas",
    "label": "Creativity Models Atlas"
  },
  {
    "key": "data-ridges",
    "label": "Intermediate Data Science"
  },
  {
    "key": "data-constellation",
    "label": "Intro Data Science / DataFest"
  },
  {
    "key": "oop-prisms",
    "label": "OOP & Abstraction"
  },
  {
    "key": "bonsai-tree",
    "label": "Data Structures"
  },
  {
    "key": "algo-stones",
    "label": "Core Concepts in CS"
  },
  {
    "key": "sim-queues",
    "label": "Systems Analysis Using Simulation"
  },
  {
    "key": "bio-helix",
    "label": "Bioinformatics"
  },
  {
    "key": "code-terraces",
    "label": "KFUPM Programming Foundations"
  },
  {
    "key": "campus-macalester",
    "label": "Macalester College"
  },
  {
    "key": "campus-asu",
    "label": "Arizona State University"
  },
  {
    "key": "industry-schlumberger",
    "label": "Schlumberger Industry"
  },
  {
    "key": "campus-ou",
    "label": "University of Oklahoma"
  },
  {
    "key": "campus-uw",
    "label": "UW-Madison"
  },
  {
    "key": "industry-aramco",
    "label": "Saudi Aramco"
  },
  {
    "key": "campus-kfupm",
    "label": "KFUPM"
  },
  {
    "key": "manuscript-scales",
    "label": "Routledge Book Chapter: Automating Bias"
  },
  {
    "key": "weather-clouds",
    "label": "Weather Forecast Perceptions"
  },
  {
    "key": "arabic-calligraphy",
    "label": "Printed Arabic Text Database (PATDB)"
  },
  {
    "key": "talk-stage",
    "label": "Invited Talk Stage"
  },
  {
    "key": "compass-path",
    "label": "Career / Job Hunting Talk"
  },
  {
    "key": "panel-voices",
    "label": "Invited Panel"
  },
  {
    "key": "vol-harvest",
    "label": "Feed My Starving Children"
  },
  {
    "key": "vol-network",
    "label": "HFES Volunteers & Leadership Network"
  },
  {
    "key": "vol-pollinator",
    "label": "Great River Greening"
  },
  {
    "key": "vol-review",
    "label": "Peer Reviewer"
  },
  {
    "key": "vol-k12",
    "label": "K-12 STEM & Coding Outreach"
  },
  {
    "key": "vol-hearth",
    "label": "Community Care / Ronald McDonald House & Habitat"
  },
  {
    "key": "cert-ds",
    "label": "Graduate Data Science Certificate"
  },
  {
    "key": "cert-ribbon",
    "label": "Lean Six Sigma Fundamentals"
  },
  {
    "key": "cert-neural",
    "label": "Deep Learning & Neural Networks"
  },
  {
    "key": "cert-book",
    "label": "Effective Teaching & Inclusive Leadership"
  }
];

  return { render, ART_CATALOG };
})();
