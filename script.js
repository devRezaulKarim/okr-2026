(function () {
  "use strict";

  const slides = Array.from(document.querySelectorAll(".slide"));
  const total = slides.length;
  const progressBar = document.getElementById("progressBar");
  const prevBtn = document.getElementById("prev");
  const nextBtn = document.getElementById("next");
  const dotsWrap = document.getElementById("dots");
  const currentEl = document.getElementById("current");
  const totalEl = document.getElementById("total");
  const hint = document.getElementById("hint");

  let index = 0;

  if (totalEl) totalEl.textContent = String(total);

  // Build dots
  slides.forEach(function (slide, i) {
    const dot = document.createElement("button");
    const label =
      slide.getAttribute("data-title") ||
      (slide.querySelector("h2, h1") || {}).textContent ||
      "Slide " + (i + 1);
    dot.type = "button";
    dot.setAttribute("aria-label", "Go to slide " + (i + 1) + ": " + label.trim());
    dot.title = label.trim();
    dot.addEventListener("click", function () {
      goTo(i);
    });
    dotsWrap.appendChild(dot);
  });

  const dots = Array.from(dotsWrap.children);

  function goTo(next, opts) {
    const options = opts || {};
    next = Math.max(0, Math.min(total - 1, next));
    if (next === index && !options.force) return;

    slides[index].classList.remove("active");
    dots[index].classList.remove("active");

    index = next;

    slides[index].classList.add("active");
    dots[index].classList.add("active");
    slides[index].scrollTop = 0;

    updateChrome();

    if (hint) hint.classList.add("hidden");

    // Reset the reveal delays by forcing a reflow so animations restart
    if (options.force) {
      void slides[index].offsetWidth;
    }
  }

  function updateChrome() {
    if (progressBar) {
      progressBar.style.transform = "scaleX(" + (index + 1) / total + ")";
    }
    if (currentEl) currentEl.textContent = String(index + 1);
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === total - 1;
    prevBtn.style.opacity = index === 0 ? 0.35 : 1;
    nextBtn.style.opacity = index === total - 1 ? 0.35 : 1;
  }

  function next() {
    goTo(index + 1);
  }

  function prev() {
    goTo(index - 1);
  }

  prevBtn.addEventListener("click", prev);
  nextBtn.addEventListener("click", next);

  // Keyboard navigation
  document.addEventListener("keydown", function (e) {
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
      case "PageDown":
      case " ":
      case "Enter":
        e.preventDefault();
        next();
        break;
      case "ArrowLeft":
      case "ArrowUp":
      case "PageUp":
      case "Backspace":
        e.preventDefault();
        prev();
        break;
      case "Home":
        e.preventDefault();
        goTo(0);
        break;
      case "End":
        e.preventDefault();
        goTo(total - 1);
        break;
      case "f":
      case "F":
        toggleFullscreen();
        break;
    }
  });

  // Touch swipe
  let touchStartX = 0;
  let touchStartY = 0;

  document.addEventListener(
    "touchstart",
    function (e) {
      const t = e.changedTouches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
    },
    { passive: true }
  );

  document.addEventListener(
    "touchend",
    function (e) {
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;

      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) next();
        else prev();
      }
    },
    { passive: true }
  );

  // Click on the outer edges of a slide to navigate (desktop)
  document.getElementById("deck").addEventListener("click", function (e) {
    if (e.target.closest("a, button")) return;
    const rect = this.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x > rect.width * 0.85) next();
    else if (x < rect.width * 0.15) prev();
  });

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(function () {});
    } else {
      document.exitFullscreen().catch(function () {});
    }
  }

  // Init
  dots[0].classList.add("active");
  updateChrome();

  // Deep link support: #3 opens slide 3
  const hash = parseInt(window.location.hash.replace("#", ""), 10);
  if (!isNaN(hash) && hash >= 1 && hash <= total) {
    goTo(hash - 1, { force: true });
  }
})();
