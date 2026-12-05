// Zero-dependency Markdown + Frontmatter codec shared by Node build & Browser Admin CMS
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.MDCodec = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function slugify(text = "") {
    return String(text)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "item";
  }

  function yamlScalar(val) {
    if (typeof val === "boolean" || typeof val === "number") return String(val);
    const s = String(val ?? "");
    if (!s) return '""';
    if (/^[a-zA-Z0-9._/@+\- ]+$/.test(s) && !/^(true|false|null|~|\d+(\.\d+)?)$/i.test(s.trim()) && !s.startsWith(" ") && !s.endsWith(" ")) {
      return s;
    }
    return JSON.stringify(s);
  }

  function parseScalar(raw = "") {
    const s = raw.trim();
    if (!s || s === "null" || s === "~") return "";
    if (s === "true") return true;
    if (s === "false") return false;
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
    if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
      try {
        if (s.startsWith('"')) return JSON.parse(s);
        return s.slice(1, -1).replace(/''/g, "'");
      } catch (_) {
        return s.slice(1, -1);
      }
    }
    if ((s.startsWith("[") && s.endsWith("]")) || (s.startsWith("{") && s.endsWith("}"))) {
      try {
        return JSON.parse(s);
      } catch (_) {
        // Inline YAML array of simple items: [Tag 1, Tag 2]
        if (s.startsWith("[") && s.endsWith("]")) {
          const inner = s.slice(1, -1).trim();
          if (!inner) return [];
          return inner.split(",").map((p) => String(parseScalar(p)));
        }
      }
    }
    return s;
  }

  function parseFrontmatter(mdText = "") {
    const normalized = String(mdText).replace(/\r\n/g, "\n");
    if (!normalized.startsWith("---\n")) {
      return { data: {}, body: normalized.trim() };
    }
    const endIdx = normalized.indexOf("\n---", 4);
    if (endIdx < 0) {
      return { data: {}, body: normalized.trim() };
    }
    const rawFm = normalized.slice(4, endIdx);
    const body = normalized.slice(endIdx + 4).replace(/^\n+/, "").trim();
    const lines = rawFm.split("\n");
    const data = {};
    let currentArrayKey = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim() || line.trim().startsWith("#")) continue;

      if (currentArrayKey && /^\s*-\s+/.test(line)) {
        const itemRaw = line.replace(/^\s*-\s+/, "").trim();
        if (itemRaw.startsWith("{") && itemRaw.endsWith("}")) {
          try {
            data[currentArrayKey].push(JSON.parse(itemRaw));
          } catch (_) {
            data[currentArrayKey].push(itemRaw);
          }
        } else if (itemRaw.includes(":") && !itemRaw.startsWith('"') && !itemRaw.startsWith("'")) {
          // Multi-line YAML object list item:
          // - label: Foo
          //   url: https://...
          const obj = {};
          const colon = itemRaw.indexOf(":");
          obj[itemRaw.slice(0, colon).trim()] = parseScalar(itemRaw.slice(colon + 1));
          while (i + 1 < lines.length && /^\s{4,}[a-zA-Z0-9_-]+\s*:/.test(lines[i + 1])) {
            i++;
            const sub = lines[i].trim();
            const c2 = sub.indexOf(":");
            obj[sub.slice(0, c2).trim()] = parseScalar(sub.slice(c2 + 1));
          }
          data[currentArrayKey].push(obj);
        } else {
          data[currentArrayKey].push(parseScalar(itemRaw));
        }
        continue;
      }

      currentArrayKey = null;
      const colonIdx = line.indexOf(":");
      if (colonIdx < 0) continue;
      const key = line.slice(0, colonIdx).trim();
      const valRaw = line.slice(colonIdx + 1).trim();

      if (valRaw === "") {
        data[key] = [];
        currentArrayKey = key;
      } else {
        data[key] = parseScalar(valRaw);
      }
    }

    return { data, body };
  }

  function splitBodyAndHighlights(body = "") {
    const clean = String(body || "").replace(/\r\n/g, "\n").trim();
    if (!clean) return { description: "", highlights: [] };

    const hlMatch = clean.match(/\n##\s+Highlights\s*\n([\s\S]*)$/i);
    if (hlMatch) {
      const desc = clean.slice(0, hlMatch.index).trim();
      const bullets = hlMatch[1]
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => /^[-*]\s+/.test(l))
        .map((l) => l.replace(/^[-*]\s+/, "").trim());
      return { description: desc, highlights: bullets };
    }

    if (/^##\s+Highlights\s*\n/i.test(clean)) {
      const rest = clean.replace(/^##\s+Highlights\s*\n/i, "");
      const bullets = rest
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => /^[-*]\s+/.test(l))
        .map((l) => l.replace(/^[-*]\s+/, "").trim());
      return { description: "", highlights: bullets };
    }

    return { description: clean, highlights: [] };
  }

  function parseCardMarkdown(mdText, fallbackMeta = {}) {
    const { data, body } = parseFrontmatter(mdText);
    const { description, highlights } = splitBodyAndHighlights(body);
    const id = String(data.id || fallbackMeta.id || slugify(data.title || "card"));
    const summary = String(data.summary || "").trim() || description.split(/\n+/)[0] || "";
    const links = Array.isArray(data.links)
      ? data.links.map((l) => ({
          type: String(l.type || "external"),
          label: String(l.label || "Link"),
          url: String(l.url || "#")
        }))
      : [];
    const tags = Array.isArray(data.tags) ? data.tags.map((t) => String(t)) : [];

    return {
      id,
      order: typeof data.order === "number" ? data.order : fallbackMeta.order || 999,
      title: String(data.title || "Untitled Card"),
      categoryLabel: String(data.categoryLabel || ""),
      status: String(data.status || ""),
      isPrivate: Boolean(data.isPrivate),
      year: String(data.year || ""),
      artKey: String(data.artKey || "reflect-edtech"),
      image: String(data.image || ""),
      storyCut: String(data.storyCut || "terrace"),
      summary,
      description: description || summary,
      highlights: highlights.length ? highlights : Array.isArray(data.highlights) ? data.highlights.map(String) : [],
      tags,
      links
    };
  }

  function serializeCardMarkdown(item) {
    const lines = ["---"];
    lines.push(`id: ${yamlScalar(item.id || slugify(item.title))}`);
    if (typeof item.order === "number") lines.push(`order: ${item.order}`);
    lines.push(`title: ${yamlScalar(item.title || "Untitled Card")}`);
    if (item.categoryLabel) lines.push(`categoryLabel: ${yamlScalar(item.categoryLabel)}`);
    if (item.status) lines.push(`status: ${yamlScalar(item.status)}`);
    lines.push(`isPrivate: ${Boolean(item.isPrivate)}`);
    if (item.year) lines.push(`year: ${yamlScalar(item.year)}`);
    lines.push(`artKey: ${yamlScalar(item.artKey || "reflect-edtech")}`);
    if (item.image) lines.push(`image: ${yamlScalar(item.image)}`);
    lines.push(`storyCut: ${yamlScalar(item.storyCut || "terrace")}`);
    if (item.summary) lines.push(`summary: ${yamlScalar(item.summary)}`);
    if (Array.isArray(item.tags) && item.tags.length) {
      lines.push(`tags: ${JSON.stringify(item.tags.map(String))}`);
    } else {
      lines.push(`tags: []`);
    }
    if (Array.isArray(item.links) && item.links.length) {
      lines.push("links:");
      item.links.forEach((l) => {
        lines.push(`  - ${JSON.stringify({ type: l.type || "external", label: l.label || "Link", url: l.url || "#" })}`);
      });
    } else {
      lines.push("links: []");
    }
    lines.push("---", "");

    const desc = String(item.description || item.summary || "").trim();
    if (desc) lines.push(desc);

    const hls = Array.isArray(item.highlights) ? item.highlights.map((h) => String(h).trim()).filter(Boolean) : [];
    if (hls.length) {
      if (desc) lines.push("");
      lines.push("## Highlights");
      hls.forEach((h) => lines.push(`- ${h}`));
    }

    lines.push("");
    return lines.join("\n");
  }

  function parseProfileMarkdown(mdText) {
    const { data, body } = parseFrontmatter(mdText);
    const { description, highlights } = splitBodyAndHighlights(body);
    return {
      name: String(data.name || "Your Name"),
      credentials: String(data.credentials || ""),
      role: String(data.role || ""),
      institutionShort: String(data.institutionShort || ""),
      location: String(data.location || ""),
      languages: String(data.languages || ""),
      portrait: String(data.portrait || "images/amin-portrait.jpg"),
      headline: String(data.headline || ""),
      introCreative: description || String(data.introCreative || ""),
      footerText: String(data.footerText || ""),
      stats: Array.isArray(data.stats) ? data.stats : [],
      links: Array.isArray(data.links) ? data.links : [],
      aboutHighlights: highlights.length ? highlights : Array.isArray(data.aboutHighlights) ? data.aboutHighlights : []
    };
  }

  function serializeProfileMarkdown(p) {
    const lines = ["---"];
    lines.push(`name: ${yamlScalar(p.name || "")}`);
    lines.push(`credentials: ${yamlScalar(p.credentials || "")}`);
    lines.push(`role: ${yamlScalar(p.role || "")}`);
    lines.push(`institutionShort: ${yamlScalar(p.institutionShort || "")}`);
    lines.push(`location: ${yamlScalar(p.location || "")}`);
    lines.push(`languages: ${yamlScalar(p.languages || "")}`);
    lines.push(`portrait: ${yamlScalar(p.portrait || "images/amin-portrait.jpg")}`);
    lines.push(`headline: ${yamlScalar(p.headline || "")}`);
    lines.push(`footerText: ${yamlScalar(p.footerText || "")}`);
    lines.push("stats:");
    (p.stats || []).forEach((s) => {
      lines.push(`  - ${JSON.stringify({ value: s.value || "", label: s.label || "" })}`);
    });
    lines.push("links:");
    (p.links || []).forEach((l) => {
      lines.push(`  - ${JSON.stringify({ type: l.type || "external", label: l.label || "", url: l.url || "" })}`);
    });
    lines.push("---", "");
    if (p.introCreative) lines.push(String(p.introCreative).trim());
    const hls = Array.isArray(p.aboutHighlights) ? p.aboutHighlights.filter(Boolean) : [];
    if (hls.length) {
      lines.push("", "## Highlights");
      hls.forEach((h) => lines.push(`- ${h}`));
    }
    lines.push("");
    return lines.join("\n");
  }

  function escapeHTML(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Safe lightweight inline Markdown renderer (bold, italic, inline code, links)
  function renderInlineMarkdown(text = "", highlighter = null) {
    const raw = String(text || "");
    const tokens = [];
    // Extract markdown links [label](url) first so URLs aren't altered
    let tmp = raw.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, (_m, lbl, url) => {
      const idx = tokens.length;
      const renderedLbl = highlighter ? highlighter(lbl) : escapeHTML(lbl);
      tokens.push(`<a href="${escapeHTML(url)}" target="_blank" rel="noreferrer" class="md-inline-link">${renderedLbl}</a>`);
      return `\u0000TOK${idx}\u0000`;
    });
    tmp = tmp.replace(/`([^`]+)`/g, (_m, code) => {
      const idx = tokens.length;
      tokens.push(`<code class="md-inline-code">${highlighter ? highlighter(code) : escapeHTML(code)}</code>`);
      return `\u0000TOK${idx}\u0000`;
    });
    tmp = tmp.replace(/\*\*([^*]+)\*\*/g, (_m, b) => {
      const idx = tokens.length;
      tokens.push(`<strong>${highlighter ? highlighter(b) : escapeHTML(b)}</strong>`);
      return `\u0000TOK${idx}\u0000`;
    });
    tmp = tmp.replace(/\*([^*]+)\*/g, (_m, em) => {
      const idx = tokens.length;
      tokens.push(`<em>${highlighter ? highlighter(em) : escapeHTML(em)}</em>`);
      return `\u0000TOK${idx}\u0000`;
    });

    // Escape/highlight remaining plain segments
    const parts = tmp.split(/(\u0000TOK\d+\u0000)/g);
    return parts
      .map((part) => {
        const m = part.match(/^\u0000TOK(\d+)\u0000$/);
        if (m) return tokens[Number(m[1])];
        return highlighter ? highlighter(part) : escapeHTML(part);
      })
      .join("");
  }

  function renderMarkdownBlocks(text = "", highlighter = null) {
    const blocks = String(text || "")
      .replace(/\r\n/g, "\n")
      .split(/\n{2,}/)
      .map((b) => b.trim())
      .filter(Boolean);
    return blocks
      .map((b) => `<p class="md-para">${renderInlineMarkdown(b, highlighter).replace(/\n/g, "<br/>")}</p>`)
      .join("");
  }

  return {
    slugify,
    parseFrontmatter,
    parseCardMarkdown,
    serializeCardMarkdown,
    parseProfileMarkdown,
    serializeProfileMarkdown,
    renderInlineMarkdown,
    renderMarkdownBlocks
  };
});
