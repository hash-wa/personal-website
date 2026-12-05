#!/usr/bin/env node
// Zero-dependency local dev server + Local Studio file-write bridge (port 4173)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { buildSite } from "./build.mjs";

const ROOT = path.resolve(process.cwd());
const DIST_DIR = path.join(ROOT, "dist");
const PROTO_DIR = path.join(ROOT, "prototypes");
const PORT = Number(process.env.PORT || 4173);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8"
};

// Initial production build into dist/
buildSite();

function safeRepoPath(relPath) {
  const clean = String(relPath || "").replace(/\\/g, "/").replace(/^\/+/, "");
  if (clean.includes("..")) throw new Error("Invalid path traversal");
  const allowed = clean.startsWith("content/") || clean.startsWith("public/images/");
  if (!allowed) throw new Error(`Write blocked outside content/ or public/images/: ${clean}`);
  return path.join(ROOT, clean);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (c) => {
      total += c.length;
      if (total > 20 * 1024 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function sendJSON(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  // Local Studio Bridge API (only runs on localhost dev server — never exists on GitHub Pages)
  if (urlPath === "/api/local-status" && req.method === "GET") {
    return sendJSON(res, 200, { ok: true, mode: "local-disk", root: path.basename(ROOT) });
  }

  if (urlPath === "/api/local-load" && req.method === "GET") {
    try {
      const data = buildSite();
      return sendJSON(res, 200, { ok: true, data });
    } catch (err) {
      return sendJSON(res, 500, { ok: false, error: err.message });
    }
  }

  if (urlPath === "/api/local-publish" && req.method === "POST") {
    try {
      const raw = await readBody(req);
      const { files = [], deletions = [] } = JSON.parse(raw || "{}");

      for (const delPath of deletions) {
        const abs = safeRepoPath(delPath);
        if (fs.existsSync(abs)) fs.unlinkSync(abs);
      }

      for (const f of files) {
        const abs = safeRepoPath(f.path);
        fs.mkdirSync(path.dirname(abs), { recursive: true });
        if (f.encoding === "base64") {
          fs.writeFileSync(abs, Buffer.from(f.content, "base64"));
        } else {
          fs.writeFileSync(abs, String(f.content ?? ""), "utf8");
        }
      }

      const data = buildSite();
      return sendJSON(res, 200, {
        ok: true,
        written: files.length,
        deleted: deletions.length,
        data
      });
    } catch (err) {
      return sendJSON(res, 500, { ok: false, error: err.message });
    }
  }

  // Static file serving: dist/ (plus /prototypes/ fallback for reference)
  let baseDir = DIST_DIR;
  let rel = urlPath;
  if (urlPath.startsWith("/prototypes/")) {
    baseDir = PROTO_DIR;
    rel = urlPath.slice("/prototypes".length);
  }

  if (rel === "/" || rel === "") rel = "/index.html";
  else if (rel === "/admin" || rel === "/admin/") rel = "/admin/index.html";

  const fp = path.join(baseDir, rel.replace(/^\/+/, ""));
  if (!fp.startsWith(baseDir)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(fp, (err, buf) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not found");
    }
    const ext = path.extname(fp).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    res.end(buf);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Pastel Panorama running on:`);
  console.log(`  Public site:  http://127.0.0.1:${PORT}/`);
  console.log(`  Admin Studio: http://127.0.0.1:${PORT}/admin/`);
});
