/* The Obsidian Crest — Landing page interactions */

(() => {
  const header = document.getElementById("header");
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  const form = document.getElementById("booking-form");
  const formSuccess = document.getElementById("form-success");

  // Sticky header on scroll
  const onScroll = () => {
    if (!header) return;
    // Room detail page keeps a solid header
    if (document.body.classList.contains("page-room")) {
      header.classList.add("scrolled");
      return;
    }
    if (window.scrollY > 40) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile nav
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  // Active nav link by section (home page only)
  if (!document.body.classList.contains("page-room")) {
    const sections = document.querySelectorAll("section[id]");
    const navAnchors = document.querySelectorAll(".nav-links a");

    const setActiveNav = () => {
      const scrollPos = window.scrollY + 120;
      let current = "";

      sections.forEach((section) => {
        if (scrollPos >= section.offsetTop) {
          current = section.getAttribute("id") || "";
        }
      });

      navAnchors.forEach((anchor) => {
        const href = anchor.getAttribute("href") || "";
        anchor.classList.toggle("active", href === `#${current}`);
      });
    };

    window.addEventListener("scroll", setActiveNav, { passive: true });
    setActiveNav();
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 4, 3) * 0.08}s`;
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // Booking form — set min dates & handle submit
  const checkin = document.getElementById("checkin");
  const checkout = document.getElementById("checkout");

  const toISODate = (date) => date.toISOString().split("T")[0];

  if (checkin && checkout) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    checkin.min = toISODate(today);
    checkout.min = toISODate(tomorrow);

    checkin.addEventListener("change", () => {
      if (!checkin.value) return;
      const next = new Date(checkin.value);
      next.setDate(next.getDate() + 1);
      checkout.min = toISODate(next);
      if (checkout.value && checkout.value <= checkin.value) {
        checkout.value = toISODate(next);
      }
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending…";
      }

      // Demo confirmation — replace with real booking API later
      setTimeout(() => {
        if (formSuccess) {
          formSuccess.hidden = false;
        }
        form.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Request Reservation";
        }
        if (formSuccess) {
          setTimeout(() => {
            formSuccess.hidden = true;
          }, 5000);
        }
      }, 700);
    });
  }
})();
