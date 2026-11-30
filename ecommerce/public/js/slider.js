(() => {
  const INTERVAL = 6000;

  const slider = document.querySelector(".hero-slider");
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll(".slide"));
  const dotsWrap = slider.querySelector(".dots");
  const prevBtn = slider.querySelector(".slider-btn.prev");
  const nextBtn = slider.querySelector(".slider-btn.next");

  if (!slides.length || !dotsWrap) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Start on whichever slide already has "active" in the HTML
  let current = Math.max(0, slides.findIndex((s) => s.classList.contains("active")));
  let timer = null;
  let paused = false;

  // Build one dot per slide
  const dots = slides.map((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot";
    dot.setAttribute("aria-label", `Show slide ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
    return dot;
  });

  function render() {
    slides.forEach((slide, i) => {
      const isActive = i === current;
      slide.classList.toggle("active", isActive);
      dots[i].classList.toggle("active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });
  }

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    render();
    restartTimer();
  }

  function restartTimer() {
    clearInterval(timer);
    if (reduceMotion || paused) return;
    timer = setInterval(() => goTo(current + 1), INTERVAL);
  }

  prevBtn?.addEventListener("click", () => goTo(current - 1));
  nextBtn?.addEventListener("click", () => goTo(current + 1));

  // Pause while the mouse is over the slider
  slider.addEventListener("mouseenter", () => {
    paused = true;
    clearInterval(timer);
  });
  slider.addEventListener("mouseleave", () => {
    paused = false;
    restartTimer();
  });

  render();
  restartTimer();
})();