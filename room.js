/* Room detail page — suite rendering, gallery, lightbox */

(() => {
  const suites = window.OBSIDIAN_SUITES;
  if (!suites) return;

  const params = new URLSearchParams(window.location.search);
  const suiteId = params.get("suite") || "crest";
  const suite = suites[suiteId] || suites.crest;

  let galleryIndex = 0;

  // ——— DOM refs ———
  const els = {
    title: document.getElementById("page-title"),
    meta: document.getElementById("meta-desc"),
    breadcrumb: document.getElementById("breadcrumb-current"),
    tagline: document.getElementById("room-tagline"),
    name: document.getElementById("room-name"),
    lead: document.getElementById("room-lead"),
    specs: document.getElementById("room-specs"),
    description: document.getElementById("room-description"),
    amenities: document.getElementById("room-amenities"),
    highlights: document.getElementById("room-highlights"),
    price: document.getElementById("room-price"),
    rateNote: document.getElementById("room-rate-note"),
    suiteInput: document.getElementById("suite"),
    guests: document.getElementById("guests"),
    mainBtn: document.getElementById("gallery-main"),
    mainImg: document.getElementById("gallery-main-img"),
    thumbs: document.getElementById("gallery-thumbs"),
    galleryCount: document.getElementById("gallery-count"),
    fullGallery: document.getElementById("room-full-gallery"),
    included: document.getElementById("room-included"),
    otherSuites: document.getElementById("other-suites"),
    lightbox: document.getElementById("lightbox"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    lightboxCounter: document.getElementById("lightbox-counter"),
    lightboxClose: document.getElementById("lightbox-close"),
    lightboxPrev: document.getElementById("lightbox-prev"),
    lightboxNext: document.getElementById("lightbox-next"),
  };

  // ——— Render suite content ———
  function render() {
    document.title = `${suite.name} | The Obsidian Crest`;
    if (els.title) els.title.textContent = `${suite.name} | The Obsidian Crest`;
    if (els.meta) {
      els.meta.setAttribute(
        "content",
        `${suite.name} at The Obsidian Crest — ${suite.lead}`
      );
    }

    if (els.breadcrumb) els.breadcrumb.textContent = suite.name;
    if (els.tagline) els.tagline.textContent = suite.tagline;
    if (els.name) els.name.textContent = suite.name;
    if (els.lead) els.lead.textContent = suite.lead;
    if (els.price) els.price.textContent = suite.priceLabel;
    if (els.rateNote) els.rateNote.textContent = suite.rateNote;
    if (els.suiteInput) els.suiteInput.value = suite.id;

    // Default guests select to suite capacity (capped at select options)
    if (els.guests) {
      const maxOption = 5;
      const preferred = Math.min(suite.guests, maxOption);
      els.guests.value = String(Math.max(preferred, 1));
    }

    // Specs
    if (els.specs) {
      els.specs.innerHTML = suite.specs
        .map(
          (s) => `
        <div class="spec-item">
          <span class="spec-label">${s.label}</span>
          <span class="spec-value">${s.value}</span>
        </div>`
        )
        .join("");
    }

    // Description paragraphs
    if (els.description) {
      els.description.innerHTML = suite.description
        .map((p) => `<p class="body-text">${p}</p>`)
        .join("");
    }

    // Amenities
    if (els.amenities) {
      els.amenities.innerHTML = suite.amenities
        .map((a) => `<li><span class="amenity-check">✓</span>${a}</li>`)
        .join("");
    }

    // Highlights
    if (els.highlights) {
      els.highlights.innerHTML = suite.highlights
        .map(
          (h) => `
        <article class="highlight-card">
          <h3>${h.title}</h3>
          <p>${h.text}</p>
        </article>`
        )
        .join("");
    }

    // Included
    if (els.included) {
      els.included.innerHTML = suite.included
        .map(
          (item) => `
        <div class="included-card reveal">
          <span class="included-mark">◇</span>
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </div>`
        )
        .join("");
    }

    renderGallery();
    renderOtherSuites();
    observeReveals();
  }

  // ——— Gallery ———
  function setMainImage(index) {
    galleryIndex = index;
    const image = suite.images[index];
    if (!image || !els.mainImg) return;

    els.mainImg.src = image.src;
    els.mainImg.alt = image.alt;

    if (els.thumbs) {
      els.thumbs.querySelectorAll(".thumb").forEach((btn, i) => {
        btn.classList.toggle("active", i === index);
        btn.setAttribute("aria-pressed", String(i === index));
      });
    }
  }

  function renderGallery() {
    const images = suite.images;
    if (!images.length) return;

    setMainImage(0);

    if (els.galleryCount) {
      els.galleryCount.textContent = `View all ${images.length} photos`;
    }

    if (els.thumbs) {
      els.thumbs.innerHTML = images
        .map(
          (img, i) => `
        <button type="button" class="thumb${i === 0 ? " active" : ""}" data-index="${i}" aria-label="Show photo ${i + 1}" aria-pressed="${i === 0}">
          <img src="${img.src.replace("w=1600", "w=400").replace("w=1200", "w=400")}" alt="" loading="lazy" />
        </button>`
        )
        .join("");

      els.thumbs.querySelectorAll(".thumb").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.dataset.index);
          setMainImage(i);
        });
      });
    }

    if (els.fullGallery) {
      els.fullGallery.innerHTML = images
        .map(
          (img, i) => `
        <button type="button" class="room-gallery-item reveal" data-index="${i}" aria-label="Open photo ${i + 1}">
          <img src="${img.src}" alt="${img.alt}" loading="lazy" />
        </button>`
        )
        .join("");

      els.fullGallery.querySelectorAll(".room-gallery-item").forEach((btn) => {
        btn.addEventListener("click", () => openLightbox(Number(btn.dataset.index)));
      });
    }

    if (els.mainBtn) {
      els.mainBtn.addEventListener("click", () => openLightbox(galleryIndex));
    }
  }

  // ——— Other suites ———
  function renderOtherSuites() {
    if (!els.otherSuites) return;

    const others = Object.values(suites).filter((s) => s.id !== suite.id);

    els.otherSuites.innerHTML = others
      .map((s) => {
        const img = s.images[0];
        return `
        <article class="room-card reveal">
          <a href="room.html?suite=${s.id}" class="room-card-link">
            <div class="room-image">
              <img src="${img.src.replace("w=1600", "w=900")}" alt="${img.alt}" loading="lazy" />
              ${s.tagline ? `<span class="room-tag">${s.tagline}</span>` : ""}
            </div>
            <div class="room-body">
              <h3>${s.name}</h3>
              <p>${s.lead}</p>
              <div class="room-meta">
                <span>${s.guests} Guests</span>
                <span>·</span>
                <span>From ${s.priceLabel} / night</span>
              </div>
              <span class="room-link">View Suite →</span>
            </div>
          </a>
        </article>`;
      })
      .join("");
  }

  // ——— Lightbox ———
  function openLightbox(index) {
    galleryIndex = index;
    updateLightbox();
    if (els.lightbox) {
      els.lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      els.lightboxClose?.focus();
    }
  }

  function closeLightbox() {
    if (els.lightbox) {
      els.lightbox.hidden = true;
      document.body.style.overflow = "";
    }
  }

  function updateLightbox() {
    const image = suite.images[galleryIndex];
    if (!image) return;
    if (els.lightboxImg) {
      els.lightboxImg.src = image.src;
      els.lightboxImg.alt = image.alt;
    }
    if (els.lightboxCaption) els.lightboxCaption.textContent = image.alt;
    if (els.lightboxCounter) {
      els.lightboxCounter.textContent = `${galleryIndex + 1} / ${suite.images.length}`;
    }
  }

  function stepLightbox(delta) {
    const len = suite.images.length;
    galleryIndex = (galleryIndex + delta + len) % len;
    updateLightbox();
    setMainImage(galleryIndex);
  }

  els.lightboxClose?.addEventListener("click", closeLightbox);
  els.lightboxPrev?.addEventListener("click", () => stepLightbox(-1));
  els.lightboxNext?.addEventListener("click", () => stepLightbox(1));

  els.lightbox?.addEventListener("click", (e) => {
    if (e.target === els.lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (els.lightbox?.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });

  // ——— Re-observe reveal elements added dynamically ———
  function observeReveals() {
    const revealEls = document.querySelectorAll(".reveal:not(.visible)");
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 4, 3) * 0.08}s`;
      observer.observe(el);
    });
  }

  render();
})();
