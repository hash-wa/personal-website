// Browser-anywhere GitHub Contents/Trees API publisher + Local Dev Server bridge + Sandbox
window.StudioSync = (function () {
  const MD = window.MDCodec;
  const AUTH_KEY = "pastel_studio_gh_auth_v1";

  function encodeUTF8Base64(str) {
    const bytes = new TextEncoder().encode(String(str));
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function decodeUTF8Base64(b64) {
    const clean = String(b64 || "").replace(/\s+/g, "");
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  function detectDefaultRepoFromURL() {
    const host = location.hostname || "";
    const parts = location.pathname.split("/").filter(Boolean);
    if (host.endsWith(".github.io")) {
      const owner = host.replace(/\.github\.io$/, "");
      const repo = parts[0] && parts[0] !== "admin" ? parts[0] : `${owner}.github.io`;
      return { owner, repo, branch: "main" };
    }
    return { owner: "hash-wa", repo: "personal-website", branch: "main" };
  }

  function saveStoredAuth(cfg, remember) {
    try {
      localStorage.removeItem(AUTH_KEY);
      sessionStorage.removeItem(AUTH_KEY);
      const store = remember ? localStorage : sessionStorage;
      store.setItem(AUTH_KEY, JSON.stringify({ ...cfg, remember }));
    } catch (_) {}
  }

  function loadStoredAuth() {
    try {
      const raw = sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function clearStoredAuth() {
    try {
      localStorage.removeItem(AUTH_KEY);
      sessionStorage.removeItem(AUTH_KEY);
    } catch (_) {}
  }

  async function detectLocalServer() {
    if (location.hostname !== "127.0.0.1" && location.hostname !== "localhost") return null;
    try {
      const res = await fetch("/api/local-status", { cache: "no-store" });
      if (!res.ok) return null;
      const json = await res.json();
      return json && json.ok ? json : null;
    } catch (_) {
      return null;
    }
  }

  async function loadLocalData() {
    const res = await fetch("/api/local-load", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to read local content/");
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || "Local load error");
    return json.data;
  }

  async function loadSandboxData() {
    const res = await fetch(`../data.json?v=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error("Could not load ../data.json");
    return res.json();
  }

  async function ghRequest(cfg, endpoint, options = {}) {
    const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}${endpoint}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${cfg.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {})
      }
    });
    const text = await res.text();
    let body = null;
    try { body = text ? JSON.parse(text) : null; } catch (_) { body = { message: text }; }
    if (!res.ok) {
      const msg = (body && body.message) || `GitHub API error (${res.status})`;
      throw new Error(msg);
    }
    return body;
  }

  async function fetchBlobText(cfg, sha) {
    const blob = await ghRequest(cfg, `/git/blobs/${sha}`);
    return decodeUTF8Base64(blob.content);
  }

  // Load live content/ Markdown & JSON directly from GitHub repository
  async function loadFromGitHub(cfg) {
    // 1. Verify repository & branch access
    const repoInfo = await ghRequest(cfg, "");
    const branch = cfg.branch || repoInfo.default_branch || "main";
    const ref = await ghRequest(cfg, `/git/ref/heads/${encodeURIComponent(branch)}`);
    const commitSha = ref.object.sha;
    const commit = await ghRequest(cfg, `/git/commits/${commitSha}`);
    const treeResp = await ghRequest(cfg, `/git/trees/${commit.tree.sha}?recursive=1`);

    const contentBlobs = new Map();
    for (const node of treeResp.tree || []) {
      if (node.type === "blob" && node.path.startsWith("content/")) {
        contentBlobs.set(node.path, node.sha);
      }
    }

    const readText = async (p, fallback = "") => {
      const sha = contentBlobs.get(p);
      if (!sha) return fallback;
      return fetchBlobText(cfg, sha);
    };

    const [settingsTxt, sectionsTxt, voicesTxt, profileTxt] = await Promise.all([
      readText("content/settings.json", "{}"),
      readText("content/sections.json", "[]"),
      readText("content/voices.json", "[]"),
      readText("content/profile.md", "")
    ]);

    const settings = JSON.parse(settingsTxt || "{}");
    const sectionsMeta = JSON.parse(sectionsTxt || "[]");
    const voices = JSON.parse(voicesTxt || "[]");
    const profile = MD.parseProfileMarkdown(profileTxt);

    // Fetch all markdown files across all section folders in parallel batches
    const categories = [];
    for (const sec of sectionsMeta) {
      const folder = sec.folder || sec.id;
      const prefix = `content/${folder}/`;
      const mdPaths = [...contentBlobs.keys()]
        .filter((p) => p.startsWith(prefix) && p.toLowerCase().endsWith(".md") && !p.slice(prefix.length).includes("/"))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

      const items = await Promise.all(
        mdPaths.map(async (filePath, idx) => {
          const raw = await fetchBlobText(cfg, contentBlobs.get(filePath));
          const fname = filePath.slice(prefix.length);
          const baseId = fname.replace(/^\d+-/, "").replace(/\.md$/i, "");
          const card = MD.parseCardMarkdown(raw, { id: baseId, order: idx + 1 });
          card._file = filePath;
          return card;
        })
      );
      items.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      categories.push({
        id: sec.id,
        title: sec.title,
        subtitle: sec.subtitle || "",
        icon: sec.icon || "folderCode",
        folder,
        enabled: sec.enabled !== false,
        filterOptions: Array.isArray(sec.filterOptions) ? sec.filterOptions : [],
        items
      });
    }

    return {
      data: { settings, profile, categories, voices },
      repoInfo,
      branch,
      existingContentPaths: [...contentBlobs.keys()]
    };
  }

  // Convert full Studio state into exact content/ Markdown, JSON & uploaded image files
  function serializeStateToFiles(state, pendingUploads = [], baselineFilesMap = null) {
    const desired = new Map();

    // 1. settings.json
    desired.set("content/settings.json", {
      path: "content/settings.json",
      content: JSON.stringify(state.settings, null, 2) + "\n",
      encoding: "utf-8"
    });

    // 2. profile.md
    desired.set("content/profile.md", {
      path: "content/profile.md",
      content: MD.serializeProfileMarkdown(state.profile),
      encoding: "utf-8"
    });

    // 3. voices.json
    desired.set("content/voices.json", {
      path: "content/voices.json",
      content: JSON.stringify(state.voices, null, 2) + "\n",
      encoding: "utf-8"
    });

    // 4. sections.json & each section's content/<folder>/*.md
    const sectionsMeta = [];
    for (const cat of state.categories) {
      const folder = cat.folder || MD.slugify(cat.id || cat.title);
      sectionsMeta.push({
        id: cat.id,
        title: cat.title,
        subtitle: cat.subtitle || "",
        icon: cat.icon || "folderCode",
        folder,
        enabled: cat.enabled !== false,
        filterOptions: Array.isArray(cat.filterOptions) ? cat.filterOptions : []
      });

      const usedNames = new Set();
      (cat.items || []).forEach((item, idx) => {
        const order = idx + 1;
        const prefix = String(order).padStart(2, "0");
        let slug = MD.slugify(item.id || item.title);
        let filename = `${prefix}-${slug}.md`;
        let dup = 2;
        while (usedNames.has(filename)) {
          filename = `${prefix}-${slug}-${dup++}.md`;
        }
        usedNames.add(filename);
        const filePath = `content/${folder}/${filename}`;
        desired.set(filePath, {
          path: filePath,
          content: MD.serializeCardMarkdown({ ...item, order }),
          encoding: "utf-8"
        });
      });
    }

    desired.set("content/sections.json", {
      path: "content/sections.json",
      content: JSON.stringify(sectionsMeta, null, 2) + "\n",
      encoding: "utf-8"
    });

    // 5. Pending uploaded binary images -> public/images/<name>
    for (const up of pendingUploads) {
      desired.set(up.repoPath, {
        path: up.repoPath,
        content: up.base64,
        encoding: "base64"
      });
    }

    // Compute minimal diff vs baselineFilesMap (if provided)
    const files = [];
    const deletions = [];

    if (baselineFilesMap) {
      for (const [p, entry] of desired.entries()) {
        const prev = baselineFilesMap.get(p);
        if (!prev) {
          files.push({ ...entry, changeType: "add" });
        } else if (prev.content !== entry.content) {
          files.push({ ...entry, changeType: "mod" });
        }
      }
      for (const prevPath of baselineFilesMap.keys()) {
        if (prevPath.startsWith("content/") && !desired.has(prevPath)) {
          deletions.push(prevPath);
        }
      }
    } else {
      for (const entry of desired.values()) {
        files.push({ ...entry, changeType: "mod" });
      }
    }

    return { desired, files, deletions };
  }

  async function publishToLocal(changeset) {
    const res = await fetch("/api/local-publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        files: changeset.files.map(({ path, content, encoding }) => ({ path, content, encoding })),
        deletions: changeset.deletions
      })
    });
    const json = await res.json();
    if (!res.ok || !json.ok) throw new Error(json.error || "Local publish failed");
    return json;
  }

  // Atomic multi-file commit via GitHub Git Data API (single commit triggers 1 GitHub Actions deploy!)
  async function publishToGitHub(cfg, changeset, commitMessage = "Update portfolio via Pastel Studio") {
    const branch = cfg.branch || "main";
    const ref = await ghRequest(cfg, `/git/ref/heads/${encodeURIComponent(branch)}`);
    const parentSha = ref.object.sha;
    const parentCommit = await ghRequest(cfg, `/git/commits/${parentSha}`);
    const baseTreeSha = parentCommit.tree.sha;

    const treeEntries = [];

    // Create blobs for each added/modified file
    for (const f of changeset.files) {
      const blobResp = await ghRequest(cfg, "/git/blobs", {
        method: "POST",
        body: JSON.stringify({
          content: f.encoding === "base64" ? f.content : encodeUTF8Base64(f.content),
          encoding: "base64"
        })
      });
      treeEntries.push({
        path: f.path,
        mode: "100644",
        type: "blob",
        sha: blobResp.sha
      });
    }

    // Mark deleted content/*.md files with sha: null
    for (const delPath of changeset.deletions) {
      treeEntries.push({
        path: delPath,
        mode: "100644",
        type: "blob",
        sha: null
      });
    }

    if (!treeEntries.length) {
      return { ok: true, skipped: true };
    }

    const newTree = await ghRequest(cfg, "/git/trees", {
      method: "POST",
      body: JSON.stringify({ base_tree: baseTreeSha, tree: treeEntries })
    });

    const newCommit = await ghRequest(cfg, "/git/commits", {
      method: "POST",
      body: JSON.stringify({
        message: commitMessage,
        tree: newTree.sha,
        parents: [parentSha]
      })
    });

    await ghRequest(cfg, `/git/refs/heads/${encodeURIComponent(branch)}`, {
      method: "PATCH",
      body: JSON.stringify({ sha: newCommit.sha, force: false })
    });

    return { ok: true, commitSha: newCommit.sha, htmlUrl: newCommit.html_url };
  }

  async function getLatestWorkflowRun(cfg) {
    try {
      const resp = await ghRequest(cfg, "/actions/runs?per_page=1");
      const run = resp.workflow_runs && resp.workflow_runs[0];
      if (!run) return null;
      return {
        id: run.id,
        status: run.status,         // queued | in_progress | completed
        conclusion: run.conclusion, // success | failure | null
        htmlUrl: run.html_url,
        updatedAt: run.updated_at
      };
    } catch (_) {
      return null;
    }
  }

  return {
    detectDefaultRepoFromURL,
    saveStoredAuth,
    loadStoredAuth,
    clearStoredAuth,
    detectLocalServer,
    loadLocalData,
    loadSandboxData,
    loadFromGitHub,
    serializeStateToFiles,
    publishToLocal,
    publishToGitHub,
    getLatestWorkflowRun
  };
})();
