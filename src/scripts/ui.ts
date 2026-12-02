let frame = 0;

export function initUI() {
  const header = document.querySelector<HTMLElement>("[data-header]");
  const menu = document.querySelector<HTMLDetailsElement>("[data-menu]");
  const main = document.getElementById("main");
  const footer = document.querySelector<HTMLElement>(".site-footer");

  const updateHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  const onScroll = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      updateHeader();
      frame = 0;
    });
  };

  updateHeader();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (!menu) return;

  const summary = menu.querySelector<HTMLElement>("summary");
  let lastFocused: HTMLElement | null = null;
  let scrollLocked = false;

  const lockPage = () => {
    if (scrollLocked) return;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");
    scrollLocked = true;
  };

  const unlockPage = () => {
    if (!scrollLocked) return;
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
    main?.removeAttribute("inert");
    footer?.removeAttribute("inert");
    scrollLocked = false;
  };

  menu.addEventListener("toggle", () => {
    if (menu.open) {
      lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : summary;
      lockPage();
      window.requestAnimationFrame(() => {
        menu.querySelector<HTMLElement>(".menu__link")?.focus({ preventScroll: true });
      });
    } else {
      unlockPage();
      if (lastFocused && document.contains(lastFocused)) {
        lastFocused.focus({ preventScroll: true });
      } else {
        summary?.focus({ preventScroll: true });
      }
    }
  });

  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      event.preventDefault();
      menu.open = false;
      summary?.focus({ preventScroll: true });
    }
  });

  menu.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((link) => {
    link.addEventListener("click", () => {
      if (link.getAttribute("href")?.startsWith("#")) menu.open = false;
    });
  });

  const desktop = window.matchMedia("(min-width: 981px)");
  const onDesktop = (event: MediaQueryListEvent) => {
    if (event.matches && menu.open) menu.open = false;
  };
  desktop.addEventListener("change", onDesktop);

  window.addEventListener("pageshow", () => {
    if (menu.open) menu.open = false;
    unlockPage();
  });
}
