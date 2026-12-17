/**
 * Aspire Edit — Interactive Engine
 * Handles 3D concave video carousel, hover MP4 previews, Cinema Video Modal,
 * dynamic section rendering, gallery filters, and project inquiry actions.
 */

(function () {
  const DATA = window.ASPIRE_DATA;
  if (!DATA) return;

  const PLAY_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>';

  // --------------------------------------------------------------------------
  // Mobile Navigation Drawer
  // --------------------------------------------------------------------------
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
  // Cinema Video Modal (supports direct MP4 and YouTube embeds)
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
        if (e.key === "Escape" && this.root.classList.contains("open")) {
          this.close();
        }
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
  // BrandLyft-Inspired 3D Concave Infinite Reel Carousel
  // --------------------------------------------------------------------------
  function initHeroCarousel() {
    const stage = document.getElementById("carouselStage");
    const track = document.getElementById("carouselTrack");
    if (!stage || !track) return;

    const reels = DATA.heroReels;
    // Repeat 3x for seamless infinite horizontal scrolling
    const repeated = [...reels, ...reels, ...reels];

    repeated.forEach((reel) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "reel-card";
      card.setAttribute("aria-label", `Play ${reel.title}`);

      card.innerHTML = `
        <img src="${reel.thumb}" alt="${reel.title}" loading="eager" />
        <video muted loop playsinline preload="none"></video>
        <div class="reel-card-overlay">
          <div class="reel-card-top">
            <span class="reel-pill">${reel.category.split("·")[0].trim()}</span>
            <span class="reel-duration">${reel.duration}</span>
          </div>
          <div class="reel-card-bottom">
            <h3>${reel.title}</h3>
            <span>${reel.headline}</span>
          </div>
        </div>
        <span class="reel-play-badge" aria-hidden="true">${PLAY_SVG}</span>
      `;

      const vid = card.querySelector("video");
      card.addEventListener("mouseenter", () => {
        isPaused = true;
        if (!vid.src && reel.previewMp4) {
          vid.src = reel.previewMp4;
        }
        vid.play().then(() => card.classList.add("is-previewing")).catch(() => {});
      });

      card.addEventListener("mouseleave", () => {
        isPaused = false;
        card.classList.remove("is-previewing");
        vid.pause();
      });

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

      track.appendChild(card);
    });

    const cards = Array.from(track.children);
    let offset = 0;
    let isPaused = false;
    let lastTime = performance.now();
    const speedPxPerSec = 42;

    // Measure single set width dynamically
    function getSetWidth() {
      const first = cards[0];
      const nth = cards[reels.length];
      if (!first || !nth) return 1680;
      return nth.offsetLeft - first.offsetLeft;
    }

    function applyCurve() {
      const stageRect = stage.getBoundingClientRect();
      const stageCenter = stageRect.left + stageRect.width / 2;
      const halfSpan = Math.max(stageRect.width * 0.52, 320);

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const rect = card.getBoundingClientRect();
        // Skip far off-screen cards for performance
        if (rect.right < -260 || rect.left > window.innerWidth + 260) continue;

        const cardCenter = rect.left + rect.width / 2;
        const norm = Math.max(-1.25, Math.min(1.25, (cardCenter - stageCenter) / halfSpan));
        const absNorm = Math.abs(norm);

        // Concave cylindrical arc: outer cards slightly taller and angled inward, center tapers cleanly
        const scale = 0.88 + Math.min(absNorm, 1) * 0.16;
        const rotateY = -norm * 16;
        const translateY = (1 - Math.min(absNorm, 1)) * 4;

        card.style.transform = `perspective(1200px) translateY(${translateY.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
    }

    function tick(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isPaused) {
        const setWidth = getSetWidth();
        offset += speedPxPerSec * dt;
        if (offset >= setWidth) {
          offset -= setWidth;
        }
        track.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
      }

      applyCurve();
      requestAnimationFrame(tick);
    }

    // Center initial view slightly into the middle set
    requestAnimationFrame(() => {
      offset = getSetWidth() * 0.15;
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      applyCurve();
      requestAnimationFrame(tick);
    });
  }

  // --------------------------------------------------------------------------
  // Render Home Page Sections
  // --------------------------------------------------------------------------
  function renderStats() {
    const el = document.getElementById("statsGrid");
    if (!el) return;
    el.innerHTML = DATA.stats
      .map(
        (s) => `
      <div class="stat-item">
        <div class="stat-value">${s.value}</div>
        <div class="stat-label">${s.label}</div>
        <div class="stat-note">${s.note}</div>
      </div>`
      )
      .join("");
  }

  function renderServices() {
    const el = document.getElementById("servicesGrid");
    if (!el) return;
    el.innerHTML = DATA.services
      .map(
        (srv) => `
      <article class="service-card" data-accent="${srv.accent}">
        <span class="service-num ${srv.accent}">${srv.num}</span>
        <h3>${srv.title}</h3>
        <p>${srv.description}</p>
        <div class="tag-row">
          ${srv.tags.map((t) => `<span class="tag-chip">${t}</span>`).join("")}
        </div>
      </article>`
      )
      .join("");
  }

  function bindSignatureStages() {
    const map = [
      { id: "showreelStage", item: DATA.signatureWork.showreel, vertical: false },
      { id: "breakdownStage", item: DATA.signatureWork.breakdown, vertical: false },
      { id: "aiFilmStage", item: DATA.signatureWork.aiFilm, vertical: false },
    ];

    map.forEach(({ id, item, vertical }) => {
      const stage = document.getElementById(id);
      if (!stage) return;
      const vid = stage.querySelector("video");
      const btn = stage.closest(".media-feature-card")?.querySelector("[data-play-btn]");

      const triggerPlay = () => {
        modal.openMp4({
          kicker: item.category,
          title: item.title,
          src: item.videoMp4,
          poster: item.thumb,
          description: item.description,
          vertical,
        });
      };

      stage.addEventListener("click", triggerPlay);
      if (btn) btn.addEventListener("click", triggerPlay);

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

    const navShowreelBtn = document.getElementById("navShowreelBtn");
    if (navShowreelBtn) {
      navShowreelBtn.addEventListener("click", () => {
        const s = DATA.signatureWork.showreel;
        modal.openMp4({
          kicker: s.category,
          title: s.title,
          src: s.videoMp4,
          poster: s.thumb,
          description: s.description,
        });
      });
    }
  }

  function renderSelectedLongForm() {
    const featuredStage = document.getElementById("featuredLongStage");
    if (featuredStage && DATA.featuredLongForm) {
      const feat = DATA.featuredLongForm;
      featuredStage.addEventListener("click", () => {
        modal.openYouTube({
          kicker: feat.category,
          title: feat.title,
          videoId: feat.videoId,
          url: feat.url,
          description: "Research-driven storytelling, paced for the full watch — from the first hook to the last frame.",
        });
      });
    }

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

  function renderClients() {
    const grid = document.getElementById("clientsGrid");
    if (!grid) return;

    grid.innerHTML = "";
    DATA.clients.forEach((client) => {
      const card = document.createElement("article");
      card.className = "client-card";

      const isFreelance = client.type.toUpperCase().includes("FREELANCE");
      const avatarContent = client.logo
        ? `<img src="${client.logo}" alt="${client.name} logo" loading="lazy" onerror="this.parentElement.textContent='${client.initials}'" />`
        : client.initials;

      card.innerHTML = `
        <div class="client-badge-row">
          <span class="role-pill ${isFreelance ? "freelance" : ""}">${client.type}</span>
          <span class="period-label">${client.period}</span>
        </div>
        <div class="client-top">
          <div class="client-avatar">${avatarContent}</div>
          <div class="client-meta">
            <h3>${client.name}</h3>
            <p>${client.subtitle}</p>
          </div>
        </div>
        <p class="client-focus">${client.focus}</p>
        <div class="tag-row">
          ${client.tags.map((t) => `<span class="tag-chip">${t}</span>`).join("")}
        </div>
        <div class="client-links"></div>
      `;

      const linksBox = card.querySelector(".client-links");
      client.links.forEach((lnk) => {
        const a = document.createElement("a");
        a.className = "mini-link-btn";
        a.href = lnk.url;
        if (!lnk.internal) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        a.textContent = lnk.internal ? `${lnk.label} →` : `${lnk.label} ↗`;
        linksBox.appendChild(a);
      });

      if (client.modalReelId) {
        const reel = DATA.heroReels.find((r) => r.id === client.modalReelId);
        if (reel) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "mini-link-btn";
          btn.textContent = "Play portfolio edit ▶";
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
          linksBox.appendChild(btn);
        }
      }

      grid.appendChild(card);
    });
  }

  function renderAboutAndToolkit() {
    const focusEl = document.getElementById("focusList");
    if (focusEl) {
      focusEl.innerHTML = DATA.focusAreas
        .map(
          (f) => `
        <div class="focus-box">
          <span>${f.num} / FOCUS</span>
          <h4>${f.title}</h4>
          <p>${f.desc}</p>
        </div>`
        )
        .join("");
    }

    const toolClassMap = {
      Pr: "tool-pr",
      Ae: "tool-ae",
      Ps: "tool-ps",
      Au: "tool-au",
      "◉": "tool-resolve",
      F: "tool-frame",
    };

    const toolkitEl = document.getElementById("toolkitGrid");
    if (toolkitEl) {
      toolkitEl.innerHTML = DATA.toolkit
        .map(
          (tool) => `
        <div class="tool-card">
          <div class="tool-badge ${toolClassMap[tool.code] || ""}">${tool.code}</div>
          <div class="tool-info">
            <h4>${tool.name}</h4>
            <p>${tool.role}</p>
            <div class="tool-stars" aria-label="5 out of 5 rating">★★★★★</div>
          </div>
        </div>`
        )
        .join("");
    }
  }

  // --------------------------------------------------------------------------
  // Contact Project Brief Form
  // --------------------------------------------------------------------------
  function initContactForm() {
    const form = document.getElementById("projectBriefForm");
    if (!form) return;

    const feedback = document.getElementById("formFeedback");
    const copyBtn = document.getElementById("copyBriefBtn");

    function buildBriefText() {
      const name = form.name.value.trim() || "Client";
      const email = form.email.value.trim() || "Not provided";
      const service = form.service.value;
      const details = form.details.value.trim() || "Looking to collaborate on video editing.";
      return {
        name,
        service,
        subject: `Aspire Edit Project Inquiry — ${service} (${name})`,
        body: `Hi Aspire Edit / Irfan,\n\nName: ${name}\nReply Email: ${email}\nFormat / Service: ${service}\n\nProject Details:\n${details}\n\nSent via Aspire Edit website.`,
      };
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { subject, body } = buildBriefText();
      const mailto = `mailto:${DATA.brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      if (feedback) {
        feedback.textContent = "Opening your email app with your project brief pre-filled!";
      }
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const { body } = buildBriefText();
        if (navigator.clipboard) {
          navigator.clipboard.writeText(body).then(() => {
            if (feedback) {
              feedback.textContent = `Project brief copied! Paste it into WhatsApp or email (${DATA.brand.email}).`;
            }
          });
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // Gallery Page Rendering & Filtering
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
      const btn = aiStage.closest(".media-feature-card")?.querySelector("[data-play-btn]");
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

    // Filter tabs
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

  // --------------------------------------------------------------------------
  // Boot
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    modal.init();
    initMobileMenu();
    initHeroCarousel();
    renderStats();
    renderServices();
    bindSignatureStages();
    renderSelectedLongForm();
    renderClients();
    renderAboutAndToolkit();
    initContactForm();
    initGalleryPage();
  });
})();
