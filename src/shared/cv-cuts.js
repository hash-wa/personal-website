// Dramatic, multi-layered sculptural bottom cuts + synchronized hero portrait masks.
// Features 12 expressive cut styles chosen randomly per visit from the CMS-active pool.
// Every cut style defines BOTH the card bottom wave/cut AND a harmonic closed SVG clip silhouette
// so the hero portrait and every portfolio card belong to one seamless visual language.
window.CVCuts = (function () {
  const STORY_PATHS = {
    wave: {
      back: "M0,30 C45,30 62,10 88,10 C114,10 124,42 154,42 C184,42 204,4 236,4 C268,4 282,36 318,34 C350,32 372,22 400,26 L400,62 L0,62 Z",
      front: "M0,38 C48,38 66,18 92,18 C118,18 128,48 158,48 C188,48 208,14 240,14 C272,14 286,44 322,42 C354,40 374,30 400,34 L400,62 L0,62 Z"
    },
    gaussian: {
      back: "M0,46 C78,46 124,8 200,6 C276,4 322,44 400,44 L400,62 L0,62 Z",
      front: "M0,52 C86,52 132,18 206,16 C280,14 326,50 400,50 L400,62 L0,62 Z"
    },
    origami: {
      back: "M0,14 L152,44 L256,8 L400,36 L400,62 L0,62 Z",
      front: "M0,26 L160,52 L264,18 L400,44 L400,62 L0,62 Z"
    },
    pages: {
      back: "M0,20 C74,6 156,14 200,36 C244,14 326,6 400,20 L400,62 L0,62 Z",
      front: "M0,30 C76,16 156,24 200,46 C244,24 324,16 400,30 L400,62 L0,62 Z"
    },
    scoop: {
      back: "M0,6 C105,54 270,48 400,14 L400,62 L0,62 Z",
      front: "M0,18 C115,60 278,54 400,24 L400,62 L0,62 Z"
    },
    terrace: {
      back: "M0,36 C68,14 134,12 198,28 C264,44 330,10 400,22 L400,62 L0,62 Z",
      front: "M0,44 C76,22 142,20 206,36 C272,52 334,20 400,32 L400,62 L0,62 Z"
    },
    petal: {
      back: "M0,26 Q66,2 134,28 T268,24 T400,30 L400,62 L0,62 Z",
      front: "M0,36 Q68,14 136,38 T270,34 T400,38 L400,62 L0,62 Z"
    },
    ribbon: {
      back: "M0,14 L126,14 C156,14 166,34 198,34 L268,34 C298,34 310,16 342,16 L400,16 L400,62 L0,62 Z",
      front: "M0,24 L132,24 C162,24 172,44 204,44 L274,44 C304,44 316,26 348,26 L400,26 L400,62 L0,62 Z"
    }
  };

  // Closed portrait clip silhouettes in a 240x240 coordinate space (safe inner face zone ~40..200)
  // paired with an expressive translucent halo echo path so every visit's portrait cut harmonizes
  // organically with the active card bottom cut.
  const PORTRAIT_SHAPES = {
    "story-matched": {
      clip: "M122,12 C182,10 226,48 228,112 C230,178 188,224 122,228 C54,232 14,186 12,122 C10,56 62,14 122,12 Z",
      echo: "M130,6 C192,12 234,56 232,120 C230,188 182,232 114,230 C48,228 8,178 14,112 C20,46 68,0 130,6 Z"
    },
    "origami-cascade": {
      clip: "M42,16 L204,10 L230,96 L196,222 L54,230 L12,134 Z",
      echo: "M54,8 L216,18 L234,114 L184,230 L42,222 L8,118 Z"
    },
    "ribbon-swell": {
      clip: "M38,34 C94,4 176,12 212,48 C236,72 228,154 202,196 C172,240 82,232 36,198 C4,174 8,70 38,34 Z",
      echo: "M46,20 C110,2 190,20 222,60 C242,88 224,174 192,208 C156,244 68,226 28,186 C2,160 12,56 46,20 Z"
    },
    "torn-atelier": {
      clip: "M24,20 L56,14 L92,22 L134,12 L176,20 L214,14 L226,56 L220,98 L228,142 L218,188 L222,218 L184,226 L142,218 L100,228 L58,218 L22,224 L14,182 L22,138 L12,96 L20,54 Z",
      echo: "M32,12 L68,20 L108,10 L150,18 L192,10 L224,20 L232,64 L224,110 L232,154 L222,198 L214,228 L174,220 L132,230 L88,220 L46,228 L16,214 L22,172 L12,128 L20,84 L16,42 Z"
    },
    "cathedral-scoop": {
      clip: "M22,118 C22,42 66,12 120,12 C174,12 218,42 218,118 L218,214 C162,236 78,236 22,214 Z",
      echo: "M16,124 C16,40 64,6 124,6 C184,6 226,42 226,124 L224,222 C164,240 76,238 16,218 Z"
    },
    "alpine-canyon": {
      clip: "M24,48 L96,12 L160,28 L220,16 L228,176 L170,228 L108,204 L42,226 L12,174 Z",
      echo: "M18,58 L104,8 L168,22 L228,26 L232,186 L164,234 L102,210 L36,232 L8,166 Z"
    },
    "stepped-gallery": {
      clip: "M44,14 L208,14 C218,14 226,22 226,32 L226,184 C226,194 218,202 208,202 L176,202 C166,202 158,210 158,220 C158,224 154,228 148,228 L32,228 C22,228 14,220 14,210 L14,62 C14,52 22,44 32,44 L36,44 C40,44 44,40 44,34 Z",
      echo: "M54,8 L218,8 C228,8 234,16 234,26 L234,192 C234,202 226,210 216,210 L184,210 C174,210 166,218 166,226 C166,230 162,234 156,234 L24,234 C14,234 8,226 8,216 L8,54 C8,44 16,36 26,36 L44,36 C50,36 54,30 54,22 Z"
    },
    "crescent-eclipse": {
      clip: "M120,14 A106,106 0 1,1 119.9,14 Z",
      echo: "M130,10 A110,110 0 1,1 129.9,10 Z"
    },
    "tidal-crest": {
      clip: "M138,14 C196,20 228,68 226,132 C224,194 180,232 114,228 C52,224 10,186 14,126 C18,68 48,46 84,32 C104,24 118,12 138,14 Z",
      echo: "M148,8 C206,18 234,72 230,138 C226,202 174,236 106,230 C44,224 6,180 12,118 C18,60 56,36 92,24 C112,18 128,4 148,8 Z"
    },
    "crystalline-shard": {
      clip: "M74,12 L188,18 L230,86 L210,198 L136,230 L34,206 L12,112 Z",
      echo: "M84,6 L198,24 L236,96 L204,208 L126,234 L26,198 L8,100 Z"
    },
    "curtain-drape": {
      clip: "M28,28 C64,8 94,24 120,12 C146,24 176,8 212,28 C230,68 228,154 210,204 C178,232 146,214 120,228 C94,214 62,232 30,204 C12,154 10,68 28,28 Z",
      echo: "M22,20 C62,4 94,20 120,8 C146,20 178,4 218,20 C236,64 234,160 216,210 C182,236 148,220 120,234 C92,220 58,236 24,210 C6,160 4,64 22,20 Z"
    },
    "terrace-horizon": {
      clip: "M34,26 C88,10 156,16 208,30 C232,76 230,164 206,208 C154,232 82,226 32,204 C10,158 10,74 34,26 Z",
      echo: "M44,16 C98,4 166,14 218,34 C238,82 232,172 200,214 C146,238 74,228 24,198 C6,150 10,66 44,16 Z"
    }
  };

  const CUT_MODES = [
    {
      id: "story-matched",
      name: "Story-Matched",
      description: "Each card wears a dramatic silhouette sculpted from its own subject",
      resolve: (storyKey) => STORY_PATHS[storyKey] || STORY_PATHS.terrace
    },
    {
      id: "origami-cascade",
      name: "Origami Cascade",
      description: "Bold layered diagonal paper folds sweeping across the horizon",
      resolve: (_s, flip) =>
        flip
          ? {
              back: "M0,40 L142,6 L272,44 L400,10 L400,62 L0,62 Z",
              front: "M0,50 L150,18 L278,52 L400,22 L400,62 L0,62 Z"
            }
          : {
              back: "M0,10 L134,44 L262,6 L400,40 L400,62 L0,62 Z",
              front: "M0,22 L142,52 L268,18 L400,48 L400,62 L0,62 Z"
            }
    },
    {
      id: "ribbon-swell",
      name: "Ribbon Swell",
      description: "Sweeping calligraphic S-wave with a tinted silk shadow echo",
      resolve: (_s, flip) =>
        flip
          ? {
              back: "M0,48 C96,2 224,56 326,14 C362,2 384,10 400,18 L400,62 L0,62 Z",
              front: "M0,54 C106,14 230,60 332,24 C368,14 386,20 400,28 L400,62 L0,62 Z"
            }
          : {
              back: "M0,14 C88,56 204,2 308,38 C352,50 380,34 400,22 L400,62 L0,62 Z",
              front: "M0,24 C96,60 212,14 314,46 C356,56 382,42 400,32 L400,62 L0,62 Z"
            }
    },
    {
      id: "torn-atelier",
      name: "Torn Atelier",
      description: "Expressive hand-torn gallery collage deckle with double paper fibers",
      resolve: (_s, flip) =>
        flip
          ? {
              back: "M0,40 L24,30 L48,38 L74,20 L102,28 L132,12 L160,24 L190,8 L218,22 L248,12 L278,30 L308,20 L336,36 L368,25 L400,34 L400,62 L0,62 Z",
              front: "M0,48 L26,38 L52,46 L78,30 L106,38 L136,24 L164,34 L194,20 L222,33 L252,22 L282,38 L312,30 L340,44 L372,34 L400,42 L400,62 L0,62 Z"
            }
          : {
              back: "M0,20 L28,32 L56,16 L86,36 L116,22 L148,40 L178,26 L210,12 L242,27 L272,8 L304,24 L334,14 L366,32 L400,18 L400,62 L0,62 Z",
              front: "M0,30 L30,42 L58,26 L88,45 L118,32 L150,48 L180,36 L212,24 L244,36 L274,20 L306,34 L336,26 L368,40 L400,28 L400,62 L0,62 Z"
            }
    },
    {
      id: "cathedral-scoop",
      name: "Cathedral Scoop",
      description: "Dramatic sweeping asymmetrical crescent cradle",
      resolve: (_s, flip) =>
        flip
          ? {
              back: "M0,48 C118,58 272,22 400,2 L400,62 L0,62 Z",
              front: "M0,54 C128,62 280,32 400,16 L400,62 L0,62 Z"
            }
          : {
              back: "M0,2 C128,22 282,58 400,48 L400,62 L0,62 Z",
              front: "M0,16 C120,32 272,62 400,54 L400,62 L0,62 Z"
            }
    },
    {
      id: "alpine-canyon",
      name: "Alpine Canyon",
      description: "Sculpted twin mountain peaks rising boldly into the cover art",
      resolve: (_s, flip) =>
        flip
          ? {
              back: "M0,44 L90,10 L182,44 L296,4 L400,38 L400,62 L0,62 Z",
              front: "M0,52 L98,22 L186,52 L302,16 L400,48 L400,62 L0,62 Z"
            }
          : {
              back: "M0,38 L104,4 L218,44 L310,10 L400,44 L400,62 L0,62 Z",
              front: "M0,48 L110,16 L222,52 L316,22 L400,52 L400,62 L0,62 Z"
            }
    },
    {
      id: "stepped-gallery",
      name: "Stepped Gallery",
      description: "Architectural terraced waterfall of curved exhibition steps",
      resolve: (_s, flip) =>
        flip
          ? {
              back: "M0,44 L104,44 C132,44 140,26 168,26 L248,26 C274,26 284,8 312,8 L400,8 L400,62 L0,62 Z",
              front: "M0,52 L112,52 C140,52 148,34 176,34 L256,34 C282,34 292,18 320,18 L400,18 L400,62 L0,62 Z"
            }
          : {
              back: "M0,8 L88,8 C116,8 126,26 152,26 L232,26 C260,26 268,44 296,44 L400,44 L400,62 L0,62 Z",
              front: "M0,18 L96,18 C124,18 134,34 160,34 L240,34 C268,34 276,52 304,52 L400,52 L400,62 L0,62 Z"
            }
    },
    {
      id: "crescent-eclipse",
      name: "Crescent Eclipse",
      description: "Bold vaulted lunar dome arch rising proudly at the center",
      resolve: (_s, flip) =>
        flip
          ? {
              back: "M0,16 Q200,64 400,16 L400,62 L0,62 Z",
              front: "M0,28 Q200,72 400,28 L400,62 L0,62 Z"
            }
          : {
              back: "M0,48 Q200,-6 400,48 L400,62 L0,62 Z",
              front: "M0,54 Q200,8 400,54 L400,62 L0,62 Z"
            }
    },
    {
      id: "tidal-crest",
      name: "Tidal Crest",
      description: "Sculptural curling ocean wave inspired by Japanese woodblock prints",
      resolve: (_s, flip) =>
        flip
          ? {
              back: "M0,44 C95,44 148,6 238,10 C292,12 318,38 358,34 C378,32 390,22 400,18 L400,62 L0,62 Z",
              front: "M0,52 C102,52 156,16 244,20 C298,22 324,46 364,42 C382,40 392,32 400,28 L400,62 L0,62 Z"
            }
          : {
              back: "M0,18 C10,22 22,32 42,34 C82,38 108,12 162,10 C252,6 305,44 400,44 L400,62 L0,62 Z",
              front: "M0,28 C12,32 24,40 44,42 C84,46 110,22 164,20 C250,16 302,52 400,52 L400,62 L0,62 Z"
            }
    },
    {
      id: "crystalline-shard",
      name: "Crystalline Shard",
      description: "Asymmetric multi-faceted prism cut slicing cleanly across the base",
      resolve: (_s, flip) =>
        flip
          ? {
              back: "M0,26 L78,44 L176,12 L248,38 L336,4 L400,32 L400,62 L0,62 Z",
              front: "M0,36 L84,52 L182,22 L254,48 L342,16 L400,42 L400,62 L0,62 Z"
            }
          : {
              back: "M0,32 L64,4 L152,38 L224,12 L322,44 L400,26 L400,62 L0,62 Z",
              front: "M0,42 L70,16 L158,48 L230,22 L328,52 L400,36 L400,62 L0,62 Z"
            }
    },
    {
      id: "curtain-drape",
      name: "Curtain Drape",
      description: "Graceful twin scalloped swags cradling a dramatic center peak",
      resolve: (_s, flip) =>
        flip
          ? {
              back: "M0,12 Q100,56 200,14 Q300,56 400,12 L400,62 L0,62 Z",
              front: "M0,24 Q100,64 200,24 Q300,64 400,24 L400,62 L0,62 Z"
            }
          : {
              back: "M0,44 Q100,2 200,42 Q300,2 400,44 L400,62 L0,62 Z",
              front: "M0,52 Q100,14 200,50 Q300,14 400,52 L400,62 L0,62 Z"
            }
    },
    {
      id: "terrace-horizon",
      name: "Terrace Horizon",
      description: "Sweeping hillside amphitheater contours drifting smoothly across cards",
      resolve: (_s, flip) =>
        flip
          ? {
              back: "M0,16 C82,16 124,42 204,36 C284,30 326,4 400,14 L400,62 L0,62 Z",
              front: "M0,28 C88,28 130,50 210,44 C290,38 332,16 400,26 L400,62 L0,62 Z"
            }
          : {
              back: "M0,14 C74,4 116,30 196,36 C276,42 318,16 400,16 L400,62 L0,62 Z",
              front: "M0,26 C80,16 122,38 202,44 C282,50 324,28 400,28 L400,62 L0,62 Z"
            }
    }
  ];

  let enabledCutIds = CUT_MODES.map((m) => m.id);
  const LAST_KEY = "amin_pastel_last_random_cut_v3";

  function getActivePool() {
    const pool = CUT_MODES.filter((m) => enabledCutIds.includes(m.id));
    return pool.length ? pool : [CUT_MODES[0]];
  }

  function pickRandom(avoidId = null) {
    const pool = getActivePool();
    const candidates = pool.length > 1 && avoidId ? pool.filter((m) => m.id !== avoidId) : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    try { localStorage.setItem(LAST_KEY, chosen.id); } catch (_) {}
    return chosen;
  }

  let currentMode = (function () {
    let lastId = null;
    try { lastId = localStorage.getItem(LAST_KEY); } catch (_) {}
    return pickRandom(lastId);
  })();

  function getCurrent() { return currentMode; }
  function getPortraitShape(modeId = currentMode.id) {
    return PORTRAIT_SHAPES[modeId] || PORTRAIT_SHAPES["story-matched"];
  }

  function randomize() {
    currentMode = pickRandom(currentMode.id);
    applyToDocument();
    return currentMode;
  }

  function setMode(id) {
    const found = CUT_MODES.find((m) => m.id === id);
    if (found) {
      currentMode = found;
      try { localStorage.setItem(LAST_KEY, found.id); } catch (_) {}
      applyToDocument();
    }
    return currentMode;
  }

  function setEnabledCuts(ids = []) {
    if (Array.isArray(ids) && ids.length) {
      enabledCutIds = ids.filter((id) => CUT_MODES.some((m) => m.id === id));
      if (!enabledCutIds.includes(currentMode.id)) {
        currentMode = pickRandom(null);
        applyToDocument();
      }
    }
    return enabledCutIds;
  }

  function renderCutPreviewSVG(modeId, storyKey = "terrace", fillVar = "#ffffff", echoColor = "rgba(255,255,255,0.5)") {
    const mode = CUT_MODES.find((m) => m.id === modeId) || CUT_MODES[0];
    const { back, front } = mode.resolve(storyKey, false);
    return `<svg class="card-cut-svg dramatic preview-cut" viewBox="0 0 400 62" preserveAspectRatio="none" aria-hidden="true">
      <path class="cut-echo" d="${back}" fill="${echoColor}" />
      <path class="cut-main" d="${front}" fill="${fillVar}" />
    </svg>`;
  }

  function renderCutSVG(cardIndex = 0, storyKey = "terrace", fillVar = "var(--card-bg)", echoColor = "rgba(255,255,255,0.48)") {
    const flip = cardIndex % 2 === 1;
    const { back, front } = currentMode.resolve(storyKey, flip);
    return `<svg class="card-cut-svg dramatic" data-card-index="${cardIndex}" data-story="${storyKey}" viewBox="0 0 400 62" preserveAspectRatio="none" aria-hidden="true">
      <path class="cut-echo" d="${back}" fill="${echoColor}" />
      <path class="cut-main" d="${front}" fill="${fillVar}" />
    </svg>`;
  }

  // Renders Amin's portrait framed inside a synchronized geometric/organic SVG mask
  // matching the active card cut, complete with a soft pastel echo layer and gallery outline.
  let portraitUid = 0;
  function renderSynchronizedPortrait(imgSrc, sizeClass = "", altText = "Amin G. Alhashim, PhD") {
    const uid = `pclip_${++portraitUid}`;
    const shape = getPortraitShape(currentMode.id);
    return `<svg class="portrait-cut-svg ${sizeClass}" data-portrait-svg viewBox="0 0 240 240" role="img" aria-label="${altText}">
      <defs>
        <clipPath id="${uid}">
          <path class="portrait-clip-path" d="${shape.clip}" />
        </clipPath>
        <linearGradient id="${uid}_echo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="var(--portrait-echo-1, #f6c9bc)" />
          <stop offset="100%" stop-color="var(--portrait-echo-2, #c9c1e3)" />
        </linearGradient>
      </defs>
      <!-- Soft layered pastel echo cut behind portrait -->
      <path class="portrait-echo-path" d="${shape.echo}" fill="url(#${uid}_echo)" opacity="0.62" />
      <!-- White gallery mat rim -->
      <path class="portrait-mat-path" d="${shape.clip}" fill="#ffffff" stroke="#ffffff" stroke-width="7" stroke-linejoin="round" />
      <!-- Synchronized clipped portrait with subtle warm gallery finish -->
      <g clip-path="url(#${uid})">
        <image href="${imgSrc}" x="4" y="4" width="232" height="232" preserveAspectRatio="xMidYMin slice" style="filter: contrast(1.03) sepia(0.08);" />
        <rect x="0" y="0" width="240" height="240" fill="url(#${uid}_echo)" opacity="0.08" style="mix-blend-mode:multiply;" />
      </g>
      <path class="portrait-rim-path" d="${shape.clip}" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="2" />
    </svg>`;
  }

  function applyToDocument() {
    // Update all dramatic card cuts
    document.querySelectorAll(".card-cut-svg.dramatic").forEach((svg) => {
      const idx = parseInt(svg.getAttribute("data-card-index") || "0", 10);
      const story = svg.getAttribute("data-story") || "terrace";
      const flip = idx % 2 === 1;
      const { back, front } = currentMode.resolve(story, flip);
      const pBack = svg.querySelector(".cut-echo");
      const pFront = svg.querySelector(".cut-main");
      if (pBack) pBack.setAttribute("d", back);
      if (pFront) pFront.setAttribute("d", front);
    });
    // Synchronize all hero portrait cuts automatically!
    const shape = getPortraitShape(currentMode.id);
    document.querySelectorAll("[data-portrait-svg]").forEach((svg) => {
      const clipP = svg.querySelector(".portrait-clip-path");
      const echoP = svg.querySelector(".portrait-echo-path");
      const matP = svg.querySelector(".portrait-mat-path");
      const rimP = svg.querySelector(".portrait-rim-path");
      if (clipP) clipP.setAttribute("d", shape.clip);
      if (echoP) echoP.setAttribute("d", shape.echo);
      if (matP) matP.setAttribute("d", shape.clip);
      if (rimP) rimP.setAttribute("d", shape.clip);
    });
    document.dispatchEvent(new CustomEvent("portfolio:cutchange", { detail: currentMode }));
  }

  return {
    CUT_MODES,
    getCurrent,
    getPortraitShape,
    cycle: randomize,
    randomize,
    setMode,
    setEnabledCuts,
    getEnabledCuts: () => [...enabledCutIds],
    renderCutSVG,
    renderCutPreviewSVG,
    renderSynchronizedPortrait,
    applyToDocument
  };
})();
