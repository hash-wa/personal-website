// Shared UX utilities for horizontal carousels, status tones, and rich article rendering
window.PortfolioHelpers = (function () {
  function statusTone(status = "", isPrivate = false) {
    if (isPrivate) return "private";
    const s = status.toLowerCase();
    if (s === "complete" || s === "verified") return "complete";
    if (s === "working" || s === "academic") return "working";
    if (s === "proof-of-concept" || s === "industry" || s === "keynote") return "poc";
    if (s === "draft" || s === "local") return "draft";
    if (s === "idea" || s === "community") return "idea";
    return "neutral";
  }

  function escapeHTML(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderArticleBlocks(blocks = []) {
    return blocks
      .map((b) => {
        if (b.type === "lead") return `<p class="article-lead">${escapeHTML(b.text)}</p>`;
        if (b.type === "h2") return `<h2>${escapeHTML(b.text)}</h2>`;
        if (b.type === "quote") return `<blockquote>${escapeHTML(b.text)}</blockquote>`;
        if (b.type === "code") return `<pre><code>${escapeHTML(b.text)}</code></pre>`;
        return `<p>${escapeHTML(b.text)}</p>`;
      })
      .join("");
  }

  function bindCarouselControls(root = document) {
    root.querySelectorAll("[data-carousel-wrap]").forEach((wrap) => {
      const track = wrap.querySelector("[data-carousel-track]");
      const prevBtn = wrap.querySelector("[data-carousel-prev]");
      const nextBtn = wrap.querySelector("[data-carousel-next]");
      if (!track) return;

      const step = () => {
        const card = track.querySelector("[data-card]");
        return card ? card.getBoundingClientRect().width + 20 : 320;
      };

      const updateButtons = () => {
        if (!prevBtn || !nextBtn) return;
        const maxScroll = track.scrollWidth - track.clientWidth - 10;
        prevBtn.disabled = track.scrollLeft <= 12;
        nextBtn.disabled = track.scrollLeft >= maxScroll;
      };

      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          if (track.scrollLeft <= step()) {
            track.scrollTo({ left: 0, behavior: "smooth" });
          } else {
            track.scrollBy({ left: -step(), behavior: "smooth" });
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          track.scrollBy({ left: step(), behavior: "smooth" });
        });
      }

      track.addEventListener("scroll", updateButtons, { passive: true });
      window.addEventListener("resize", updateButtons, { passive: true });
      updateButtons();
      setTimeout(updateButtons, 80);

      // Smooth pointer drag-to-scroll on desktop without breaking card clicks
      let isDown = false;
      let startX = 0;
      let startScroll = 0;
      let dragged = false;

      track.addEventListener("mousedown", (e) => {
        if (e.target.closest("a, button")) return;
        isDown = true;
        dragged = false;
        startX = e.pageX;
        startScroll = track.scrollLeft;
        track.classList.add("is-dragging");
      });

      window.addEventListener("mousemove", (e) => {
        if (!isDown) return;
        const dx = e.pageX - startX;
        if (Math.abs(dx) > 6) {
          dragged = true;
          track.scrollLeft = startScroll - dx;
        }
      });

      window.addEventListener("mouseup", () => {
        if (!isDown) return;
        isDown = false;
        track.classList.remove("is-dragging");
        if (dragged) {
          track.dataset.justDragged = "1";
          setTimeout(() => {
            delete track.dataset.justDragged;
          }, 80);
        }
      });
    });
  }

  function findItem(itemId) {
    for (const cat of window.PortfolioData.categories) {
      const item = cat.items.find((i) => i.id === itemId);
      if (item) return { category: cat, item };
    }
    return null;
  }

  return { statusTone, escapeHTML, renderArticleBlocks, bindCarouselControls, findItem };
})();
