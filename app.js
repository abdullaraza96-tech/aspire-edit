/**
 * Aspire Edit — Exact Gcore-Style Interactive Engine
 * Handles: 3D dotted glowing orange-rim globe, Nebula Showreel preview,
 * Interactive "Experience it now" Reel Vault, 3x2 Client Use-Cases grid,
 * Billing toggle on 3-tier retainers, FAQ accordion, Cinema Video Modal,
 * Gallery filters, and Footer brief bar.
 */

(function () {
  const DATA = window.ASPIRE_DATA;
  if (!DATA) return;

  const PLAY_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>';

  function initMobileMenu() {
    const btn = document.getElementById("mobileMenuBtn");
    const drawer = document.getElementById("mobileDrawer");
    if (!btn || !drawer) return;
    btn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // --------------------------------------------------------------------------
  // Cinema Video Modal (MP4 & YouTube)
  // --------------------------------------------------------------------------
  const modal = {
    root: null,
    dialog: null,
    kicker: null,
    title: null,
    playerWrap: null,
    desc: null,
    extLink: null,

    init() {
      this.root = document.getElementById("videoModal");
      if (!this.root) return;
      this.dialog = this.root.querySelector(".modal-dialog");
      this.kicker = document.getElementById("modalKicker");
      this.title = document.getElementById("modalTitle");
      this.playerWrap = document.getElementById("modalPlayerWrap");
      this.desc = document.getElementById("modalDesc");
      this.extLink = document.getElementById("modalExtLink");

      const closeBtn = document.getElementById("modalCloseBtn");
      if (closeBtn) closeBtn.addEventListener("click", () => this.close());

      this.root.addEventListener("click", (e) => {
        if (e.target === this.root) this.close();
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.root.classList.contains("open")) this.close();
      });
    },

    openMp4({ kicker, title, src, poster, description, vertical = false }) {
      if (!this.root) return;
      this.dialog.classList.toggle("is-vertical", vertical);
      this.kicker.textContent = kicker || "Aspire Edit Showcase";
      this.title.textContent = title || "";
      this.desc.textContent = description || "";
      this.extLink.style.display = "none";

      this.playerWrap.innerHTML = "";
      const video = document.createElement("video");
      video.src = src;
      if (poster) video.poster = poster;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      this.playerWrap.appendChild(video);

      this.root.classList.add("open");
      document.body.style.overflow = "hidden";
    },

    openYouTube({ kicker, title, videoId, url, description, vertical = false }) {
      if (!this.root) return;
      this.dialog.classList.toggle("is-vertical", vertical);
      this.kicker.textContent = kicker || "YouTube Edit";
      this.title.textContent = title || "";
      this.desc.textContent = description || "Edited by Md Irfan Raza · Aspire Edit";

      if (url) {
        this.extLink.href = url;
        this.extLink.style.display = "inline-flex";
      } else {
        this.extLink.style.display = "none";
      }

      this.playerWrap.innerHTML = "";
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      iframe.title = title || "YouTube Video Player";
      this.playerWrap.appendChild(iframe);

      this.root.classList.add("open");
      document.body.style.overflow = "hidden";
    },

    close() {
      if (!this.root) return;
      this.root.classList.remove("open");
      this.playerWrap.innerHTML = "";
      document.body.style.overflow = "";
    },
  };

  // --------------------------------------------------------------------------
  // Animated 3D Dotted Globe with Burnt-Orange Atmospheric Rim (00:18-00:22)
  // --------------------------------------------------------------------------
  function initDottedGlobe() {
    const canvas = document.getElementById("globeCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const size = 360;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const radius = 148;

    const points = [];
    const total = 640;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      // Cluster continent-like bands for realistic dotted world look
      const band = Math.sin(theta * 2.2) * Math.cos(y * 3.1);
      if (band > -0.35 || i % 7 === 0) {
        points.push({
          x: Math.cos(theta) * r,
          y,
          z: Math.sin(theta) * r,
          hot: i % 23 === 0,
        });
      }
    }

    let angle = 0;
    function draw() {
      ctx.clearRect(0, 0, size, size);

      // Sphere dark body with burnt-orange upper rim glow (exact 00:20 look)
      const bodyGrad = ctx.createRadialGradient(cx, cy + 28, radius * 0.25, cx, cy, radius);
      bodyGrad.addColorStop(0, "#100E16");
      bodyGrad.addColorStop(0.75, "#1A1216");
      bodyGrad.addColorStop(1, "rgba(255, 100, 30, 0.35)");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 115, 36, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const tilt = 0.22;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const rx = p.x * cosA - p.z * sinA;
        const rz = p.x * sinA + p.z * cosA;
        const ry = p.y * cosT - rz * sinT;
        const fz = p.y * sinT + rz * cosT;

        if (fz < -0.08) continue;

        const depth = (fz + 0.2) / 1.2;
        const sx = cx + rx * radius;
        const sy = cy + ry * radius;
        const dotSize = p.hot ? 2.4 : 1.55;

        ctx.fillStyle = p.hot
          ? `rgba(255, 120, 40, ${0.55 + depth * 0.45})`
          : `rgba(235, 235, 245, ${0.22 + depth * 0.65})`;
        ctx.beginPath();
        ctx.arc(sx, sy, dotSize, 0, Math.PI * 2);
        ctx.fill();
      }

      angle += 0.0045;
      requestAnimationFrame(draw);
    }

    draw();
  }

  // --------------------------------------------------------------------------
  // Bind Nebula Showreel, Bento Breakdown, AI Film & Header Showreel
  // --------------------------------------------------------------------------
  function bindStages() {
    const map = [
      { id: "nebulaShowreelCard", item: DATA.signatureWork.showreel },
      { id: "breakdownStage", item: DATA.signatureWork.breakdown },
    ];

    map.forEach(({ id, item }) => {
      const stage = document.getElementById(id);
      if (!stage) return;
      const vid = stage.querySelector("video");

      const openIt = () => {
        modal.openMp4({
          kicker: item.category,
          title: item.title,
          src: item.videoMp4,
          poster: item.thumb,
          description: item.description,
        });
      };

      stage.addEventListener("click", openIt);

      if (vid && item.previewMp4) {
        stage.addEventListener("mouseenter", () => {
          if (!vid.src) vid.src = item.previewMp4;
          vid.play().then(() => stage.classList.add("is-previewing")).catch(() => {});
        });
        stage.addEventListener("mouseleave", () => {
          stage.classList.remove("is-previewing");
          vid.pause();
        });
      }
    });

    ["navShowreelBtn", "heroShowreelBtn"].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener("click", () => {
        const s = DATA.signatureWork.showreel;
        modal.openMp4({
          kicker: s.category,
          title: s.title,
          src: s.videoMp4,
          poster: s.thumb,
          description: s.description,
        });
      });
    });

    const aiBtn = document.getElementById("playAiFilmBtn");
    if (aiBtn) {
      aiBtn.addEventListener("click", () => {
        const ai = DATA.signatureWork.aiFilm;
        modal.openMp4({
          kicker: ai.category,
          title: ai.title,
          src: ai.videoMp4,
          poster: ai.thumb,
          description: ai.description,
        });
      });
    }
  }

  // --------------------------------------------------------------------------
  // Interactive "Experience it now" Vault (7 Real Reels from irfanraza.cv)
  // --------------------------------------------------------------------------
  function initExperienceVault() {
    const iconBar = document.getElementById("vaultIconBar");
    const grid = document.getElementById("vaultReelsGrid");
    const promptInput = document.getElementById("vaultPromptText");
    const goBtn = document.getElementById("vaultGoBtn");
    if (!iconBar || !grid) return;

    let activeReel = DATA.heroReels[0];

    iconBar.innerHTML = "";
    grid.innerHTML = "";

    DATA.heroReels.forEach((reel, idx) => {
      const appBtn = document.createElement("button");
      appBtn.type = "button";
      appBtn.className = `vault-app-btn ${idx === 0 ? "active" : ""}`;
      appBtn.setAttribute("aria-label", `Select ${reel.title}`);
      appBtn.innerHTML = `<img src="${reel.thumb}" alt="${reel.title}" loading="lazy" />`;
      appBtn.addEventListener("click", () => {
        activeReel = reel;
        iconBar.querySelectorAll(".vault-app-btn").forEach((b) => b.classList.remove("active"));
        appBtn.classList.add("active");
        if (promptInput) {
          promptInput.textContent = `Selected: ${reel.title} (${reel.duration}) — ${reel.headline}`;
        }
      });
      iconBar.appendChild(appBtn);

      if (idx < 3) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "vault-reel-btn";
        card.innerHTML = `
          <img class="vault-reel-thumb" src="${reel.thumb}" alt="${reel.title}" loading="lazy" />
          <div>
            <strong>${reel.title}</strong>
            <span>${reel.duration} · ${reel.headline}</span>
          </div>
        `;
        card.addEventListener("click", () => {
          modal.openMp4({
            kicker: reel.category,
            title: `${reel.title} — ${reel.headline}`,
            src: reel.videoMp4,
            poster: reel.thumb,
            description: reel.description,
            vertical: true,
          });
        });
        grid.appendChild(card);
      }
    });

    // 4th card in clean 2x2 Vault grid linking to full 38-video gallery
    const allCard = document.createElement("a");
    allCard.href = "gallery.html";
    allCard.className = "vault-reel-btn";
    allCard.innerHTML = `
      <span class="vault-reel-thumb" style="background:#FF5500;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:0.86rem">38</span>
      <div>
        <strong>Explore Full Gallery</strong>
        <span>38 Curated Edits</span>
      </div>
    `;
    grid.appendChild(allCard);

    if (goBtn) {
      goBtn.addEventListener("click", () => {
        if (!activeReel) return;
        modal.openMp4({
          kicker: activeReel.category,
          title: `${activeReel.title} — ${activeReel.headline}`,
          src: activeReel.videoMp4,
          poster: activeReel.thumb,
          description: activeReel.description,
          vertical: true,
        });
      });
    }
  }

  // --------------------------------------------------------------------------
  // 3x2 Light Use-Cases / Real Client Collaborations Grid (00:28-00:31)
  // --------------------------------------------------------------------------
  function renderClientUseCases() {
    const grid = document.getElementById("usecasesGrid");
    if (!grid) return;

    // Pair the 7 real clients into a clean 6-card 3x2 executive grid (preserving every single client!)
    const cards = [
      DATA.clients[0], // Keerthi History
      DATA.clients[1], // Tech Burner
      DATA.clients[3], // Brightso
      DATA.clients[5], // Infinity Admission
      {
        ...DATA.clients[2],
        name: "Comptech & Layers",
        subtitle: "Brand Campaigns & Social Ads",
        tags: [
          "Comptech Motocorp: 3-month promotional product campaigns",
          "Layers: Project-based social media & ad edits",
          "Motion elements & brand-aligned cuts",
        ],
      },
      DATA.clients[6], // London International
    ];

    grid.innerHTML = "";
    cards.forEach((client) => {
      const card = document.createElement("article");
      card.className = "usecase-card";

      const avatarContent = client.logo
        ? `<img src="${client.logo}" alt="${client.name}" loading="lazy" onerror="this.parentElement.textContent='${client.initials}'" />`
        : client.initials;

      const bullets = client.tags.map((t) => `<li>${t}</li>`).join("");

      card.innerHTML = `
        <div class="uc-top">
          <div class="uc-brand">
            <div class="uc-avatar">${avatarContent}</div>
            <div>
              <h4>${client.name}</h4>
              <span style="font-size:0.74rem;color:#6B7280">${client.subtitle}</span>
            </div>
          </div>
          <span class="uc-role">${client.type}</span>
        </div>
        <ul>${bullets}</ul>
        <div class="uc-links"></div>
      `;

      const linksEl = card.querySelector(".uc-links");
      if (client.links) {
        client.links.forEach((lnk) => {
          const a = document.createElement("a");
          a.className = "uc-link-btn";
          a.href = lnk.url;
          if (!lnk.internal) {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
          }
          a.textContent = lnk.internal ? `${lnk.label} →` : `${lnk.label} ↗`;
          linksEl.appendChild(a);
        });
      }

      if (client.modalReelId) {
        const reel = DATA.heroReels.find((r) => r.id === client.modalReelId);
        if (reel) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "uc-link-btn";
          btn.textContent = "Play edit ▶";
          btn.addEventListener("click", () => {
            modal.openMp4({
              kicker: reel.category,
              title: reel.title,
              src: reel.videoMp4,
              poster: reel.thumb,
              description: reel.description,
              vertical: true,
            });
          });
          linksEl.appendChild(btn);
        }
      }

      grid.appendChild(card);
    });
  }

  // --------------------------------------------------------------------------
  // Selected Long-Form YouTube Cards
  // --------------------------------------------------------------------------
  function renderSelectedLongForm() {
    const grid = document.getElementById("longFormGrid");
    if (!grid) return;

    grid.innerHTML = "";
    DATA.selectedLongForm.forEach((item, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "yt-card";
      card.innerHTML = `
        <div class="yt-thumb-box">
          <img src="https://i.ytimg.com/vi/${item.id}/hqdefault.jpg" alt="${item.title}" loading="lazy" />
          <span class="yt-mini-play" aria-hidden="true">${PLAY_SVG}</span>
        </div>
        <div class="yt-card-meta">
          <h4>${item.title}</h4>
          <span>16:9 · 0${idx + 1}</span>
        </div>
      `;
      card.addEventListener("click", () => {
        modal.openYouTube({
          kicker: "LONG FORMAT · YOUTUBE",
          title: item.title,
          videoId: item.id,
          url: item.url,
          description: "Research-driven long-form documentary/narrative edit.",
        });
      });
      grid.appendChild(card);
    });
  }

  // --------------------------------------------------------------------------
  // FAQ Accordion + Footer Brief Bar
  // --------------------------------------------------------------------------
  function initFaqAccordion() {
    const items = document.querySelectorAll(".faq-item");
    items.forEach((item) => {
      const btn = item.querySelector(".faq-trigger");
      if (!btn) return;
      btn.addEventListener("click", () => {
        const wasOpen = item.classList.contains("open");
        items.forEach((other) => {
          other.classList.remove("open");
          const ob = other.querySelector(".faq-trigger");
          if (ob) ob.setAttribute("aria-expanded", "false");
        });
        if (!wasOpen) {
          item.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  function initFooterBrief() {
    const form = document.getElementById("footerBriefForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      const subject = "Aspire Edit — Project Inquiry";
      const body = `Hi Md Irfan Raza / Aspire Edit,\n\nPlease reach back out to me at: ${email || "[your email]"}\nI'd like to discuss a video editing project.`;
      window.location.href = `mailto:${DATA.brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  // --------------------------------------------------------------------------
  // Gallery Page
  // --------------------------------------------------------------------------
  function initGalleryPage() {
    const shortsGrid = document.getElementById("galleryShortsGrid");
    const longGrid = document.getElementById("galleryLongGrid");
    const aiStage = document.getElementById("galleryAiStage");
    if (!shortsGrid && !longGrid) return;

    if (shortsGrid) {
      shortsGrid.innerHTML = "";
      DATA.galleryShorts.forEach((item, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "yt-card";
        card.innerHTML = `
          <div class="yt-thumb-box is-short">
            <img src="https://i.ytimg.com/vi/${item.id}/hqdefault.jpg" alt="${item.title}" loading="lazy" />
            <span class="yt-mini-play" aria-hidden="true">${PLAY_SVG}</span>
          </div>
          <div class="yt-card-meta">
            <h4>${item.title}</h4>
            <span>9:16 · #${String(idx + 1).padStart(2, "0")}</span>
          </div>
        `;
        card.addEventListener("click", () => {
          modal.openYouTube({
            kicker: "01 / SHORT FORM · 9:16",
            title: item.title,
            videoId: item.id,
            url: item.url,
            description: "Fast hooks, punchy pacing, sharp storytelling. Made for the vertical screen.",
            vertical: true,
          });
        });
        shortsGrid.appendChild(card);
      });
    }

    if (longGrid) {
      longGrid.innerHTML = "";
      DATA.galleryLongForm.forEach((item, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "yt-card";
        card.innerHTML = `
          <div class="yt-thumb-box">
            <img src="https://i.ytimg.com/vi/${item.id}/hqdefault.jpg" alt="${item.title}" loading="lazy" />
            <span class="yt-mini-play" aria-hidden="true">${PLAY_SVG}</span>
          </div>
          <div class="yt-card-meta">
            <h4>${item.title}</h4>
            <span>16:9 · #${String(idx + 1).padStart(2, "0")}</span>
          </div>
        `;
        card.addEventListener("click", () => {
          modal.openYouTube({
            kicker: "02 / LONG FORMAT · 16:9",
            title: item.title,
            videoId: item.id,
            url: item.url,
            description: "Stories built to hold attention — from the first frame to the final payoff.",
          });
        });
        longGrid.appendChild(card);
      });
    }

    if (aiStage) {
      const ai = DATA.signatureWork.aiFilm;
      const vid = aiStage.querySelector("video");
      const openAi = () => {
        modal.openMp4({
          kicker: ai.category,
          title: ai.title,
          src: ai.videoMp4,
          poster: ai.thumb,
          description: ai.description,
        });
      };
      aiStage.addEventListener("click", openAi);
      const btn = document.querySelector('[data-play-for="galleryAiStage"]');
      if (btn) btn.addEventListener("click", openAi);
      if (vid && ai.previewMp4) {
        aiStage.addEventListener("mouseenter", () => {
          if (!vid.src) vid.src = ai.previewMp4;
          vid.play().then(() => aiStage.classList.add("is-previewing")).catch(() => {});
        });
        aiStage.addEventListener("mouseleave", () => {
          aiStage.classList.remove("is-previewing");
          vid.pause();
        });
      }
    }

    const tabs = document.querySelectorAll("[data-gallery-filter]");
    const sections = document.querySelectorAll("[data-gallery-section]");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-gallery-filter");
        tabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        sections.forEach((sec) => {
          const kind = sec.getAttribute("data-gallery-section");
          sec.style.display = target === "all" || target === kind ? "block" : "none";
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    modal.init();
    initMobileMenu();
    initDottedGlobe();
    bindStages();
    initExperienceVault();
    renderClientUseCases();
    renderSelectedLongForm();
    initFaqAccordion();
    initFooterBrief();
    initGalleryPage();
  });
})();
