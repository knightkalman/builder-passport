const PAGES = [
  "images/ai-studio-2026-builder-passport-1.png",
  "images/ai-studio-2026-builder-passport-2.png",
  "images/ai-studio-2026-builder-passport-3.png",
  "images/ai-studio-2026-builder-passport-4.png",
  "images/ai-studio-2026-builder-passport-5.png",
  "images/ai-studio-2026-builder-passport-6.png",
  "images/ai-studio-2026-builder-passport-7.png",
  "images/ai-studio-2026-builder-passport-8.png",
  "images/ai-studio-2026-builder-passport-9.png",
];

const FLIP_DURATION_MS = 420;

const currentSpread = document.getElementById("current-spread");
const flipLayer = document.getElementById("flip-layer");
const baseLeftImg = document.getElementById("base-left-img");
const baseRightImg = document.getElementById("base-right-img");
const leafFrontImg = document.getElementById("leaf-front-img");
const leafBackImg = document.getElementById("leaf-back-img");
const navPrev = document.getElementById("nav-prev");
const navNext = document.getElementById("nav-next");
const dotsContainer = document.getElementById("dots");
const counterEl = document.getElementById("counter");
const viewer = document.getElementById("viewer");

let currentIndex = 0;
let isAnimating = false;
let flipTimer = null;

// Preload all passport spreads for instant, flicker-free flips
PAGES.forEach((src) => {
  const img = new Image();
  img.src = src;
});

function buildDots() {
  dotsContainer.innerHTML = "";
  PAGES.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Go to page ${idx + 1}`);
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      goToPage(idx);
    });
    dotsContainer.appendChild(dot);
  });
}

function updateUI() {
  currentSpread.src = PAGES[currentIndex];
  currentSpread.alt = `Builder Passport page ${currentIndex + 1} of ${PAGES.length}`;
  navPrev.disabled = currentIndex === 0;
  navNext.disabled = currentIndex === PAGES.length - 1;
  counterEl.textContent = `${currentIndex + 1} / ${PAGES.length}`;

  const dots = dotsContainer.querySelectorAll(".dot");
  dots.forEach((dot, idx) => {
    const active = idx === currentIndex;
    dot.classList.toggle("is-active", active);
    dot.setAttribute("aria-selected", active ? "true" : "false");
  });
}

function finishFlip(targetIndex) {
  if (flipTimer) {
    clearTimeout(flipTimer);
    flipTimer = null;
  }
  currentIndex = targetIndex;
  updateUI();
  flipLayer.classList.remove("is-active", "is-animating", "dir-next", "dir-prev");
  isAnimating = false;
}

function flipTo(targetIndex) {
  if (targetIndex < 0 || targetIndex >= PAGES.length || targetIndex === currentIndex) {
    return;
  }

  if (isAnimating) {
    finishFlip(currentIndex);
  }

  const direction = targetIndex > currentIndex ? "next" : "prev";
  const fromSrc = PAGES[currentIndex];
  const toSrc = PAGES[targetIndex];

  isAnimating = true;

  if (direction === "next") {
    baseLeftImg.src = fromSrc;
    baseRightImg.src = toSrc;
    leafFrontImg.src = fromSrc;
    leafBackImg.src = toSrc;
  } else {
    baseLeftImg.src = toSrc;
    baseRightImg.src = fromSrc;
    leafFrontImg.src = fromSrc;
    leafBackImg.src = toSrc;
  }

  flipLayer.classList.remove("dir-next", "dir-prev", "is-animating");
  flipLayer.classList.add("is-active", direction === "next" ? "dir-next" : "dir-prev");

  // Force reflow so animation restarts cleanly
  void flipLayer.offsetWidth;
  flipLayer.classList.add("is-animating");

  flipTimer = setTimeout(() => {
    finishFlip(targetIndex);
  }, FLIP_DURATION_MS);
}

function goToPage(targetIndex) {
  flipTo(targetIndex);
}

navPrev.addEventListener("click", () => flipTo(currentIndex - 1));
navNext.addEventListener("click", () => flipTo(currentIndex + 1));

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
    e.preventDefault();
    flipTo(currentIndex + 1);
  } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
    e.preventDefault();
    flipTo(currentIndex - 1);
  } else if (e.key === "Home") {
    e.preventDefault();
    flipTo(0);
  } else if (e.key === "End") {
    e.preventDefault();
    flipTo(PAGES.length - 1);
  }
});

// Touch swipe support
let touchStartX = null;
viewer.addEventListener(
  "touchstart",
  (e) => {
    if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
    }
  },
  { passive: true }
);

viewer.addEventListener(
  "touchend",
  (e) => {
    if (touchStartX === null || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 40) {
      if (dx < 0) {
        flipTo(currentIndex + 1);
      } else {
        flipTo(currentIndex - 1);
      }
    }
  },
  { passive: true }
);

buildDots();
updateUI();
