# Pastel Panorama · Minimalist Personal Portfolio & Private CMS

A calm, card-based academic & creative personal website with **Markdown + folder content management**, **zero external npm dependencies**, automatic **GitHub Actions → GitHub Pages** deployment, and a browser-based **Private Admin CMS (`/admin/`)** so you can edit your website from anywhere in the world.

---

## Highlights
- **Public Visitor View (`/`):** Pastel Panorama hero with time-of-day sky mood (*Morning Sunrise*, *Afternoon Horizon*, *Calm Twilight*), synchronized dramatic double-layered card cuts rotating randomly per visit, horizontal carousels with card-centered glass arrows, inline morphing live search with soft pastel keyword highlights & smart context excerpts, shareable `#search=` & `#card=` deep links, and Classroom Voices student quote cards.
- **Browser-Anywhere Private Admin CMS (`/admin/`):** Collapsible Warm Pastel Panorama Studio (with Twilight Dark mode) that signs in with a repo-scoped Fine-Grained GitHub Token, commits `.md` / `.json` files and uploaded images atomically via the GitHub API, and tracks live GitHub Actions deploy progress.
- **Zero-Dependency Static Builder (`scripts/build.mjs`):** Builds the entire site from `content/` into `dist/` in under 50ms using standard Node.js (`>= 18`).

---

## Folder Structure

```text
├── content/                  ← 100% of your personal content (Markdown & JSON)
│   ├── settings.json         ← Card width (245px), enabled cuts, sky mood, search starter chips
│   ├── profile.md            ← Hero bio, headline, portrait, credentials bar, links, About highlights
│   ├── sections.json         ← Section order, titles, icons, filter options, visibility
│   ├── voices.json           ← "Voices from the Classroom" student evaluation quotes
│   ├── projects/*.md         ← One readable Markdown file per card
│   ├── courses/*.md
│   ├── appointments/*.md
│   ├── topics/*.md
│   ├── presentations/*.md
│   ├── volunteer/*.md
│   └── certificates/*.md
├── public/images/            ← Portrait photo + any uploaded custom card cover photos
├── src/
│   ├── public/index.html     ← Public Pastel Panorama website
│   ├── admin/                ← Private Admin CMS Studio (/admin/)
│   └── shared/               ← Markdown codec, icons, 41 bespoke SVG scenes, 12 dramatic cuts
├── scripts/
│   ├── build.mjs             ← Builds content/ -> dist/
│   └── dev.mjs               ← Local preview & Local Studio file-write server
└── .github/workflows/
    └── deploy.yml            ← Auto-builds & publishes to GitHub Pages on every push to main
```

---

## Fork / Copy This Design in 3 Steps (\$0 Forever)

Want your own Pastel Panorama website? No database, no API keys, and no hosting fees required:

1. **Fork or click "Use this template"** on GitHub.
2. **Enable GitHub Pages:** Open your repository's **Settings → Pages** and set **Source** to **GitHub Actions**.
3. **Make it yours** in either of two ways:
   - **Edit Markdown directly on GitHub or VS Code:** Replace `public/images/amin-portrait.jpg` and edit files inside `content/` — pushing to `main` automatically publishes your live site in ~30 seconds.
   - **Or edit visually from any browser at `https://<you>.github.io/<repo>/admin/`:** Create a Fine-Grained GitHub Personal Access Token scoped **only** to your repo (`Contents: Read and write`, `Actions: Read-only`) and sign into your private Pastel Studio from any phone or laptop.

---

## Local Development

```bash
npm run dev       # Builds dist/ and serves Public Site (/) + Local Admin Studio (/admin/) on http://127.0.0.1:4173
npm run build     # Runs a clean production static build into dist/
```
