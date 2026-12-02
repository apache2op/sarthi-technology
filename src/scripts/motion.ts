const softEase = "cubic-bezier(0.25, 0.1, 0.25, 1)";

export function initMotion() {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");
  const coarsePointer = window.matchMedia("(pointer: coarse)");

  // Wave dividers draw once when they enter the viewport. Static without JS.
  const waves = Array.from(document.querySelectorAll<HTMLElement>("[data-wave]"));
  if (!reduced.matches && "IntersectionObserver" in window) {
    const waveObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const path = entry.target.querySelector<SVGPathElement>("path");
          if (path) {
            path.style.strokeDasharray = "1";
            path.style.strokeDashoffset = "1";
            path.style.transition = `stroke-dashoffset 900ms ${softEase}`;
            requestAnimationFrame(() => {
              path.style.strokeDashoffset = "0";
            });
          }
          waveObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.15 },
    );
    waves.forEach((wave) => waveObserver.observe(wave));
  }

  if (!hero || reduced.matches) return;

  const toggle = hero.querySelector<HTMLButtonElement>("[data-motion-toggle]");
  const label = hero.querySelector<HTMLElement>("[data-motion-label]");
  const icon = hero.querySelector<HTMLElement>("[data-motion-icon]");

  toggle?.addEventListener("click", () => {
    const paused = hero.classList.toggle("motion-paused");
    toggle.setAttribute("aria-pressed", paused ? "true" : "false");
    if (label) label.textContent = paused ? "Resume motion" : "Pause motion";
    if (icon) icon.textContent = paused ? "▶" : "Ⅱ";
  });

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let pointerFrame = 0;
  let scrollFrame = 0;

  const renderPointer = () => {
    pointerFrame = 0;
    currentX += (targetX - currentX) * 0.16;
    currentY += (targetY - currentY) * 0.16;
    hero.style.setProperty("--hero-px", currentX.toFixed(3));
    hero.style.setProperty("--hero-py", currentY.toFixed(3));

    if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
      pointerFrame = window.requestAnimationFrame(renderPointer);
    }
  };

  const queuePointer = () => {
    if (!pointerFrame) pointerFrame = window.requestAnimationFrame(renderPointer);
  };

  if (finePointer.matches) {
    hero.addEventListener(
      "pointermove",
      (event) => {
        const rect = hero.getBoundingClientRect();
        targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
        targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
        queuePointer();
      },
      { passive: true },
    );

    hero.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      queuePointer();
    });
  }

  const updateScroll = () => {
    scrollFrame = 0;
    if (coarsePointer.matches) {
      hero.style.setProperty("--hero-fade", "1");
      return;
    }
    const progress = Math.min(1, Math.max(0, window.scrollY / 600));
    hero.style.setProperty("--hero-fade", (1 - progress).toFixed(3));
  };

  const onScroll = () => {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScroll);
  };

  updateScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if ("IntersectionObserver" in window) {
    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        hero.classList.toggle("motion-offscreen", !entry.isIntersecting);
      },
      { threshold: 0.02 },
    );
    visibility.observe(hero);
  }

  reduced.addEventListener("change", (event) => {
    if (event.matches) {
      hero.style.removeProperty("--hero-px");
      hero.style.removeProperty("--hero-py");
      hero.style.removeProperty("--hero-fade");
    }
  });
}
