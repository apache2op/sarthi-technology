export function initWheel() {
  const figure = document.querySelector<HTMLElement>("[data-wheel]");
  if (!figure) return;

  const dial = figure.querySelector<HTMLElement>(".wheel");
  const title = figure.querySelector<HTMLElement>("[data-wheel-title]");
  const desc = figure.querySelector<HTMLElement>("[data-wheel-desc]");
  const links = Array.from(figure.querySelectorAll<HTMLAnchorElement>("[data-wheel-stage]"));
  const quadrants = Array.from(figure.querySelectorAll<SVGElement>(".wheel__quadrant"));

  if (!dial || !links.length) return;

  const defaultTitle = title?.textContent ?? "In service";
  const defaultDesc = desc?.textContent ?? "Four stages · one partner";

  const reset = () => {
    delete dial.dataset.active;
    links.forEach((link) => link.classList.remove("is-active"));
    quadrants.forEach((q) => q.classList.remove("is-active"));
    if (title) title.textContent = defaultTitle;
    if (desc) desc.textContent = defaultDesc;
  };

  const activate = (link: HTMLAnchorElement) => {
    const stage = link.dataset.wheelStage;
    if (!stage) return;

    dial.dataset.active = stage;
    links.forEach((item) => item.classList.toggle("is-active", item === link));
    quadrants.forEach((q) => {
      q.classList.toggle("is-active", q.getAttribute("data-quadrant") === stage);
    });
    if (title) title.textContent = link.dataset.name ?? "";
    if (desc) desc.textContent = link.dataset.desc ?? "";
  };

  links.forEach((link) => {
    link.addEventListener("pointerenter", () => activate(link));
    link.addEventListener("focus", () => activate(link));
    link.addEventListener("pointerleave", () => {
      if (document.activeElement !== link) reset();
    });
    link.addEventListener("blur", reset);
  });

  figure.addEventListener("pointerleave", () => {
    if (!figure.contains(document.activeElement)) reset();
  });
}
