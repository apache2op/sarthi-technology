type RailSection = {
  el: HTMLElement;
  label: string;
};

const normalise = (value: string) => value.replace(/\s+/g, " ").trim();

const labelFor = (el: HTMLElement) => {
  const explicit = el.dataset.scrollLabel;
  if (explicit) return normalise(explicit);

  const sheet = el.querySelector<HTMLElement>(".section-head__sheet .mono");
  if (sheet) {
    const name = sheet.textContent?.split("/")[0] ?? "";
    if (normalise(name)) return normalise(name);
  }

  const heading = el.querySelector<HTMLElement>("h2, h1");
  if (heading) {
    const name = normalise(heading.textContent ?? "").replace(/[.。]$/, "");
    if (name) return name.length > 38 ? `${name.slice(0, 35).trim()}…` : name;
  }

  if (el.id) return normalise(el.id.replace(/-/g, " "));

  return "Sarthi";
};

export function initScrollRail() {
  const rail = document.querySelector<HTMLElement>("[data-scroll-rail]");
  if (!rail) return;

  const label = rail.querySelector<HTMLElement>("[data-scroll-label]");
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>(
      "main [data-scroll-label], main > section, footer[data-scroll-label]",
    ),
  );

  const seen = new Set<HTMLElement>();
  const sections: RailSection[] = [];
  for (const el of nodes) {
    if (seen.has(el)) continue;
    seen.add(el);
    const name = labelFor(el);
    if (name) sections.push({ el, label: name });
  }

  if (!sections.length) {
    rail.remove();
    return;
  }

  let currentLabel = "";
  let labelTimer = 0;
  let frame = 0;

  const showLabel = () => {
    if (!label) return;
    rail.classList.add("is-label-visible");
    window.clearTimeout(labelTimer);
    labelTimer = window.setTimeout(() => {
      rail.classList.remove("is-label-visible");
    }, 1100);
  };

  const update = (reveal = false) => {
    frame = 0;
    const doc = document.documentElement;
    const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    const anchor = window.innerHeight * 0.34;

    rail.style.setProperty("--scroll-progress", progress.toFixed(4));
    rail.classList.toggle("is-ready", maxScroll > 8);

    let active = sections[0]?.label ?? "";
    for (const section of sections) {
      if (section.el.getBoundingClientRect().top <= anchor) active = section.label;
    }

    if (maxScroll > 8 && window.scrollY >= maxScroll - 2) {
      active = sections[sections.length - 1].label;
    }

    if (active && active !== currentLabel) {
      currentLabel = active;
      if (label) label.textContent = active;
    }

    if (reveal) showLabel();
  };

  const onScroll = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => update(true));
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => update(), { passive: true });
  window.addEventListener("hashchange", () => update(true));

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(() => update());
    observer.observe(document.body);
  }

  void document.fonts?.ready.then(() => update());
  update();
}
