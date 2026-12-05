// Pastel Studio — Collapsible Warm Pastel Panorama Private Admin CMS
(function () {
  const I = window.PortfolioIcons;
  const H = window.PortfolioHelpers;
  const C = window.CVCuts;
  const ART = window.CVArt;
  const MD = window.MDCodec;
  const SYNC = window.StudioSync;

  const DRAFT_KEY = "pastel_cms_draft_v1";
  const THEME_KEY = "pastel_studio_theme";
  const SB_KEY = "pastel_studio_sb_collapsed";

  // Global Studio State
  let mode = null; // "github" | "local" | "sandbox"
  let ghConfig = null;
  let state = null; // { settings, profile, categories, voices }
  let baselineFiles = null; // Map<path, { path, content, encoding }>
  let pendingUploads = []; // [{ repoPath, publicPath, base64, dataUrl }]
  let previewUrlMap = new Map(); // publicPath -> dataUrl (for instant preview before publish!)
  let currentView = "overview";
  let cardSearchQuery = "";
  let cardStatusFilter = "All";
  let deployPollTimer = null;
  let inspectingDiffPath = null;

  // Card Editor State
  let editorCtx = null; // { secId, cardIndex, draft, showMd, coverMode, artFilter }

  // DOM References
  const authGate = document.getElementById("authGate");
  const studioShell = document.getElementById("studioShell");
  const studioSidebar = document.getElementById("studioSidebar");
  const sidebarScrim = document.getElementById("sidebarScrim");
  const studioMain = document.getElementById("studioMain");
  const viewTitle = document.getElementById("viewTitle");
  const viewSub = document.getElementById("viewSub");
  const connBadge = document.getElementById("connBadge");
  const deployPill = document.getElementById("deployPill");
  const publishBtn = document.getElementById("publishBtn");
  const publishBtnLabel = document.getElementById("publishBtnLabel");
  const dirtyBadge = document.getElementById("dirtyBadge");
  const cardEditorBackdrop = document.getElementById("cardEditorBackdrop");
  const simpleModalBackdrop = document.getElementById("simpleModalBackdrop");
  const simpleModalBox = document.getElementById("simpleModalBox");
  const toastStack = document.getElementById("toastStack");

  // ======================== HELPERS ========================
  function toast(msg, tone = "ok") {
    const el = document.createElement("div");
    el.className = `toast ${tone}`;
    el.textContent = msg;
    toastStack.appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; setTimeout(() => el.remove(), 220); }, 3400);
  }

  function resolvePreviewSrc(src = "") {
    if (!src) return "";
    if (previewUrlMap.has(src)) return previewUrlMap.get(src);
    if (/^(https?:|data:|\/|\.\.)/.test(src)) return src;
    return `../${src}`;
  }

  function cloneForDraftPreview() {
    const copy = JSON.parse(JSON.stringify(state));
    // Substitute any uploaded-not-yet-published local images with their dataUrl for preview
    if (copy.profile && previewUrlMap.has(copy.profile.portrait)) {
      copy.profile.portrait = previewUrlMap.get(copy.profile.portrait);
    }
    (copy.categories || []).forEach((cat) => {
      (cat.items || []).forEach((item) => {
        if (item.image && previewUrlMap.has(item.image)) {
          item.image = previewUrlMap.get(item.image);
        }
      });
    });
    return copy;
  }

  function syncDraftPreviewStorage() {
    if (!state) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(cloneForDraftPreview()));
    } catch (_) {}
  }

  function computeChangeset() {
    if (!state) return { files: [], deletions: [], desired: new Map() };
    return SYNC.serializeStateToFiles(state, pendingUploads, baselineFiles);
  }

  function updateDirtyUI() {
    const cs = computeChangeset();
    const count = cs.files.length + cs.deletions.length;
    if (count > 0) {
      dirtyBadge.style.display = "inline-flex";
      dirtyBadge.textContent = String(count);
    } else {
      dirtyBadge.style.display = "none";
    }
    syncDraftPreviewStorage();
  }

  function setBaselineFromCurrentState() {
    const full = SYNC.serializeStateToFiles(state, [], null);
    baselineFiles = full.desired;
    pendingUploads = [];
    updateDirtyUI();
  }

  function applyTheme(theme) {
    document.body.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
    const btn = document.getElementById("themeToggleBtn");
    if (btn) {
      btn.innerHTML = theme === "dark"
        ? `${I.svg("sun", 14)} <span class="sb-foot-lbl">Warm Light</span>`
        : `${I.svg("moon", 14)} <span class="sb-foot-lbl">Twilight</span>`;
    }
  }

  // ======================== AUTH GATE & BOOT ========================
  function initStaticIcons() {
    document.getElementById("toggleTokenVis").innerHTML = I.svg("eye", 15);
    document.getElementById("collapseSidebarBtn").innerHTML = I.svg("sidebar", 16);
    document.getElementById("mobileMenuBtn").innerHTML = I.svg("menu", 17);
    document.getElementById("previewSiteBtn").innerHTML = `${I.svg("eye", 14)} <span>Preview Site</span>`;
    document.getElementById("signOutBtn").innerHTML = `${I.svg("logout", 14)} <span class="sb-foot-lbl">Switch</span>`;
    document.getElementById("ceCloseBtn").innerHTML = I.svg("close", 16);
  }

  async function bootGate() {
    initStaticIcons();
    const savedTheme = (function () { try { return localStorage.getItem(THEME_KEY); } catch (_) { return null; } })() || "light";
    applyTheme(savedTheme);
    try {
      if (localStorage.getItem(SB_KEY) === "1") studioShell.classList.add("collapsed");
    } catch (_) {}

    const detected = SYNC.detectDefaultRepoFromURL();
    const stored = SYNC.loadStoredAuth();
    document.getElementById("ghOwner").value = (stored && stored.owner) || detected.owner;
    document.getElementById("ghRepo").value = (stored && stored.repo) || detected.repo;
    document.getElementById("ghBranch").value = (stored && stored.branch) || detected.branch || "main";
    if (stored && stored.token) {
      document.getElementById("ghToken").value = stored.token;
      document.getElementById("ghRemember").checked = Boolean(stored.remember);
    }

    // Check if local dev server is running (npm run dev / studio)
    const localInfo = await SYNC.detectLocalServer();
    if (localInfo) {
      document.getElementById("localDetectBanner").style.display = "flex";
    }

    // Token visibility toggle
    const tokenInput = document.getElementById("ghToken");
    document.getElementById("toggleTokenVis").addEventListener("click", () => {
      const hidden = tokenInput.type === "password";
      tokenInput.type = hidden ? "text" : "password";
      document.getElementById("toggleTokenVis").innerHTML = I.svg(hidden ? "eyeOff" : "eye", 15);
    });

    // Connect GitHub Form
    document.getElementById("githubAuthForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("authError");
      const btn = document.getElementById("ghConnectBtn");
      errBox.classList.remove("visible");

      const cfg = {
        owner: document.getElementById("ghOwner").value.trim(),
        repo: document.getElementById("ghRepo").value.trim(),
        branch: document.getElementById("ghBranch").value.trim() || "main",
        token: document.getElementById("ghToken").value.trim()
      };
      const remember = document.getElementById("ghRemember").checked;

      btn.disabled = true;
      btn.textContent = "Connecting to GitHub…";
      try {
        const res = await SYNC.loadFromGitHub(cfg);
        cfg.branch = res.branch;
        SYNC.saveStoredAuth(cfg, remember);
        ghConfig = cfg;
        enterStudio("github", res.data);
        toast(`Connected to ${cfg.owner}/${cfg.repo} (${cfg.branch})`, "ok");
      } catch (err) {
        errBox.textContent = `Could not connect: ${err.message}. Check repository name and token permissions (Contents: Read & Write).`;
        errBox.classList.add("visible");
      } finally {
        btn.disabled = false;
        btn.textContent = "Connect GitHub & Open Studio";
      }
    });

    // Local Studio Button
    document.getElementById("enterLocalBtn").addEventListener("click", async () => {
      try {
        const data = await SYNC.loadLocalData();
        enterStudio("local", data);
        toast("Local Studio ready — saves write straight to content/ & rebuild dist/", "ok");
      } catch (err) {
        toast(`Local load failed: ${err.message}`, "err");
      }
    });

    // Sandbox Button
    document.getElementById("enterSandboxBtn").addEventListener("click", async () => {
      try {
        const data = await SYNC.loadSandboxData();
        enterStudio("sandbox", data);
        toast("Sandbox active — explore & preview edits freely without touching GitHub", "ok");
      } catch (err) {
        toast(`Could not load sandbox data: ${err.message}`, "err");
      }
    });
  }

  function enterStudio(selectedMode, loadedData) {
    mode = selectedMode;
    state = normalizeState(loadedData);
    setBaselineFromCurrentState();

    authGate.style.display = "none";
    studioShell.style.display = "flex";

    const portrait = resolvePreviewSrc(state.profile.portrait || "images/amin-portrait.jpg");
    document.getElementById("sbAvatar").src = portrait;
    document.getElementById("sbOwnerTag").textContent =
      mode === "github" ? `${ghConfig.owner}/${ghConfig.repo}` : mode === "local" ? "Local Repository" : "Browser Sandbox";

    if (mode === "github") {
      connBadge.className = "conn-badge";
      connBadge.innerHTML = `<span class="cdot"></span> GitHub · ${H.escapeHTML(ghConfig.owner)}/${H.escapeHTML(ghConfig.repo)}`;
      publishBtnLabel.textContent = "Publish to GitHub";
    } else if (mode === "local") {
      connBadge.className = "conn-badge";
      connBadge.innerHTML = `<span class="cdot"></span> Local Repo`;
      publishBtnLabel.textContent = "Save to Local Repo";
    } else {
      connBadge.className = "conn-badge sandbox";
      connBadge.innerHTML = `<span class="cdot"></span> Sandbox Mode`;
      publishBtnLabel.textContent = "View Changes / Export";
    }

    currentView = "overview";
    renderSidebar();
    renderCurrentView();
  }

  function normalizeState(raw) {
    const s = raw || {};
    return {
      settings: {
        siteTitle: (s.settings && s.settings.siteTitle) || "Personal Website",
        cardWidth: Number((s.settings && s.settings.cardWidth) || 245),
        skyMood: (s.settings && s.settings.skyMood) || "auto",
        showVoices: s.settings ? s.settings.showVoices !== false : true,
        voicesSectionId: (s.settings && s.settings.voicesSectionId) || "courses",
        enabledCuts: Array.isArray(s.settings && s.settings.enabledCuts) && s.settings.enabledCuts.length
          ? [...s.settings.enabledCuts]
          : C.CUT_MODES.map((m) => m.id),
        searchSuggestions: Array.isArray(s.settings && s.settings.searchSuggestions)
          ? [...s.settings.searchSuggestions]
          : ["EEG", "Data Science", "Macalester", "Creativity", "Java", "Private"],
        github: (s.settings && s.settings.github) || SYNC.detectDefaultRepoFromURL()
      },
      profile: {
        name: (s.profile && s.profile.name) || "",
        credentials: (s.profile && s.profile.credentials) || "",
        role: (s.profile && s.profile.role) || "",
        institutionShort: (s.profile && s.profile.institutionShort) || "",
        location: (s.profile && s.profile.location) || "",
        languages: (s.profile && s.profile.languages) || "",
        portrait: (s.profile && s.profile.portrait) || "images/amin-portrait.jpg",
        headline: (s.profile && s.profile.headline) || "",
        introCreative: (s.profile && s.profile.introCreative) || "",
        footerText: (s.profile && s.profile.footerText) || "",
        stats: Array.isArray(s.profile && s.profile.stats) ? s.profile.stats.map((x) => ({ ...x })) : [],
        links: Array.isArray(s.profile && s.profile.links) ? s.profile.links.map((x) => ({ ...x })) : [],
        aboutHighlights: Array.isArray(s.profile && s.profile.aboutHighlights) ? [...s.profile.aboutHighlights] : []
      },
      categories: Array.isArray(s.categories)
        ? s.categories.map((c) => ({
            id: c.id,
            title: c.title,
            subtitle: c.subtitle || "",
            icon: c.icon || "folderCode",
            folder: c.folder || c.id,
            enabled: c.enabled !== false,
            filterOptions: Array.isArray(c.filterOptions) ? [...c.filterOptions] : [],
            items: Array.isArray(c.items) ? c.items.map((it) => ({
              ...it,
              tags: Array.isArray(it.tags) ? [...it.tags] : [],
              highlights: Array.isArray(it.highlights) ? [...it.highlights] : [],
              links: Array.isArray(it.links) ? it.links.map((l) => ({ ...l })) : []
            })) : []
          }))
        : [],
      voices: Array.isArray(s.voices) ? s.voices.map((v, i) => ({ id: v.id || `voice-${i + 1}`, ...v })) : []
    };
  }

  // ======================== SIDEBAR & NAVIGATION ========================
  function renderSidebar() {
    const mainItems = [
      { id: "overview", icon: "grid", label: "Overview" },
      { id: "voices", icon: "quote", label: "Classroom Voices", count: state.voices.length }
    ];
    document.getElementById("sbMainNav").innerHTML = mainItems
      .map((it) => `<button type="button" class="${currentView === it.id ? "active" : ""}" data-view="${it.id}" title="${it.label}"><span class="sb-left">${I.svg(it.icon, 16)} <span class="sb-lbl">${it.label}</span></span>${it.count !== undefined ? `<span class="sb-cnt">${it.count}</span>` : ""}</button>`)
      .join("");

    document.getElementById("sbSectionsNav").innerHTML = state.categories
      .map((c) => {
        const vid = `section:${c.id}`;
        return `<button type="button" class="${currentView === vid ? "active" : ""} ${c.enabled ? "" : "is-hidden-sec"}" data-view="${vid}" title="${H.escapeHTML(c.title)}"><span class="sb-left">${I.svg(c.icon, 15)} <span class="sb-lbl">${H.escapeHTML(c.title)}</span></span><span class="sb-cnt">${c.items.length}</span></button>`;
      })
      .join("");

    const cs = computeChangeset();
    const diffCount = cs.files.length + cs.deletions.length;
    const designItems = [
      { id: "profile", icon: "user", label: "Hero & Profile" },
      { id: "appearance", icon: "palette", label: "Appearance & Cuts" },
      { id: "publish", icon: "cloud", label: "Changes & Publish", count: diffCount || undefined }
    ];
    document.getElementById("sbDesignNav").innerHTML = designItems
      .map((it) => `<button type="button" class="${currentView === it.id ? "active" : ""}" data-view="${it.id}" title="${it.label}"><span class="sb-left">${I.svg(it.icon, 16)} <span class="sb-lbl">${it.label}</span></span>${it.count !== undefined ? `<span class="sb-cnt">${it.count}</span>` : ""}</button>`)
      .join("");

    studioSidebar.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentView = btn.getAttribute("data-view");
        cardSearchQuery = "";
        cardStatusFilter = "All";
        closeMobileSidebar();
        renderSidebar();
        renderCurrentView();
      });
    });
  }

  function closeMobileSidebar() {
    studioSidebar.classList.remove("mobile-open");
    sidebarScrim.classList.remove("open");
  }

  // Global Studio Shell Controls
  document.getElementById("collapseSidebarBtn").addEventListener("click", () => {
    const c = studioShell.classList.toggle("collapsed");
    try { localStorage.setItem(SB_KEY, c ? "1" : "0"); } catch (_) {}
  });
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    studioSidebar.classList.add("mobile-open");
    sidebarScrim.classList.add("open");
  });
  sidebarScrim.addEventListener("click", closeMobileSidebar);
  document.getElementById("sbQuickAddSec").addEventListener("click", () => openSectionModal(null));
  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    const next = document.body.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });
  document.getElementById("signOutBtn").addEventListener("click", () => {
    if (deployPollTimer) clearInterval(deployPollTimer);
    studioShell.style.display = "none";
    authGate.style.display = "flex";
    deployPill.style.display = "none";
  });
  document.getElementById("previewSiteBtn").addEventListener("click", () => {
    syncDraftPreviewStorage();
    window.open("../?preview=draft", "_blank");
  });
  publishBtn.addEventListener("click", () => {
    if (mode === "sandbox") {
      currentView = "publish";
      renderSidebar();
      renderCurrentView();
      return;
    }
    const cs = computeChangeset();
    if (cs.files.length + cs.deletions.length === 0) {
      toast("Everything is already up to date!", "ok");
      return;
    }
    if (currentView !== "publish") {
      currentView = "publish";
      renderSidebar();
      renderCurrentView();
    } else {
      executePublish();
    }
  });

  // ======================== DRAG & DROP UTILITY ========================
  function bindDragReorder(container, selector, onReorder) {
    let dragIdx = null;
    const rows = container.querySelectorAll(selector);
    rows.forEach((row) => {
      row.setAttribute("draggable", "true");
      row.addEventListener("dragstart", (e) => {
        dragIdx = Number(row.getAttribute("data-idx"));
        row.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
      });
      row.addEventListener("dragend", () => {
        row.classList.remove("dragging");
        rows.forEach((r) => r.classList.remove("drag-over"));
      });
      row.addEventListener("dragover", (e) => {
        e.preventDefault();
        row.classList.add("drag-over");
      });
      row.addEventListener("dragleave", () => row.classList.remove("drag-over"));
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        row.classList.remove("drag-over");
        const toIdx = Number(row.getAttribute("data-idx"));
        if (dragIdx !== null && toIdx !== dragIdx) {
          onReorder(dragIdx, toIdx);
        }
        dragIdx = null;
      });
    });
  }

  function moveArrayItem(arr, from, to) {
    if (to < 0 || to >= arr.length || from === to) return;
    const [moved] = arr.splice(from, 1);
    arr.splice(to, 0, moved);
  }

  // ======================== VIEW ROUTER ========================
  function renderCurrentView() {
    updateDirtyUI();
    if (currentView === "overview") return renderOverview();
    if (currentView.startsWith("section:")) return renderSectionView(currentView.slice(8));
    if (currentView === "voices") return renderVoicesView();
    if (currentView === "profile") return renderProfileView();
    if (currentView === "appearance") return renderAppearanceView();
    if (currentView === "publish") return renderPublishView();
    renderOverview();
  }

  // ------------------------ 1. OVERVIEW ------------------------
  function renderOverview() {
    const totalCards = state.categories.reduce((acc, c) => acc + c.items.length, 0);
    const activeSecs = state.categories.filter((c) => c.enabled).length;
    const activeCuts = state.settings.enabledCuts.length;
    viewTitle.textContent = "Overview";
    viewSub.textContent = `Welcome back, ${state.profile.name || "Creator"} — manage sections, cards, and visual craft.`;

    studioMain.innerHTML = `
      <div class="stat-grid">
        <div class="stat-tile">
          <div class="st-k">${I.svg("layers", 13)} Total Cards</div>
          <div class="st-v">${totalCards}</div>
          <div class="st-s">Stored as Markdown in <code>content/</code></div>
        </div>
        <div class="stat-tile">
          <div class="st-k">${I.svg("grid", 13)} Portfolio Sections</div>
          <div class="st-v">${activeSecs}<span style="font-size:15px;color:var(--ink-faint);"> / ${state.categories.length}</span></div>
          <div class="st-s">Visible on public site</div>
        </div>
        <div class="stat-tile">
          <div class="st-k">${I.svg("palette", 13)} Rotating Cuts</div>
          <div class="st-v">${activeCuts}<span style="font-size:15px;color:var(--ink-faint);"> / 12</span></div>
          <div class="st-s">Card width: ${state.settings.cardWidth}px · Sky: ${state.settings.skyMood}</div>
        </div>
        <div class="stat-tile">
          <div class="st-k">${I.svg("quote", 13)} Classroom Voices</div>
          <div class="st-v">${state.voices.length}</div>
          <div class="st-s">${state.settings.showVoices ? "Displayed in Courses" : "Hidden"}</div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div>
            <h2>Portfolio Sections</h2>
            <p>Drag rows to reorder how sections appear on your public website, or click a section to manage its cards.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="ovAddSecBtn">${I.svg("plus", 14)} Add Section</button>
        </div>
        <div class="item-list" id="ovSectionsList">
          ${state.categories.map((c, idx) => `
            <div class="item-row" data-idx="${idx}">
              <span class="drag-handle" title="Drag to reorder">${I.svg("drag", 16)}</span>
              <span class="link-ico-preview">${I.svg(c.icon, 16)}</span>
              <div class="row-main" data-open-sec="${H.escapeHTML(c.id)}">
                <div class="row-title">
                  ${H.escapeHTML(c.title)}
                  <span class="mini-pill ${c.enabled ? "sage" : ""}">${c.enabled ? "Visible" : "Hidden"}</span>
                  <span class="mini-pill">${c.items.length} cards</span>
                </div>
                <div class="row-meta">${H.escapeHTML(c.subtitle || `Folder: content/${c.folder}/`)}</div>
              </div>
              <div class="row-actions">
                <button type="button" class="icon-btn" data-sec-up="${idx}" title="Move up" ${idx === 0 ? "disabled" : ""}>${I.svg("arrowUp", 14)}</button>
                <button type="button" class="icon-btn" data-sec-down="${idx}" title="Move down" ${idx === state.categories.length - 1 ? "disabled" : ""}>${I.svg("arrowDown", 14)}</button>
                <button type="button" class="icon-btn" data-sec-toggle="${idx}" title="${c.enabled ? "Hide section" : "Show section"}">${I.svg(c.enabled ? "eye" : "eyeOff", 14)}</button>
                <button type="button" class="icon-btn" data-sec-edit="${idx}" title="Edit section settings">${I.svg("edit", 14)}</button>
                <button type="button" class="btn btn-soft btn-sm" data-open-sec="${H.escapeHTML(c.id)}">Cards →</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    document.getElementById("ovAddSecBtn").addEventListener("click", () => openSectionModal(null));
    studioMain.querySelectorAll("[data-open-sec]").forEach((el) => {
      el.addEventListener("click", () => {
        currentView = `section:${el.getAttribute("data-open-sec")}`;
        renderSidebar();
        renderCurrentView();
      });
    });
    studioMain.querySelectorAll("[data-sec-up]").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.getAttribute("data-sec-up"));
      moveArrayItem(state.categories, i, i - 1);
      renderSidebar(); renderOverview();
    }));
    studioMain.querySelectorAll("[data-sec-down]").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.getAttribute("data-sec-down"));
      moveArrayItem(state.categories, i, i + 1);
      renderSidebar(); renderOverview();
    }));
    studioMain.querySelectorAll("[data-sec-toggle]").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.getAttribute("data-sec-toggle"));
      state.categories[i].enabled = !state.categories[i].enabled;
      renderSidebar(); renderOverview();
    }));
    studioMain.querySelectorAll("[data-sec-edit]").forEach((btn) => btn.addEventListener("click", () => {
      openSectionModal(Number(btn.getAttribute("data-sec-edit")));
    }));

    bindDragReorder(document.getElementById("ovSectionsList"), ".item-row", (from, to) => {
      moveArrayItem(state.categories, from, to);
      renderSidebar(); renderOverview();
      toast("Section order updated", "ok");
    });
  }

  // ------------------------ 2. SECTION CARDS VIEW ------------------------
  function renderSectionView(secId) {
    const secIndex = state.categories.findIndex((c) => c.id === secId);
    if (secIndex < 0) { currentView = "overview"; return renderOverview(); }
    const cat = state.categories[secIndex];

    viewTitle.textContent = cat.title;
    viewSub.textContent = `${cat.items.length} cards in content/${cat.folder}/ · ${cat.enabled ? "Visible on site" : "Hidden from visitors"}`;

    const q = cardSearchQuery.trim().toLowerCase();
    const filteredEntries = cat.items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (cardStatusFilter !== "All" && item.status !== cardStatusFilter) return false;
        if (!q) return true;
        return `${item.title} ${item.summary} ${item.categoryLabel} ${item.year} ${(item.tags || []).join(" ")}`.toLowerCase().includes(q);
      });

    const filterOpts = cat.filterOptions && cat.filterOptions.length > 1 ? cat.filterOptions : [];

    studioMain.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div>
            <h2>${H.escapeHTML(cat.title)}</h2>
            <p>${H.escapeHTML(cat.subtitle || "Drag cards to set their left-to-right carousel order.")}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-soft btn-sm" id="secSettingsBtn">${I.svg("sliders", 13)} Section Settings</button>
            <button type="button" class="btn btn-primary btn-sm" id="addCardBtn">${I.svg("plus", 14)} Add New Card</button>
          </div>
        </div>

        <div class="sec-toolbar">
          <div class="search-inline">
            <span class="si-ico">${I.svg("search", 14)}</span>
            <input type="search" id="secCardSearch" placeholder="Filter cards in ${H.escapeHTML(cat.title)}…" value="${H.escapeHTML(cardSearchQuery)}" />
          </div>
          ${filterOpts.length ? `
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              ${filterOpts.map((opt) => `<button type="button" class="btn btn-sm ${cardStatusFilter === opt ? "btn-rose" : "btn-soft"}" data-st-filter="${H.escapeHTML(opt)}">${H.escapeHTML(opt)}</button>`).join("")}
            </div>` : ""}
        </div>

        <div class="item-list" id="secCardsList">
          ${filteredEntries.length ? filteredEntries.map(({ item, idx }) => {
            const thumb = item.image
              ? `<img src="${H.escapeHTML(resolvePreviewSrc(item.image))}" alt="" />`
              : ART.render(item.artKey || "reflect-edtech");
            return `
              <div class="item-row" data-idx="${idx}">
                <span class="drag-handle" title="Drag to reorder">${I.svg("drag", 16)}</span>
                <div class="row-thumb">${thumb}</div>
                <div class="row-main" data-edit-card="${idx}">
                  <div class="row-title">
                    ${H.escapeHTML(item.title)}
                    ${item.status ? `<span class="mini-pill rose">${H.escapeHTML(item.status)}</span>` : ""}
                    ${item.isPrivate ? `<span class="mini-pill priv">${I.svg("private", 10)} Private</span>` : ""}
                  </div>
                  <div class="row-meta">
                    <span>${H.escapeHTML(item.categoryLabel || cat.title)}</span>
                    ${item.year ? `<span>· ${H.escapeHTML(item.year)}</span>` : ""}
                    <span>· ${(item.links || []).length} links</span>
                    <span>· ${item.image ? "Custom Image" : `Art: ${H.escapeHTML(item.artKey)}`}</span>
                  </div>
                </div>
                <div class="row-actions">
                  ${!q && cardStatusFilter === "All" ? `
                    <button type="button" class="icon-btn" data-card-up="${idx}" title="Move left" ${idx === 0 ? "disabled" : ""}>${I.svg("arrowUp", 14)}</button>
                    <button type="button" class="icon-btn" data-card-down="${idx}" title="Move right" ${idx === cat.items.length - 1 ? "disabled" : ""}>${I.svg("arrowDown", 14)}</button>
                  ` : ""}
                  <button type="button" class="icon-btn" data-dup-card="${idx}" title="Duplicate card">${I.svg("copy", 14)}</button>
                  <button type="button" class="btn btn-soft btn-sm" data-edit-card="${idx}">${I.svg("edit", 13)} Edit</button>
                  <button type="button" class="icon-btn" data-del-card="${idx}" title="Delete card" style="color:var(--danger);">${I.svg("trash", 14)}</button>
                </div>
              </div>`;
          }).join("") : `<div style="text-align:center;padding:34px;color:var(--ink-faint);font-size:13.5px;">No cards match your filter.</div>`}
        </div>
      </div>
    `;

    document.getElementById("secSettingsBtn").addEventListener("click", () => openSectionModal(secIndex));
    document.getElementById("addCardBtn").addEventListener("click", () => openCardEditor(cat.id, null));
    document.getElementById("secCardSearch").addEventListener("input", (e) => {
      cardSearchQuery = e.target.value;
      renderSectionView(secId);
      const inp = document.getElementById("secCardSearch");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    studioMain.querySelectorAll("[data-st-filter]").forEach((btn) => btn.addEventListener("click", () => {
      cardStatusFilter = btn.getAttribute("data-st-filter");
      renderSectionView(secId);
    }));
    studioMain.querySelectorAll("[data-edit-card]").forEach((el) => el.addEventListener("click", () => {
      openCardEditor(cat.id, Number(el.getAttribute("data-edit-card")));
    }));
    studioMain.querySelectorAll("[data-dup-card]").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.getAttribute("data-dup-card"));
      const orig = cat.items[i];
      const copy = JSON.parse(JSON.stringify(orig));
      copy.id = `${MD.slugify(orig.id || orig.title)}-copy-${Date.now().toString(36).slice(-3)}`;
      copy.title = `${orig.title} (Copy)`;
      cat.items.splice(i + 1, 0, copy);
      renderSidebar(); renderSectionView(secId);
      toast("Card duplicated", "ok");
    }));
    studioMain.querySelectorAll("[data-del-card]").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.getAttribute("data-del-card"));
      const title = cat.items[i].title;
      if (!confirm(`Delete "${title}"?`)) return;
      cat.items.splice(i, 1);
      renderSidebar(); renderSectionView(secId);
      toast(`Deleted "${title}"`, "ok");
    }));
    studioMain.querySelectorAll("[data-card-up]").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.getAttribute("data-card-up"));
      moveArrayItem(cat.items, i, i - 1);
      renderSectionView(secId);
    }));
    studioMain.querySelectorAll("[data-card-down]").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.getAttribute("data-card-down"));
      moveArrayItem(cat.items, i, i + 1);
      renderSectionView(secId);
    }));

    if (!q && cardStatusFilter === "All") {
      bindDragReorder(document.getElementById("secCardsList"), ".item-row", (from, to) => {
        moveArrayItem(cat.items, from, to);
        renderSectionView(secId);
        toast("Card order updated", "ok");
      });
    }
  }

  // ------------------------ 3. CLASSROOM VOICES VIEW ------------------------
  function renderVoicesView() {
    viewTitle.textContent = "Classroom Voices";
    viewSub.textContent = "Student evaluation quote cards nestled inside Courses Taught.";

    studioMain.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div>
            <h2>Voices Display Settings</h2>
            <p>Control visibility and which section hosts the horizontal student feedback deck.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="addVoiceBtn">${I.svg("plus", 14)} Add Student Quote</button>
        </div>
        <div class="field-grid-2">
          <label class="check-row" style="margin:8px 0;">
            <input type="checkbox" id="voicesShowToggle" ${state.settings.showVoices ? "checked" : ""} />
            <span><strong>Show Classroom Voices deck</strong> on public site</span>
          </label>
          <label class="field" style="margin-bottom:0;">
            <span>Attached Section</span>
            <select id="voicesSectionSelect">
              ${state.categories.map((c) => `<option value="${H.escapeHTML(c.id)}" ${state.settings.voicesSectionId === c.id ? "selected" : ""}>${H.escapeHTML(c.title)}</option>`).join("")}
            </select>
          </label>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div>
            <h2>Student Quotes (${state.voices.length})</h2>
            <p>Drag to reorder. Visitors can click any quote card to read the full evaluation and jump directly to the linked course.</p>
          </div>
        </div>
        <div class="item-list" id="voicesList">
          ${state.voices.map((v, idx) => `
            <div class="item-row" data-idx="${idx}">
              <span class="drag-handle">${I.svg("drag", 16)}</span>
              <div class="row-main" data-edit-voice="${idx}">
                <div class="row-title" style="font-style:italic;font-size:15px;">“${H.escapeHTML(v.quote.length > 130 ? v.quote.slice(0, 128) + "…" : v.quote)}”</div>
                <div class="row-meta">
                  <strong>${H.escapeHTML(v.course)}</strong>
                  <span>· ${H.escapeHTML(v.school)}</span>
                  <span>· ${H.escapeHTML(v.term)}</span>
                </div>
              </div>
              <div class="row-actions">
                <button type="button" class="btn btn-soft btn-sm" data-edit-voice="${idx}">${I.svg("edit", 13)} Edit</button>
                <button type="button" class="icon-btn" data-del-voice="${idx}" style="color:var(--danger);">${I.svg("trash", 14)}</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    document.getElementById("voicesShowToggle").addEventListener("change", (e) => {
      state.settings.showVoices = e.target.checked;
      updateDirtyUI();
    });
    document.getElementById("voicesSectionSelect").addEventListener("change", (e) => {
      state.settings.voicesSectionId = e.target.value;
      updateDirtyUI();
    });
    document.getElementById("addVoiceBtn").addEventListener("click", () => openVoiceModal(null));
    studioMain.querySelectorAll("[data-edit-voice]").forEach((el) => el.addEventListener("click", () => {
      openVoiceModal(Number(el.getAttribute("data-edit-voice")));
    }));
    studioMain.querySelectorAll("[data-del-voice]").forEach((btn) => btn.addEventListener("click", () => {
      const i = Number(btn.getAttribute("data-del-voice"));
      if (!confirm("Delete this student quote?")) return;
      state.voices.splice(i, 1);
      renderSidebar(); renderVoicesView();
      toast("Quote removed", "ok");
    }));
    bindDragReorder(document.getElementById("voicesList"), ".item-row", (from, to) => {
      moveArrayItem(state.voices, from, to);
      renderVoicesView();
      toast("Quote order updated", "ok");
    });
  }

  // ------------------------ 4. HERO & PROFILE VIEW ------------------------
  function renderProfileView() {
    const p = state.profile;
    viewTitle.textContent = "Hero & Profile";
    viewSub.textContent = "Stored in content/profile.md — powers your hero banner, portrait Card 0, credentials bar, and About modal.";

    studioMain.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div><h2>Identity &amp; Portrait</h2><p>Upload a new portrait photo or edit your hero headline and bio.</p></div>
        </div>
        <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-bottom:18px;">
          <img src="${H.escapeHTML(resolvePreviewSrc(p.portrait))}" alt="Portrait" id="profPortraitImg" style="width:86px;height:86px;border-radius:20px;object-fit:cover;object-position:center 18%;box-shadow:var(--shadow);" />
          <div style="flex:1;min-width:220px;">
            <label class="field" style="margin-bottom:8px;">
              <span>Portrait Image Path or URL</span>
              <input type="text" id="profPortraitInput" value="${H.escapeHTML(p.portrait)}" />
            </label>
            <label class="btn btn-soft btn-sm" style="cursor:pointer;">
              ${I.svg("upload", 13)} Upload New Portrait Photo
              <input type="file" id="profPortraitFile" accept="image/*" style="display:none;" />
            </label>
          </div>
        </div>

        <div class="field-grid-3">
          <label class="field"><span>Full Name</span><input type="text" id="profName" value="${H.escapeHTML(p.name)}" /></label>
          <label class="field"><span>Credentials</span><input type="text" id="profCreds" value="${H.escapeHTML(p.credentials)}" /></label>
          <label class="field"><span>Role / Affiliation</span><input type="text" id="profRole" value="${H.escapeHTML(p.role)}" /></label>
        </div>
        <div class="field-grid-3">
          <label class="field"><span>Portrait Card Subtitle</span><input type="text" id="profInst" value="${H.escapeHTML(p.institutionShort)}" /></label>
          <label class="field"><span>Location</span><input type="text" id="profLoc" value="${H.escapeHTML(p.location)}" /></label>
          <label class="field"><span>Languages</span><input type="text" id="profLang" value="${H.escapeHTML(p.languages)}" /></label>
        </div>
        <label class="field">
          <span>Hero Headline <small>Wrap accented rose-italic words in &lt;span&gt;…&lt;/span&gt;</small></span>
          <input type="text" id="profHeadline" value="${H.escapeHTML(p.headline)}" />
        </label>
        <label class="field">
          <span>Intro Bio</span>
          <textarea id="profIntro" rows="4">${H.escapeHTML(p.introCreative)}</textarea>
        </label>
        <div class="field-grid-2">
          <label class="field"><span>Browser Tab Title</span><input type="text" id="profSiteTitle" value="${H.escapeHTML(state.settings.siteTitle)}" /></label>
          <label class="field"><span>Footer Text</span><input type="text" id="profFooter" value="${H.escapeHTML(p.footerText)}" /></label>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div><h2>Hero Credentials Bar (3 Columns)</h2><p>The architectural credential strip along the base of your hero card.</p></div>
          <button type="button" class="btn btn-soft btn-sm" id="addStatBtn">${I.svg("plus", 13)} Add Stat</button>
        </div>
        <div id="profStatsMount">
          ${p.stats.map((s, idx) => `
            <div class="sub-row">
              <input type="text" data-stat-val="${idx}" value="${H.escapeHTML(s.value)}" placeholder="PhD · 6σ" style="width:190px;" />
              <input type="text" data-stat-lbl="${idx}" value="${H.escapeHTML(s.label)}" placeholder="Subtitle description" style="flex:1;" />
              <button type="button" class="icon-btn" data-stat-del="${idx}" style="color:var(--danger);">${I.svg("trash", 14)}</button>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div><h2>Hero Links (Smart Auto-Icon)</h2><p>Paste any URL and its icon detects automatically.</p></div>
          <button type="button" class="btn btn-soft btn-sm" id="addHeroLinkBtn">${I.svg("plus", 13)} Add Link</button>
        </div>
        <div id="profLinksMount">
          ${p.links.map((l, idx) => `
            <div class="sub-row">
              <span class="link-ico-preview" data-hl-ico="${idx}">${I.svg(l.type || "external", 15)}</span>
              <input type="url" data-hl-url="${idx}" value="${H.escapeHTML(l.url)}" placeholder="https://github.com/..." style="flex:1.3;" />
              <input type="text" data-hl-lbl="${idx}" value="${H.escapeHTML(l.label)}" placeholder="Label" style="flex:0.9;" />
              <select data-hl-type="${idx}" style="width:116px;">
                ${I.LINK_ICON_CHOICES.map((ic) => `<option value="${ic}" ${l.type === ic ? "selected" : ""}>${ic}</option>`).join("")}
              </select>
              <button type="button" class="icon-btn" data-hl-del="${idx}" style="color:var(--danger);">${I.svg("trash", 14)}</button>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div><h2>About Modal Highlights</h2><p>Shown when visitors click your Portrait Card 0 (supports **bold** Markdown).</p></div>
          <button type="button" class="btn btn-soft btn-sm" id="addAboutHlBtn">${I.svg("plus", 13)} Add Highlight</button>
        </div>
        <div id="profAboutHlMount">
          ${p.aboutHighlights.map((h, idx) => `
            <div class="sub-row">
              <input type="text" data-ahl-idx="${idx}" value="${H.escapeHTML(h)}" style="flex:1;" />
              <button type="button" class="icon-btn" data-ahl-del="${idx}" style="color:var(--danger);">${I.svg("trash", 14)}</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    const bindVal = (id, fn) => document.getElementById(id).addEventListener("input", (e) => { fn(e.target.value); updateDirtyUI(); });
    bindVal("profName", (v) => { p.name = v; });
    bindVal("profCreds", (v) => { p.credentials = v; });
    bindVal("profRole", (v) => { p.role = v; });
    bindVal("profInst", (v) => { p.institutionShort = v; });
    bindVal("profLoc", (v) => { p.location = v; });
    bindVal("profLang", (v) => { p.languages = v; });
    bindVal("profHeadline", (v) => { p.headline = v; });
    bindVal("profIntro", (v) => { p.introCreative = v; });
    bindVal("profSiteTitle", (v) => { state.settings.siteTitle = v; });
    bindVal("profFooter", (v) => { p.footerText = v; });
    bindVal("profPortraitInput", (v) => {
      p.portrait = v;
      document.getElementById("profPortraitImg").src = resolvePreviewSrc(v);
      document.getElementById("sbAvatar").src = resolvePreviewSrc(v);
    });

    document.getElementById("profPortraitFile").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      queueImageUpload(file, "portrait", (publicPath, dataUrl) => {
        p.portrait = publicPath;
        document.getElementById("profPortraitInput").value = publicPath;
        document.getElementById("profPortraitImg").src = dataUrl;
        document.getElementById("sbAvatar").src = dataUrl;
        updateDirtyUI();
        toast("Portrait staged for publish!", "ok");
      });
    });

    document.getElementById("addStatBtn").addEventListener("click", () => { p.stats.push({ value: "New Stat", label: "Description" }); renderProfileView(); });
    studioMain.querySelectorAll("[data-stat-val]").forEach((el) => el.addEventListener("input", () => { p.stats[el.getAttribute("data-stat-val")].value = el.value; updateDirtyUI(); }));
    studioMain.querySelectorAll("[data-stat-lbl]").forEach((el) => el.addEventListener("input", () => { p.stats[el.getAttribute("data-stat-lbl")].label = el.value; updateDirtyUI(); }));
    studioMain.querySelectorAll("[data-stat-del]").forEach((el) => el.addEventListener("click", () => { p.stats.splice(Number(el.getAttribute("data-stat-del")), 1); renderProfileView(); }));

    document.getElementById("addHeroLinkBtn").addEventListener("click", () => { p.links.push({ type: "external", label: "", url: "" }); renderProfileView(); });
    studioMain.querySelectorAll("[data-hl-url]").forEach((el) => el.addEventListener("input", () => {
      const idx = Number(el.getAttribute("data-hl-url"));
      p.links[idx].url = el.value;
      const meta = I.detectLinkMeta(el.value);
      p.links[idx].type = meta.type;
      const sel = studioMain.querySelector(`[data-hl-type="${idx}"]`);
      const ico = studioMain.querySelector(`[data-hl-ico="${idx}"]`);
      const lbl = studioMain.querySelector(`[data-hl-lbl="${idx}"]`);
      if (sel) sel.value = meta.type;
      if (ico) ico.innerHTML = I.svg(meta.type, 15);
      if (lbl && !lbl.value.trim()) { lbl.value = meta.label; p.links[idx].label = meta.label; }
      updateDirtyUI();
    }));
    studioMain.querySelectorAll("[data-hl-lbl]").forEach((el) => el.addEventListener("input", () => { p.links[el.getAttribute("data-hl-lbl")].label = el.value; updateDirtyUI(); }));
    studioMain.querySelectorAll("[data-hl-type]").forEach((el) => el.addEventListener("change", () => {
      const idx = Number(el.getAttribute("data-hl-type"));
      p.links[idx].type = el.value;
      studioMain.querySelector(`[data-hl-ico="${idx}"]`).innerHTML = I.svg(el.value, 15);
      updateDirtyUI();
    }));
    studioMain.querySelectorAll("[data-hl-del]").forEach((el) => el.addEventListener("click", () => { p.links.splice(Number(el.getAttribute("data-hl-del")), 1); renderProfileView(); }));

    document.getElementById("addAboutHlBtn").addEventListener("click", () => { p.aboutHighlights.push("**Highlight** — details"); renderProfileView(); });
    studioMain.querySelectorAll("[data-ahl-idx]").forEach((el) => el.addEventListener("input", () => { p.aboutHighlights[el.getAttribute("data-ahl-idx")] = el.value; updateDirtyUI(); }));
    studioMain.querySelectorAll("[data-ahl-del]").forEach((el) => el.addEventListener("click", () => { p.aboutHighlights.splice(Number(el.getAttribute("data-ahl-del")), 1); renderProfileView(); }));
  }

  // ------------------------ 5. APPEARANCE, WIDTH & CUTS STUDIO ------------------------
  function renderAppearanceView() {
    const st = state.settings;
    viewTitle.textContent = "Appearance & Cuts";
    viewSub.textContent = "Stored in content/settings.json — controls card width, rotating dramatic cuts, sky mood, and search chips.";

    const skyOptions = [
      { id: "auto", name: "Auto (Local Clock)", desc: "Matches each visitor's time of day", grad: "linear-gradient(135deg,#cde6f7 0%,#fde0d4 52%,#565a85 100%)" },
      { id: "morning", name: "Morning Sunrise", desc: "Warm peach sunrise & airy sky", grad: "linear-gradient(135deg,#cde6f7 0%,#fde3c8 55%,#f8d2c6 100%)" },
      { id: "afternoon", name: "Afternoon Horizon", desc: "Soft misty blue & lavender", grad: "linear-gradient(135deg,#d5e6f7 0%,#fde0d4 50%,#e3d8f1 100%)" },
      { id: "twilight", name: "Calm Twilight", desc: "Evening indigo moon & rose dusk", grad: "linear-gradient(135deg,#3c4c73 0%,#7c739e 55%,#d8b5c6 100%)" }
    ];

    const sampleCard = (state.categories[0] && state.categories[0].items[0]) || { title: "Sample Card", categoryLabel: "Preview", year: "2026", summary: "Drag the slider to control how wide your cards render across all carousels.", artKey: "reflect-edtech", status: "Working" };

    studioMain.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div><h2>Global Card Width</h2><p>Your locked-in default is <strong>245px</strong>. Artwork height and bottom cut scale proportionally.</p></div>
          <button type="button" class="btn btn-soft btn-sm" id="resetWidthBtn">Reset to 245px</button>
        </div>
        <div class="width-demo-wrap">
          <div class="width-slider-box">
            <div style="display:flex;align-items:baseline;justify-content:space-between;">
              <span style="font-size:12.5px;color:var(--ink-muted);font-weight:600;">Carousel Card Width</span>
              <span class="width-val-pill" id="widthValPill">${st.cardWidth}px</span>
            </div>
            <input type="range" id="cardWidthSlider" min="210" max="320" step="5" value="${st.cardWidth}" />
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--ink-faint);">
              <span>210px (Compact)</span><span>245px (Balanced)</span><span>320px (Editorial)</span>
            </div>
          </div>
          <div id="widthLiveCardMount">${renderLiveMiniCardHTML(sampleCard, st.cardWidth, st.enabledCuts[0] || "story-matched")}</div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div>
            <h2>Active Dramatic Bottom Cuts (${st.enabledCuts.length} / ${C.CUT_MODES.length})</h2>
            <p>Each visitor randomly gets one cut from the enabled pool below (never repeating the same cut twice in a row).</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-soft btn-sm" id="cutsAllBtn">Enable All 12</button>
            <button type="button" class="btn btn-soft btn-sm" id="cutsCalmBtn">Calm 5 Preset</button>
          </div>
        </div>
        <div class="cut-grid" id="cutGrid">
          ${C.CUT_MODES.map((m) => {
            const on = st.enabledCuts.includes(m.id);
            return `
              <button type="button" class="cut-card ${on ? "enabled" : ""}" data-cut-id="${m.id}">
                <div class="cut-preview-box">
                  ${C.renderCutPreviewSVG(m.id, "terrace", "var(--surface-solid)", "rgba(255,255,255,0.5)")}
                  <span class="cut-check">${I.svg("check", 12)}</span>
                </div>
                <div class="cut-info">
                  <strong>${H.escapeHTML(m.name)}</strong>
                  <span>${H.escapeHTML(m.description)}</span>
                </div>
              </button>`;
          }).join("")}
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div><h2>Time-of-Day Pastel Sky Mood</h2><p>Let the sky adapt automatically to each visitor's local clock, or lock it to one mood.</p></div>
        </div>
        <div class="sky-grid">
          ${skyOptions.map((sk) => `
            <button type="button" class="sky-choice ${st.skyMood === sk.id ? "active" : ""}" data-sky-id="${sk.id}">
              <div class="sky-swatch" style="background:${sk.grad};"></div>
              <strong>${sk.name}</strong>
              <span>${sk.desc}</span>
            </button>
          `).join("")}
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div><h2>Search Starter Chips</h2><p>One-tap topic suggestions floating below the inline search bar before a visitor starts typing.</p></div>
        </div>
        <div class="chips-editor" id="starterChipsList">
          ${st.searchSuggestions.map((chip, idx) => `<span class="edit-chip">${H.escapeHTML(chip)} <button type="button" data-del-chip="${idx}" aria-label="Remove">×</button></span>`).join("")}
        </div>
        <div class="sub-row" style="max-width:360px;">
          <input type="text" id="newChipInput" placeholder="Add topic chip (e.g. R, Optimization)…" style="flex:1;" />
          <button type="button" class="btn btn-soft btn-sm" id="addChipBtn">Add Chip</button>
        </div>
      </div>
    `;

    const slider = document.getElementById("cardWidthSlider");
    slider.addEventListener("input", (e) => {
      st.cardWidth = Number(e.target.value);
      document.getElementById("widthValPill").textContent = `${st.cardWidth}px`;
      document.getElementById("widthLiveCardMount").innerHTML = renderLiveMiniCardHTML(sampleCard, st.cardWidth, st.enabledCuts[0] || "story-matched");
      updateDirtyUI();
    });
    document.getElementById("resetWidthBtn").addEventListener("click", () => {
      st.cardWidth = 245;
      renderAppearanceView();
    });

    studioMain.querySelectorAll("[data-cut-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-cut-id");
        const exists = st.enabledCuts.includes(id);
        if (exists) {
          if (st.enabledCuts.length <= 1) { toast("Keep at least 1 dramatic cut active", "err"); return; }
          st.enabledCuts = st.enabledCuts.filter((x) => x !== id);
        } else {
          st.enabledCuts.push(id);
        }
        renderAppearanceView();
      });
    });
    document.getElementById("cutsAllBtn").addEventListener("click", () => {
      st.enabledCuts = C.CUT_MODES.map((m) => m.id);
      renderAppearanceView();
    });
    document.getElementById("cutsCalmBtn").addEventListener("click", () => {
      st.enabledCuts = ["story-matched", "ribbon-swell", "cathedral-scoop", "crescent-eclipse", "terrace-horizon"];
      renderAppearanceView();
    });

    studioMain.querySelectorAll("[data-sky-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        st.skyMood = btn.getAttribute("data-sky-id");
        renderAppearanceView();
      });
    });

    studioMain.querySelectorAll("[data-del-chip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        st.searchSuggestions.splice(Number(btn.getAttribute("data-del-chip")), 1);
        renderAppearanceView();
      });
    });
    const addChip = () => {
      const inp = document.getElementById("newChipInput");
      const val = inp.value.trim();
      if (!val) return;
      if (!st.searchSuggestions.includes(val)) st.searchSuggestions.push(val);
      renderAppearanceView();
    };
    document.getElementById("addChipBtn").addEventListener("click", addChip);
    document.getElementById("newChipInput").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addChip(); } });
  }

  // ------------------------ 6. CHANGES & PUBLISH VIEW ------------------------
  function renderPublishView() {
    const cs = computeChangeset();
    const totalChanges = cs.files.length + cs.deletions.length;
    viewTitle.textContent = "Changes & Publish";
    viewSub.textContent = mode === "github"
      ? `Atomic single commit to ${ghConfig.owner}/${ghConfig.repo} (${ghConfig.branch}) -> GitHub Actions deploys automatically.`
      : mode === "local"
        ? "Writes real .md, .json & images into your local content/ folder and rebuilds dist/ immediately."
        : "Browser Sandbox mode — download a backup or sign in with GitHub to publish directly.";

    const allDiffItems = [
      ...cs.files.map((f) => ({ path: f.path, type: f.changeType || "mod", content: f.encoding === "base64" ? `[Binary Image · ${Math.round(f.content.length * 0.75 / 1024)} KB]` : f.content })),
      ...cs.deletions.map((p) => ({ path: p, type: "del", content: "(This file will be deleted on publish)" }))
    ];

    if (inspectingDiffPath && !allDiffItems.some((d) => d.path === inspectingDiffPath)) {
      inspectingDiffPath = null;
    }
    const inspected = allDiffItems.find((d) => d.path === inspectingDiffPath) || allDiffItems[0] || null;

    studioMain.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div>
            <h2>${totalChanges ? `${totalChanges} Pending File ${totalChanges === 1 ? "Change" : "Changes"}` : "All Changes Published"}</h2>
            <p>${totalChanges ? "Review your generated Markdown & JSON files below before publishing." : "Your studio matches your repository cleanly."}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${totalChanges ? `<button type="button" class="btn btn-soft btn-sm" id="discardAllBtn">Discard Changes</button>` : ""}
            ${mode !== "sandbox" ? `<button type="button" class="btn btn-primary" id="runPublishNowBtn" ${totalChanges === 0 ? "disabled" : ""}>${I.svg("cloud", 15)} ${mode === "github" ? "Publish to GitHub" : "Save to Local Repo"}</button>` : `<button type="button" class="btn btn-primary" id="switchToGhBtn">${I.svg("github", 15)} Connect GitHub to Publish</button>`}
          </div>
        </div>

        ${mode === "github" ? `
          <label class="field" style="max-width:520px;">
            <span>Git Commit Message</span>
            <input type="text" id="commitMsgInput" value="Update portfolio via Pastel Studio" />
          </label>` : ""}

        ${allDiffItems.length ? `
          <div class="item-list" style="margin-bottom:14px;">
            ${allDiffItems.map((d) => `
              <div class="diff-row" style="cursor:pointer;${inspected && inspected.path === d.path ? "border-color:var(--rose);" : ""}" data-inspect-path="${H.escapeHTML(d.path)}">
                <code>${H.escapeHTML(d.path)}</code>
                <span class="diff-badge ${d.type}">${d.type === "add" ? "Added" : d.type === "del" ? "Deleted" : "Modified"}</span>
              </div>
            `).join("")}
          </div>
          ${inspected ? `
            <div>
              <div style="font-size:11.5px;font-weight:600;color:var(--ink-faint);margin-bottom:6px;">Generated File Preview: <code>${H.escapeHTML(inspected.path)}</code></div>
              <pre class="md-code-box" style="min-height:180px;max-height:320px;">${H.escapeHTML(inspected.content)}</pre>
            </div>` : ""}
        ` : `<div style="padding:20px 0;color:var(--ink-faint);font-size:13.5px;">No unpublished changes yet. Edit any card, section, profile field, or cut setting to see the live Markdown diff here.</div>`}
      </div>

      <div class="panel">
        <div class="panel-head">
          <div><h2>Backup &amp; Portability</h2><p>Export a complete JSON snapshot of your site anytime, or import a backup.</p></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-soft" id="exportJsonBtn">${I.svg("download", 14)} Download Full JSON Backup</button>
          <label class="btn btn-soft" style="cursor:pointer;">
            ${I.svg("upload", 14)} Import JSON Backup
            <input type="file" id="importJsonFile" accept="application/json" style="display:none;" />
          </label>
        </div>
      </div>
    `;

    studioMain.querySelectorAll("[data-inspect-path]").forEach((row) => {
      row.addEventListener("click", () => {
        inspectingDiffPath = row.getAttribute("data-inspect-path");
        renderPublishView();
      });
    });

    const runBtn = document.getElementById("runPublishNowBtn");
    if (runBtn) runBtn.addEventListener("click", executePublish);

    const switchBtn = document.getElementById("switchToGhBtn");
    if (switchBtn) switchBtn.addEventListener("click", () => { studioShell.style.display = "none"; authGate.style.display = "flex"; });

    const discBtn = document.getElementById("discardAllBtn");
    if (discBtn) discBtn.addEventListener("click", async () => {
      if (!confirm("Discard all unsaved edits and reload from repository?")) return;
      try {
        const fresh = mode === "github" ? (await SYNC.loadFromGitHub(ghConfig)).data : mode === "local" ? await SYNC.loadLocalData() : await SYNC.loadSandboxData();
        state = normalizeState(fresh);
        previewUrlMap.clear();
        setBaselineFromCurrentState();
        renderSidebar(); renderCurrentView();
        toast("Reloaded clean repository state", "ok");
      } catch (err) {
        toast(`Reload failed: ${err.message}`, "err");
      }
    });

    document.getElementById("exportJsonBtn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `pastel-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast("Downloaded full site backup JSON", "ok");
    });

    document.getElementById("importJsonFile").addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed.categories || !parsed.profile) throw new Error("Missing profile/categories");
          state = normalizeState(parsed);
          renderSidebar(); renderPublishView();
          toast("Backup imported into draft — review & publish!", "ok");
        } catch (err) {
          toast(`Invalid backup JSON: ${err.message}`, "err");
        }
      };
      reader.readAsText(f);
    });
  }

  async function executePublish() {
    const cs = computeChangeset();
    if (cs.files.length + cs.deletions.length === 0) return;

    const btn = document.getElementById("runPublishNowBtn");
    if (btn) { btn.disabled = true; btn.textContent = mode === "github" ? "Committing to GitHub…" : "Writing files…"; }
    publishBtn.disabled = true;

    try {
      if (mode === "local") {
        const res = await SYNC.publishToLocal(cs);
        state = normalizeState(res.data);
        previewUrlMap.clear();
        setBaselineFromCurrentState();
        toast(`Saved ${res.written} files, removed ${res.deleted}, and rebuilt dist/!`, "ok");
        renderSidebar();
        renderCurrentView();
      } else if (mode === "github") {
        const msgInput = document.getElementById("commitMsgInput");
        const msg = (msgInput && msgInput.value.trim()) || "Update portfolio via Pastel Studio";
        await SYNC.publishToGitHub(ghConfig, cs, msg);
        setBaselineFromCurrentState();
        toast("Committed cleanly to GitHub! GitHub Actions is rebuilding your live site…", "ok");
        renderSidebar();
        renderCurrentView();
        startWorkflowPoller();
      }
    } catch (err) {
      toast(`Publish failed: ${err.message}`, "err");
    } finally {
      publishBtn.disabled = false;
      if (btn) btn.disabled = false;
    }
  }

  function startWorkflowPoller() {
    if (mode !== "github" || !ghConfig) return;
    if (deployPollTimer) clearInterval(deployPollTimer);
    let ticks = 0;

    const check = async () => {
      ticks++;
      const run = await SYNC.getLatestWorkflowRun(ghConfig);
      if (!run) return;
      deployPill.style.display = "inline-flex";
      if (run.status === "completed") {
        deployPill.className = `deploy-pill ${run.conclusion === "success" ? "done" : ""}`;
        deployPill.innerHTML = run.conclusion === "success"
          ? `${I.svg("check", 12)} Published Live ✓`
          : `Build ${H.escapeHTML(run.conclusion || "ended")}`;
        clearInterval(deployPollTimer);
      } else {
        deployPill.className = "deploy-pill";
        deployPill.innerHTML = `${I.svg("refresh", 12)} GitHub Actions: ${H.escapeHTML(run.status.replace("_", " "))}…`;
      }
      if (ticks > 30) clearInterval(deployPollTimer);
    };

    deployPill.style.display = "inline-flex";
    deployPill.className = "deploy-pill";
    deployPill.innerHTML = `${I.svg("refresh", 12)} Triggering deploy…`;
    setTimeout(check, 2500);
    deployPollTimer = setInterval(check, 5000);
  }

  // ======================== IMAGE UPLOAD HELPER ========================
  function queueImageUpload(file, prefix, onDone) {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const commaIdx = dataUrl.indexOf(",");
      const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
      const extMatch = (file.name || "").match(/\.(png|jpe?g|webp|gif|svg)$/i);
      const ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
      const cleanName = `${MD.slugify(prefix)}-${Date.now().toString(36).slice(-4)}.${ext}`;
      const publicPath = `images/${cleanName}`;
      const repoPath = `public/images/${cleanName}`;
      pendingUploads.push({ repoPath, publicPath, base64, dataUrl });
      previewUrlMap.set(publicPath, dataUrl);
      onDone(publicPath, dataUrl);
    };
    reader.readAsDataURL(file);
  }

  // ======================== LIVE SPLIT CARD EDITOR ========================
  function renderLiveMiniCardHTML(item, cardW = 245, cutModeId = null) {
    const artH = Math.round(cardW * 0.71);
    const activeCut = cutModeId || (state && state.settings.enabledCuts[0]) || "story-matched";
    const visual = item.image
      ? `<img src="${H.escapeHTML(resolvePreviewSrc(item.image))}" alt="" />`
      : ART.render(item.artKey || "reflect-edtech");
    const cutSvg = C.renderCutPreviewSVG(activeCut, item.storyCut || "terrace", "#ffffff", "rgba(255,255,255,0.5)");
    const linksHTML = (item.links || []).slice(0, 4).map((l) => `<span class="lp-ico" title="${H.escapeHTML(l.label)}">${I.svg(l.type || "external", 12)}</span>`).join("");

    return `
      <div class="lp-card" style="--lp-w:${cardW}px;--lp-art-h:${artH}px;">
        <div class="lp-media">
          ${visual}
          ${cutSvg}
          <div class="lp-pills">
            ${item.status ? `<span class="lp-pill">• ${H.escapeHTML(item.status)}</span>` : "<span></span>"}
            ${item.isPrivate ? `<span class="lp-pill priv">${I.svg("private", 10)} Private</span>` : ""}
          </div>
        </div>
        <div class="lp-body">
          <div class="lp-meta">
            <span>${H.escapeHTML(item.categoryLabel || "Category")}</span>
            <span class="yr">${H.escapeHTML(item.year || "")}</span>
          </div>
          <div class="lp-title">${H.escapeHTML(item.title || "Untitled Card")}</div>
          <div class="lp-sum">${H.escapeHTML(item.summary || "Write a crisp 1–2 sentence summary…")}</div>
          <div class="lp-foot">
            <div class="lp-icons">${linksHTML}</div>
            <span style="font-size:11px;font-weight:600;color:#567091;">Explore →</span>
          </div>
        </div>
      </div>`;
  }

  function openCardEditor(secId, cardIndex) {
    const cat = state.categories.find((c) => c.id === secId);
    if (!cat) return;
    const isNew = cardIndex === null;
    const source = isNew
      ? {
          id: "",
          title: "",
          categoryLabel: cat.title,
          status: (cat.filterOptions && cat.filterOptions[1]) || "",
          isPrivate: false,
          year: String(new Date().getFullYear()),
          artKey: "reflect-edtech",
          image: "",
          storyCut: "terrace",
          summary: "",
          description: "",
          highlights: [],
          tags: [],
          links: []
        }
      : JSON.parse(JSON.stringify(cat.items[cardIndex]));

    editorCtx = {
      secId,
      cardIndex,
      isNew,
      draft: source,
      showMd: false,
      coverMode: source.image ? "image" : "art",
      artFilter: ""
    };

    document.getElementById("ceKicker").textContent = `${cat.title} · ${isNew ? "New Markdown Card" : "Edit Card"}`;
    document.getElementById("ceHeading").textContent = isNew ? "Create New Card" : source.title;
    document.getElementById("ceDeleteBtn").style.display = isNew ? "none" : "inline-flex";
    document.getElementById("ceToggleMdBtn").textContent = "View Markdown";

    renderCardEditorForm();
    renderCardEditorPreview();
    cardEditorBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeCardEditor() {
    cardEditorBackdrop.classList.remove("open");
    document.body.style.overflow = "";
    editorCtx = null;
  }

  function renderCardEditorPreview() {
    if (!editorCtx) return;
    const d = editorCtx.draft;
    const col = document.getElementById("cePreviewCol");
    col.innerHTML = `
      <span class="live-preview-label">Live Card Preview (${state.settings.cardWidth}px)</span>
      ${renderLiveMiniCardHTML(d, Math.min(265, state.settings.cardWidth))}
      <div style="font-size:11.5px;color:var(--ink-faint);text-align:center;max-width:250px;line-height:1.5;">
        Updates live as you type. Paste any link URL to auto-detect its icon.
      </div>
    `;
  }

  function renderCardEditorForm() {
    if (!editorCtx) return;
    const { draft: d, secId, showMd, coverMode, artFilter } = editorCtx;
    const cat = state.categories.find((c) => c.id === secId);
    const col = document.getElementById("ceFormCol");

    if (showMd) {
      const previewMd = MD.serializeCardMarkdown({ ...d, id: d.id || MD.slugify(d.title || "new-card") });
      col.innerHTML = `
        <div style="font-size:12px;color:var(--ink-muted);margin-bottom:8px;">
          Exact file generated for <code>content/${H.escapeHTML(cat.folder)}/${H.escapeHTML(MD.slugify(d.id || d.title || "new-card"))}.md</code>:
        </div>
        <pre class="md-code-box">${H.escapeHTML(previewMd)}</pre>
      `;
      return;
    }

    const statusList = (cat && cat.filterOptions ? cat.filterOptions.filter((x) => x !== "All") : []);
    const filteredArts = (ART.ART_CATALOG || []).filter((a) => !artFilter || `${a.key} ${a.label}`.toLowerCase().includes(artFilter.toLowerCase()));

    col.innerHTML = `
      <label class="field">
        <span>Card Title *</span>
        <input type="text" id="ceTitle" value="${H.escapeHTML(d.title)}" placeholder="e.g. Reflect — Reflective Learning Web App" />
      </label>

      <div class="field-grid-3">
        <label class="field">
          <span>Category Subtitle</span>
          <input type="text" id="ceCatLbl" value="${H.escapeHTML(d.categoryLabel)}" placeholder="e.g. Macalester College" />
        </label>
        <label class="field">
          <span>Status / Badge</span>
          <input type="text" id="ceStatus" list="ceStatusList" value="${H.escapeHTML(d.status)}" placeholder="Working, Complete…" />
          <datalist id="ceStatusList">${statusList.map((s) => `<option value="${H.escapeHTML(s)}"></option>`).join("")}</datalist>
        </label>
        <label class="field">
          <span>Year / Term</span>
          <input type="text" id="ceYear" value="${H.escapeHTML(d.year)}" placeholder="2025 – Present" />
        </label>
      </div>

      <label class="check-row">
        <input type="checkbox" id="cePrivate" ${d.isPrivate ? "checked" : ""} />
        <span><strong>Private / Proprietary Web App</strong> <small>(shows dark lock badge &amp; overview notice)</small></span>
      </label>

      <div class="field">
        <span>Cover Artwork or Custom Photo</span>
        <div class="seg-tabs">
          <button type="button" class="${coverMode === "art" ? "active" : ""}" id="ceTabArt">Bespoke Pastel Scene (41)</button>
          <button type="button" class="${coverMode === "image" ? "active" : ""}" id="ceTabImg">Custom Image (Upload / URL)</button>
        </div>

        ${coverMode === "art" ? `
          <input type="search" id="ceArtSearch" placeholder="Search 41 pastel scenes (e.g. EEG, Macalester, data, bonsai)…" value="${H.escapeHTML(artFilter)}" style="margin-bottom:8px;" />
          <div class="art-picker-grid" id="ceArtGrid">
            ${filteredArts.map((a) => `
              <button type="button" class="art-opt ${d.artKey === a.key ? "selected" : ""}" data-pick-art="${a.key}" title="${H.escapeHTML(a.label)}">
                ${ART.render(a.key)}
                <span>${H.escapeHTML(a.label)}</span>
              </button>
            `).join("")}
          </div>
        ` : `
          <label class="upload-zone" style="display:block;">
            ${I.svg("upload", 20)}
            <strong>Click to upload a cover image (JPG / PNG / WebP)</strong>
            <span>Commits cleanly to <code>public/images/</code> when you publish</span>
            <input type="file" id="ceImgFile" accept="image/*" style="display:none;" />
          </label>
          <input type="text" id="ceImgUrl" value="${H.escapeHTML(d.image)}" placeholder="Or paste image URL (https://... or images/photo.jpg)" />
        `}
      </div>

      <label class="field">
        <span>Card Front Summary <small>(1–2 crisp sentences shown on card face)</small></span>
        <textarea id="ceSummary" rows="2">${H.escapeHTML(d.summary)}</textarea>
      </label>

      <label class="field">
        <span>Full Description <small>(Shown inside card modal · supports **bold**, *italic*, \`code\`, [links](url))</small></span>
        <textarea id="ceDesc" rows="4">${H.escapeHTML(d.description)}</textarea>
      </label>

      <div class="field">
        <span>Tags <small>(press Enter or comma to add)</small></span>
        <div class="chips-editor" id="ceTagsWrap">
          ${(d.tags || []).map((t, i) => `<span class="edit-chip">${H.escapeHTML(t)} <button type="button" data-del-tag="${i}">×</button></span>`).join("")}
        </div>
        <input type="text" id="ceTagInput" placeholder="Add tag (e.g. Data Science, Java, EEG)…" />
      </div>

      <div class="field">
        <span>
          <span>Key Highlights (Bullet List)</span>
          <button type="button" class="btn btn-soft btn-sm" id="ceAddHlBtn">${I.svg("plus", 12)} Add Bullet</button>
        </span>
        <div id="ceHlList">
          ${(d.highlights || []).map((h, i) => `
            <div class="sub-row">
              <input type="text" data-ce-hl="${i}" value="${H.escapeHTML(h)}" style="flex:1;" />
              <button type="button" class="icon-btn" data-ce-hl-del="${i}" style="color:var(--danger);">${I.svg("trash", 13)}</button>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="field">
        <span>
          <span>External Links (Smart Auto-Icon Detection)</span>
          <button type="button" class="btn btn-soft btn-sm" id="ceAddLinkBtn">${I.svg("plus", 12)} Add Link</button>
        </span>
        <div id="ceLinkList">
          ${(d.links || []).map((l, i) => `
            <div class="sub-row">
              <span class="link-ico-preview" data-cl-ico="${i}">${I.svg(l.type || "external", 14)}</span>
              <input type="url" data-cl-url="${i}" value="${H.escapeHTML(l.url)}" placeholder="Paste URL (GitHub, DOI, Slides, Web App…)" style="flex:1.4;" />
              <input type="text" data-cl-lbl="${i}" value="${H.escapeHTML(l.label)}" placeholder="Label" style="flex:0.85;" />
              <select data-cl-type="${i}" style="width:104px;">
                ${I.LINK_ICON_CHOICES.map((ic) => `<option value="${ic}" ${l.type === ic ? "selected" : ""}>${ic}</option>`).join("")}
              </select>
              <button type="button" class="icon-btn" data-cl-del="${i}" style="color:var(--danger);">${I.svg("trash", 13)}</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    // Bind live inputs -> preview
    const live = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", () => { fn(el.value); renderCardEditorPreview(); });
    };
    live("ceTitle", (v) => { d.title = v; document.getElementById("ceHeading").textContent = v || "Untitled Card"; });
    live("ceCatLbl", (v) => { d.categoryLabel = v; });
    live("ceStatus", (v) => { d.status = v; });
    live("ceYear", (v) => { d.year = v; });
    live("ceSummary", (v) => { d.summary = v; });
    live("ceDesc", (v) => { d.description = v; });
    document.getElementById("cePrivate").addEventListener("change", (e) => { d.isPrivate = e.target.checked; renderCardEditorPreview(); });

    // Cover Mode Switch
    document.getElementById("ceTabArt").addEventListener("click", () => {
      editorCtx.coverMode = "art";
      d.image = "";
      renderCardEditorForm();
      renderCardEditorPreview();
    });
    document.getElementById("ceTabImg").addEventListener("click", () => {
      editorCtx.coverMode = "image";
      renderCardEditorForm();
      renderCardEditorPreview();
    });

    if (coverMode === "art") {
      document.getElementById("ceArtSearch").addEventListener("input", (e) => {
        editorCtx.artFilter = e.target.value;
        renderCardEditorForm();
        const s = document.getElementById("ceArtSearch");
        if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); }
      });
      col.querySelectorAll("[data-pick-art]").forEach((btn) => {
        btn.addEventListener("click", () => {
          d.artKey = btn.getAttribute("data-pick-art");
          d.image = "";
          col.querySelectorAll("[data-pick-art]").forEach((b) => b.classList.toggle("selected", b === btn));
          renderCardEditorPreview();
        });
      });
    } else {
      live("ceImgUrl", (v) => { d.image = v.trim(); });
      document.getElementById("ceImgFile").addEventListener("change", (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        queueImageUpload(f, d.title || "card", (publicPath) => {
          d.image = publicPath;
          const u = document.getElementById("ceImgUrl");
          if (u) u.value = publicPath;
          renderCardEditorPreview();
          toast("Cover image staged for publish!", "ok");
        });
      });
    }

    // Tags
    col.querySelectorAll("[data-del-tag]").forEach((btn) => btn.addEventListener("click", () => {
      d.tags.splice(Number(btn.getAttribute("data-del-tag")), 1);
      renderCardEditorForm();
    }));
    const tagInp = document.getElementById("ceTagInput");
    tagInp.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        const val = tagInp.value.replace(/,/g, "").trim();
        if (val && !d.tags.includes(val)) d.tags.push(val);
        renderCardEditorForm();
        document.getElementById("ceTagInput").focus();
      }
    });

    // Highlights
    document.getElementById("ceAddHlBtn").addEventListener("click", () => { d.highlights.push(""); renderCardEditorForm(); });
    col.querySelectorAll("[data-ce-hl]").forEach((el) => el.addEventListener("input", () => { d.highlights[el.getAttribute("data-ce-hl")] = el.value; }));
    col.querySelectorAll("[data-ce-hl-del]").forEach((el) => el.addEventListener("click", () => { d.highlights.splice(Number(el.getAttribute("data-ce-hl-del")), 1); renderCardEditorForm(); }));

    // Smart Auto-Icon External Links
    document.getElementById("ceAddLinkBtn").addEventListener("click", () => { d.links.push({ type: "external", label: "", url: "" }); renderCardEditorForm(); renderCardEditorPreview(); });
    col.querySelectorAll("[data-cl-url]").forEach((el) => el.addEventListener("input", () => {
      const i = Number(el.getAttribute("data-cl-url"));
      d.links[i].url = el.value;
      const meta = I.detectLinkMeta(el.value);
      d.links[i].type = meta.type;
      const sel = col.querySelector(`[data-cl-type="${i}"]`);
      const ico = col.querySelector(`[data-cl-ico="${i}"]`);
      const lbl = col.querySelector(`[data-cl-lbl="${i}"]`);
      if (sel) sel.value = meta.type;
      if (ico) ico.innerHTML = I.svg(meta.type, 14);
      if (lbl && !lbl.value.trim()) { lbl.value = meta.label; d.links[i].label = meta.label; }
      renderCardEditorPreview();
    }));
    col.querySelectorAll("[data-cl-lbl]").forEach((el) => el.addEventListener("input", () => { d.links[el.getAttribute("data-cl-lbl")].label = el.value; renderCardEditorPreview(); }));
    col.querySelectorAll("[data-cl-type]").forEach((el) => el.addEventListener("change", () => {
      const i = Number(el.getAttribute("data-cl-type"));
      d.links[i].type = el.value;
      col.querySelector(`[data-cl-ico="${i}"]`).innerHTML = I.svg(el.value, 14);
      renderCardEditorPreview();
    }));
    col.querySelectorAll("[data-cl-del]").forEach((el) => el.addEventListener("click", () => { d.links.splice(Number(el.getAttribute("data-cl-del")), 1); renderCardEditorForm(); renderCardEditorPreview(); }));
  }

  document.getElementById("ceToggleMdBtn").addEventListener("click", () => {
    if (!editorCtx) return;
    editorCtx.showMd = !editorCtx.showMd;
    document.getElementById("ceToggleMdBtn").textContent = editorCtx.showMd ? "Back to Form" : "View Markdown";
    renderCardEditorForm();
  });
  document.getElementById("ceCloseBtn").addEventListener("click", closeCardEditor);
  document.getElementById("ceCancelBtn").addEventListener("click", closeCardEditor);
  cardEditorBackdrop.addEventListener("click", (e) => { if (e.target === cardEditorBackdrop) closeCardEditor(); });

  document.getElementById("ceDeleteBtn").addEventListener("click", () => {
    if (!editorCtx || editorCtx.isNew) return;
    const cat = state.categories.find((c) => c.id === editorCtx.secId);
    if (!confirm(`Delete "${editorCtx.draft.title}"?`)) return;
    cat.items.splice(editorCtx.cardIndex, 1);
    const sId = editorCtx.secId;
    closeCardEditor();
    renderSidebar();
    renderSectionView(sId);
    toast("Card deleted from draft", "ok");
  });

  document.getElementById("ceSaveBtn").addEventListener("click", () => {
    if (!editorCtx) return;
    const d = editorCtx.draft;
    if (!d.title.trim()) { toast("Please enter a card title", "err"); return; }
    if (!d.id) d.id = `${MD.slugify(d.title)}-${Date.now().toString(36).slice(-3)}`;
    d.highlights = (d.highlights || []).map((x) => x.trim()).filter(Boolean);
    d.links = (d.links || []).filter((l) => l.url && l.url.trim()).map((l) => ({
      type: l.type || I.detectLinkMeta(l.url).type,
      label: l.label.trim() || I.detectLinkMeta(l.url).label,
      url: l.url.trim()
    }));
    if (!d.summary.trim() && d.description.trim()) {
      d.summary = d.description.trim().split(/\n+/)[0].slice(0, 190);
    }

    const cat = state.categories.find((c) => c.id === editorCtx.secId);
    if (editorCtx.isNew) {
      cat.items.unshift(d);
    } else {
      cat.items[editorCtx.cardIndex] = d;
    }

    const sId = editorCtx.secId;
    closeCardEditor();
    renderSidebar();
    renderSectionView(sId);
    toast(`Saved "${d.title}" to draft`, "ok");
  });

  // ======================== SECTION & VOICE SIMPLE MODALS ========================
  function closeSimpleModal() {
    simpleModalBackdrop.classList.remove("open");
    document.body.style.overflow = "";
  }
  simpleModalBackdrop.addEventListener("click", (e) => { if (e.target === simpleModalBackdrop) closeSimpleModal(); });

  function openSectionModal(secIndex) {
    const isNew = secIndex === null;
    const sec = isNew
      ? { id: "", title: "", subtitle: "", icon: "sparkles", folder: "", enabled: true, filterOptions: [], items: [] }
      : JSON.parse(JSON.stringify(state.categories[secIndex]));
    let pickedIcon = sec.icon || "folderCode";

    simpleModalBox.innerHTML = `
      <h2>${isNew ? "Add New Portfolio Section" : `Edit Section: ${H.escapeHTML(sec.title)}`}</h2>
      <label class="field"><span>Section Title *</span><input type="text" id="smTitle" value="${H.escapeHTML(sec.title)}" placeholder="e.g. Honors & Awards" /></label>
      <label class="field"><span>Subtitle</span><input type="text" id="smSub" value="${H.escapeHTML(sec.subtitle)}" placeholder="Short calm description below section heading" /></label>
      <label class="field"><span>Filter Options <small>(comma-separated statuses, e.g. Working, Complete — leave empty for no filter)</small></span><input type="text" id="smFilters" value="${H.escapeHTML((sec.filterOptions || []).filter((x) => x !== "All").join(", "))}" /></label>
      <div class="field">
        <span>Section Icon</span>
        <div class="ico-picker-grid" id="smIcoGrid">
          ${I.SECTION_ICON_CHOICES.map((ch) => `<button type="button" class="ico-pick-btn ${pickedIcon === ch.key ? "active" : ""}" data-sm-ico="${ch.key}">${I.svg(ch.key, 14)} ${ch.label.split(" / ")[0]}</button>`).join("")}
        </div>
      </div>
      <label class="check-row"><input type="checkbox" id="smEnabled" ${sec.enabled ? "checked" : ""} /><span>Visible on public website</span></label>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:8px;flex-wrap:wrap;">
        ${!isNew ? `<button type="button" class="btn btn-danger-soft btn-sm" id="smDeleteBtn">Delete Section</button>` : "<span></span>"}
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-soft" id="smCancelBtn">Cancel</button>
          <button type="button" class="btn btn-primary" id="smSaveBtn">${isNew ? "Create Section" : "Save Section"}</button>
        </div>
      </div>
    `;

    simpleModalBox.querySelectorAll("[data-sm-ico]").forEach((b) => b.addEventListener("click", () => {
      pickedIcon = b.getAttribute("data-sm-ico");
      simpleModalBox.querySelectorAll("[data-sm-ico]").forEach((x) => x.classList.toggle("active", x === b));
    }));
    document.getElementById("smCancelBtn").addEventListener("click", closeSimpleModal);
    const delBtn = document.getElementById("smDeleteBtn");
    if (delBtn) delBtn.addEventListener("click", () => {
      if (!confirm(`Delete section "${sec.title}" and all ${sec.items.length} of its cards?`)) return;
      state.categories.splice(secIndex, 1);
      currentView = "overview";
      closeSimpleModal();
      renderSidebar();
      renderCurrentView();
      toast(`Deleted section "${sec.title}"`, "ok");
    });
    document.getElementById("smSaveBtn").addEventListener("click", () => {
      const title = document.getElementById("smTitle").value.trim();
      if (!title) { toast("Section title is required", "err"); return; }
      const subtitle = document.getElementById("smSub").value.trim();
      const rawFilters = document.getElementById("smFilters").value.split(",").map((s) => s.trim()).filter(Boolean);
      const filterOptions = rawFilters.length ? ["All", ...new Set(rawFilters)] : [];
      const enabled = document.getElementById("smEnabled").checked;

      if (isNew) {
        let slug = MD.slugify(title);
        while (state.categories.some((c) => c.id === slug)) slug += "-2";
        state.categories.push({ id: slug, folder: slug, title, subtitle, icon: pickedIcon, enabled, filterOptions, items: [] });
        currentView = `section:${slug}`;
        toast(`Created section "${title}"`, "ok");
      } else {
        Object.assign(state.categories[secIndex], { title, subtitle, icon: pickedIcon, enabled, filterOptions });
        toast(`Updated section "${title}"`, "ok");
      }
      closeSimpleModal();
      renderSidebar();
      renderCurrentView();
    });

    simpleModalBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function openVoiceModal(vIdx) {
    const isNew = vIdx === null;
    const v = isNew
      ? { id: `voice-${Date.now().toString(36)}`, quote: "", course: "", courseId: "", school: "Macalester College", term: "", artKey: "bonsai-tree", storyCut: "petal" }
      : JSON.parse(JSON.stringify(state.voices[vIdx]));
    const courseSec = state.categories.find((c) => c.id === state.settings.voicesSectionId) || state.categories.find((c) => c.id === "courses");
    const courseItems = courseSec ? courseSec.items : [];

    simpleModalBox.innerHTML = `
      <h2>${isNew ? "Add Student Quote" : "Edit Student Quote"}</h2>
      <label class="field"><span>Student Quote *</span><textarea id="vmQuote" rows="4" placeholder="Paste student evaluation quote…">${H.escapeHTML(v.quote)}</textarea></label>
      <div class="field-grid-2">
        <label class="field"><span>Course Label</span><input type="text" id="vmCourse" value="${H.escapeHTML(v.course)}" placeholder="COMP/STAT 112 · Intro to Data Science" /></label>
        <label class="field">
          <span>Link to Course Card</span>
          <select id="vmCourseId">
            <option value="">None</option>
            ${courseItems.map((it) => `<option value="${H.escapeHTML(it.id)}" ${v.courseId === it.id ? "selected" : ""}>${H.escapeHTML(it.title)}</option>`).join("")}
          </select>
        </label>
      </div>
      <div class="field-grid-2">
        <label class="field"><span>Institution</span><input type="text" id="vmSchool" value="${H.escapeHTML(v.school)}" /></label>
        <label class="field"><span>Term / Year</span><input type="text" id="vmTerm" value="${H.escapeHTML(v.term)}" placeholder="Fall 2024" /></label>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">
        <button type="button" class="btn btn-soft" id="vmCancel">Cancel</button>
        <button type="button" class="btn btn-primary" id="vmSave">${isNew ? "Add Quote" : "Save Quote"}</button>
      </div>
    `;

    document.getElementById("vmCancel").addEventListener("click", closeSimpleModal);
    document.getElementById("vmSave").addEventListener("click", () => {
      const quote = document.getElementById("vmQuote").value.trim();
      if (!quote) { toast("Quote text is required", "err"); return; }
      v.quote = quote;
      v.course = document.getElementById("vmCourse").value.trim() || "Course Evaluation";
      v.courseId = document.getElementById("vmCourseId").value;
      v.school = document.getElementById("vmSchool").value.trim();
      v.term = document.getElementById("vmTerm").value.trim();

      if (isNew) state.voices.unshift(v);
      else state.voices[vIdx] = v;
      closeSimpleModal();
      renderSidebar();
      renderVoicesView();
      toast("Student quote saved to draft", "ok");
    });

    simpleModalBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (simpleModalBackdrop.classList.contains("open")) closeSimpleModal();
      else if (cardEditorBackdrop.classList.contains("open")) closeCardEditor();
    }
  });

  bootGate();
})();
