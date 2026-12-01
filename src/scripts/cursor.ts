export function initCursor() {
  if (typeof window === "undefined") return;

  const finePointer = window.matchMedia("(pointer: fine)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!finePointer.matches || reduced.matches) return;

  const follower = document.createElement("div");
  follower.className = "cursor-follower";
  follower.setAttribute("aria-hidden", "true");
  document.body.appendChild(follower);
  document.documentElement.classList.add("cursor-enabled");

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;
  let frame = 0;
  let visible = false;

  const render = () => {
    frame = 0;
    currentX += (targetX - currentX) * 0.22;
    currentY += (targetY - currentY) * 0.22;
    follower.style.setProperty("--cursor-x", `${currentX}px`);
    follower.style.setProperty("--cursor-y", `${currentY}px`);

    if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
      frame = window.requestAnimationFrame(render);
    }
  };

  const queue = () => {
    if (!frame) frame = window.requestAnimationFrame(render);
  };

  const onMove = (event: PointerEvent) => {
    targetX = event.clientX;
    targetY = event.clientY;
    if (!visible) {
      visible = true;
      follower.classList.add("is-visible");
    }

    const target = event.target instanceof Element ? event.target : null;
    const textTarget = target?.closest("input, textarea, select, option");
    const interactiveTarget = target?.closest(
      'a, button, summary, [role="button"], [data-interactive="true"]',
    );

    follower.classList.toggle("is-text", Boolean(textTarget));
    follower.classList.toggle("is-hover", Boolean(interactiveTarget) && !textTarget);
    queue();
  };

  const onLeave = () => {
    visible = false;
    follower.classList.remove("is-visible", "is-hover", "is-text");
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerleave", onLeave);
  window.addEventListener("blur", onLeave);

  const onPreferenceChange = () => {
    if (!reduced.matches) return;
    document.documentElement.classList.remove("cursor-enabled");
    follower.remove();
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("blur", onLeave);
  };

  reduced.addEventListener("change", onPreferenceChange);
}
