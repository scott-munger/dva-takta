const VK_URL = "https://vk.ru/sasha_egorov";

document.querySelectorAll(".vk-link").forEach((link) => {
  link.href = VK_URL;
});

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

if (menuButton && navigation) {
  const closeMenu = () => {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Открыть меню");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

const mobileSticky = document.querySelector(".mobile-sticky");
const heroSection = document.querySelector(".hero");
if (mobileSticky && heroSection && "IntersectionObserver" in window) {
  mobileSticky.classList.add("is-hidden");
  mobileSticky.setAttribute("aria-hidden", "true");
  const stickyObserver = new IntersectionObserver(([entry]) => {
    const hidden = entry.isIntersecting;
    mobileSticky.classList.toggle("is-hidden", hidden);
    mobileSticky.setAttribute("aria-hidden", String(hidden));
  });
  stickyObserver.observe(heroSection);
}

document.querySelectorAll("[data-carousel]").forEach((carousel) => {
  const viewport = carousel.querySelector("[data-carousel-viewport]");
  const track = carousel.querySelector("[data-carousel-track]");
  const slides = Array.from(carousel.querySelectorAll("[data-carousel-slide]"));
  const indicators = Array.from(carousel.querySelectorAll("[data-carousel-to]"));
  const previous = carousel.querySelector("[data-carousel-prev]");
  const next = carousel.querySelector("[data-carousel-next]");
  const status = carousel.querySelector("[data-carousel-status]");

  if (!viewport || !track || !slides.length || !previous || !next || !status) return;

  let activeIndex = 0;
  let pointerStartX = null;
  let autoplayTimer = null;
  let keyboardFocusWithin = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const showSlide = (index) => {
    activeIndex = Math.max(0, Math.min(index, slides.length - 1));
    track.style.transform = `translateX(-${activeIndex * 100}%)`;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.inert = !isActive;
    });
    indicators.forEach((indicator, indicatorIndex) => {
      indicator.setAttribute("aria-pressed", String(indicatorIndex === activeIndex));
    });
    previous.disabled = false;
    next.disabled = false;
    status.firstChild.textContent = `${String(activeIndex + 1).padStart(2, "0")} `;
  };

  const stopAutoplay = () => {
    window.clearInterval(autoplayTimer);
    autoplayTimer = null;
  };
  const startAutoplay = () => {
    if (reducedMotion || document.hidden || keyboardFocusWithin || autoplayTimer) return;
    status.setAttribute("aria-live", "off");
    autoplayTimer = window.setInterval(() => {
      showSlide((activeIndex + 1) % slides.length);
    }, 6500);
  };
  const restartAutoplay = () => {
    stopAutoplay();
    startAutoplay();
  };

  previous.addEventListener("click", () => {
    showSlide((activeIndex - 1 + slides.length) % slides.length);
    restartAutoplay();
  });
  next.addEventListener("click", () => {
    showSlide((activeIndex + 1) % slides.length);
    restartAutoplay();
  });
  indicators.forEach((indicator) => {
    indicator.addEventListener("click", () => {
      showSlide(Number(indicator.dataset.carouselTo));
      restartAutoplay();
    });
  });

  viewport.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showSlide((activeIndex - 1 + slides.length) % slides.length);
      restartAutoplay();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showSlide((activeIndex + 1) % slides.length);
      restartAutoplay();
    } else if (event.key === "Home") {
      event.preventDefault();
      showSlide(0);
      restartAutoplay();
    } else if (event.key === "End") {
      event.preventDefault();
      showSlide(slides.length - 1);
      restartAutoplay();
    }
  });

  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") {
      pointerStartX = event.clientX;
    }
  });
  viewport.addEventListener("pointerup", (event) => {
    if (pointerStartX === null) return;
    const distance = event.clientX - pointerStartX;
    pointerStartX = null;
    if (Math.abs(distance) < 45) return;
    showSlide((activeIndex + (distance < 0 ? 1 : -1) + slides.length) % slides.length);
    restartAutoplay();
  });
  viewport.addEventListener("pointercancel", () => {
    pointerStartX = null;
  });

  carousel.addEventListener("focusin", (event) => {
    if (!event.target.matches(":focus-visible")) return;
    keyboardFocusWithin = true;
    stopAutoplay();
  });
  carousel.addEventListener("focusout", () => {
    window.setTimeout(() => {
      keyboardFocusWithin = Boolean(carousel.querySelector(":focus-visible"));
      if (keyboardFocusWithin) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    }, 0);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  });

  showSlide(0);
  startAutoplay();
});

document.querySelectorAll(".video-frame").forEach((frame) => {
  const source = frame.dataset.video;
  const video = frame.querySelector("video");
  const status = frame.querySelector(".video-placeholder p");

  if (!source || !video) return;

  video.src = source;
  video.addEventListener("canplay", () => {
    frame.classList.add("has-video");
  }, { once: true });
  video.addEventListener("error", () => {
    if (status) status.textContent = "Не удалось загрузить видео";
  });

});

document.querySelectorAll("[data-story-player]").forEach((player) => {
  const frame = player.querySelector("[data-story-frame]");
  const image = frame?.querySelector("img");
  const video = frame?.querySelector("video");
  const title = player.querySelector("[data-story-title]");
  const label = player.querySelector("[data-story-label]");
  const playButton = player.querySelector("[data-story-play]");
  const items = Array.from(player.querySelectorAll("[data-story-index]"));

  if (!frame || !image || !video || !title || !label || !items.length) return;

  const showStory = (item) => {
    if (video.hasAttribute("src")) video.pause();
    frame.classList.remove("has-video");
    video.removeAttribute("src");
    video.load();

    items.forEach((other) => {
      const active = other === item;
      other.classList.toggle("is-active", active);
      other.setAttribute("aria-pressed", String(active));
    });

    image.src = item.querySelector("img").src;
    title.textContent = item.dataset.title;
    label.textContent = item.dataset.label;
    frame.dataset.video = item.dataset.video;
  };

  items.forEach((item) => item.addEventListener("click", () => showStory(item)));

  playButton?.addEventListener("click", () => {
    const source = frame.dataset.video;
    if (!source) {
      title.textContent = "Съёмка занятия появится здесь";
      label.textContent = "Скоро";
      return;
    }
    video.src = source;
    video.play().catch(() => {});
  });

  video.addEventListener("canplay", () => frame.classList.add("has-video"));
});

const revealTargets = document.querySelectorAll(
  ".product-heading, .lesson-gallery .lesson-shot, .difference-heading, .difference-points article, .mentors-heading, .mentor, .video-heading, .pricing-heading, .price-row, .faq-layout, .final-cta"
);

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  revealTargets.forEach((element) => element.classList.add("reveal"));
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((element) => observer.observe(element));
}
