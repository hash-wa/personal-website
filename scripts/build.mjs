#!/usr/bin/env node
// Zero-dependency static site builder: reads content/*.md & *.json -> emits dist/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const MD = require("../src/shared/md-codec.js");

const ROOT = path.resolve(process.cwd());
const CONTENT_DIR = path.join(ROOT, "content");
const SRC_DIR = path.join(ROOT, "src");
const PUBLIC_DIR = path.join(ROOT, "public");
const DIST_DIR = path.join(ROOT, "dist");

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function readJSON(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export function buildSite() {
  const t0 = Date.now();
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  // 1. Load settings, profile, voices, and sections metadata
  const settings = readJSON(path.join(CONTENT_DIR, "settings.json"), {
    siteTitle: "Personal Website",
    cardWidth: 245,
    skyMood: "auto",
    showVoices: true,
    voicesSectionId: "courses",
    enabledCuts: ["story-matched", "origami-cascade", "ribbon-swell", "torn-atelier", "cathedral-scoop", "alpine-canyon", "stepped-gallery", "crescent-eclipse", "tidal-crest", "crystalline-shard", "curtain-drape", "terrace-horizon"],
    searchSuggestions: [],
    github: { owner: "", repo: "", branch: "main" }
  });

  const profileMd = fs.existsSync(path.join(CONTENT_DIR, "profile.md"))
    ? fs.readFileSync(path.join(CONTENT_DIR, "profile.md"), "utf8")
    : "";
  const profile = MD.parseProfileMarkdown(profileMd);

  const voices = readJSON(path.join(CONTENT_DIR, "voices.json"), []);
  const sectionsMeta = readJSON(path.join(CONTENT_DIR, "sections.json"), []);

  // 2. Parse Markdown cards inside each section folder
  let totalCards = 0;
  const categories = sectionsMeta.map((sec) => {
    const folderName = sec.folder || sec.id;
    const folderPath = path.join(CONTENT_DIR, folderName);
    const items = [];

    if (fs.existsSync(folderPath)) {
      const files = fs
        .readdirSync(folderPath)
        .filter((f) => f.toLowerCase().endsWith(".md"))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

      files.forEach((filename, idx) => {
        const raw = fs.readFileSync(path.join(folderPath, filename), "utf8");
        const baseId = filename.replace(/^\d+-/, "").replace(/\.md$/i, "");
        const card = MD.parseCardMarkdown(raw, { id: baseId, order: idx + 1 });
        card._file = `content/${folderName}/${filename}`;
        items.push(card);
        totalCards++;
      });

      items.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    }

    return {
      id: sec.id,
      title: sec.title,
      subtitle: sec.subtitle || "",
      icon: sec.icon || "folderCode",
      folder: folderName,
      enabled: sec.enabled !== false,
      filterOptions: Array.isArray(sec.filterOptions) ? sec.filterOptions : [],
      items
    };
  });

  const payload = {
    generatedAt: new Date().toISOString(),
    settings,
    profile,
    categories,
    voices
  };

  // 3. Emit dist/data.json
  fs.writeFileSync(path.join(DIST_DIR, "data.json"), JSON.stringify(payload, null, 2), "utf8");

  // 4. Emit public visitor page dist/index.html (with dynamic <title>)
  const publicHtmlPath = path.join(SRC_DIR, "public", "index.html");
  if (fs.existsSync(publicHtmlPath)) {
    let html = fs.readFileSync(publicHtmlPath, "utf8");
    const safeTitle = String(settings.siteTitle || `${profile.name} · Personal Website`)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
    fs.writeFileSync(path.join(DIST_DIR, "index.html"), html, "utf8");
  }

  // 5. Copy shared modules, admin CMS app, and public images into dist/
  copyDir(path.join(SRC_DIR, "shared"), path.join(DIST_DIR, "shared"));
  copyDir(path.join(SRC_DIR, "admin"), path.join(DIST_DIR, "admin"));
  copyDir(path.join(PUBLIC_DIR, "images"), path.join(DIST_DIR, "images"));

  // Ensure GitHub Pages serves everything cleanly without Jekyll interference
  fs.writeFileSync(path.join(DIST_DIR, ".nojekyll"), "", "utf8");

  const ms = Date.now() - t0;
  console.log(`Built dist/ in ${ms}ms — ${categories.length} sections, ${totalCards} markdown cards, ${voices.length} classroom voices.`);
  return payload;
}

// Run directly if invoked from CLI
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  buildSite();
}
