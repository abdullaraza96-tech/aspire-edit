/**
 * Aspire Edit — Dark Obsidian & Burnt-Orange Studio Engine
 * Handles: 3D dotted glowing globe canvas, horizontal reel showcase,
 * hover MP4 previews, Cinema Video Modal, dynamic bento/clients/gallery,
 * FAQ accordion, and interactive project brief form.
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
  // Cinema Video Modal (supports MP4 and YouTube embeds)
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
  // Animated 3D Dotted Burnt-Orange Global Network Globe (Gcore Signature)
  // --------------------------------------------------------------------------
  function initDottedGlobe() {
    const canvas = document.getElementById("globeCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const size = 330;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const radius = 128;

    // Generate Fibonacci sphere dots
    const points = [];
    const total = 460;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      points.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        hot: i % 19 === 0,
      });
    }

    let angle = 0;
    function draw() {
      ctx.clearRect(0, 0, size, size);

      // Atmospheric amber-orange outer glow
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.45, cx, cy, radius * 1.24);
      halo.addColorStop(0, "rgba(255, 85, 0, 0.22)");
      halo.addColorStop(0.65, "rgba(255, 115, 36, 0.08)");
      halo.addColorStop(1, "rgba(255, 85, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // Subtle globe rim
      ctx.strokeStyle = "rgba(255, 115, 36, 0.24)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const tilt = 0.26;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const rx = p.x * cosA - p.z * sinA;
        const rz = p.x * sinA + p.z * cosA;
        const ry = p.y * cosT - rz * sinT;
        const fz = p.y * sinT + rz * cosT;

        if (fz < -0.15) continue;

        const depth = (fz + 1) / 2;
        const sx = cx + rx * radius;
        const sy = cy + ry * radius;
        const dotSize = p.hot ? 2.4 * depth + 1.1 : 1.35 * depth + 0.5;

        ctx.fillStyle = p.hot
          ? `rgba(255, 120, 40, ${0.45 + depth * 0.55})`
          : `rgba(255, 185, 130, ${0.14 + depth * 0.55})`;
        ctx.beginPath();
        ctx.arc(sx, sy, dotSize, 0, Math.PI * 2);
        ctx.fill();
      }

      angle += 0.0055;
      requestAnimationFrame(draw);
    }

    draw();
  }

  // --------------------------------------------------------------------------
  // Horizontal Infinite Reels Strip (7 Real Reels + Hover MP4 + Modal)
  // --------------------------------------------------------------------------
  function initHeroReels() {
    const track = document.getElementById("carouselTrack");
    if (!track) return;

    const reels = DATA.heroReels;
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
        if (!vid.src && reel.previewMp4) vid.src = reel.previewMp4;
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
    const speedPxPerSec = 40;

    function getSetWidth() {
      const first = cards[0];
      const nth = cards[reels.length];
      if (!first || !nth) return 1540;
      return nth.offsetLeft - first.offsetLeft;
    }

    function tick(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isPaused) {
        const setWidth = getSetWidth();
        offset += speedPxPerSec * dt;
        if (offset >= setWidth) offset -= setWidth;
        track.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // --------------------------------------------------------------------------
  // Bind Showreel, Editing Breakdown, AI Ad Film & Header Showreel
  // --------------------------------------------------------------------------
  function bindSignatureStages() {
    const map = [
      { id: "showreelStage", item: DATA.signatureWork.showreel },
      { id: "breakdownStage", item: DATA.signatureWork.breakdown },
      { id: "aiFilmStage", item: DATA.signatureWork.aiFilm },
    ];

    map.forEach(({ id, item }) => {
      const stage = document.getElementById(id);
      if (!stage) return;
      const vid = stage.querySelector("video");
      const btn = stage.closest("section, article")?.querySelector(`[data-play-for="${id}"]`);

      const triggerPlay = () => {
        modal.openMp4({
          kicker: item.category,
          title: item.title,
          src: item.videoMp4,
          poster: item.thumb,
          description: item.description,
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

    ["navShowreelBtn", "heroShowreelBtn"].forEach((btnId) => {
      const el = document.getElementById(btnId);
      if (!el) return;
      el.addEventListener("click", () => {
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
  }

  // --------------------------------------------------------------------------
  // Render Clients, Focus Areas, and Selected Long-Form YouTube Edits
  // --------------------------------------------------------------------------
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

  function renderFocusAreas() {
    const focusEl = document.getElementById("focusList");
    if (!focusEl) return;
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
  // FAQ Accordion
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

  // --------------------------------------------------------------------------
  // Contact Brief Form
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
        subject: `Aspire Edit Project Inquiry — ${service} (${name})`,
        body: `Hi Aspire Edit / Irfan,\n\nName: ${name}\nReply Email: ${email}\nFormat / Service: ${service}\n\nProject Details:\n${details}\n\nSent via Aspire Edit website.`,
      };
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { subject, body } = buildBriefText();
      window.location.href = `mailto:${DATA.brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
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
    initHeroReels();
    bindSignatureStages();
    renderClients();
    renderFocusAreas();
    renderSelectedLongForm();
    initFaqAccordion();
    initContactForm();
    initGalleryPage();
  });
})();
