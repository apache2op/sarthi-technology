export function initServiceRecord() {
  const record = document.querySelector<HTMLElement>("[data-record]");
  if (!record) return;

  const tabs = Array.from(record.querySelectorAll<HTMLButtonElement>("[data-record-tab]"));
  const entries = Array.from(record.querySelectorAll<HTMLElement>("[data-record-entry]"));
  const parts = Array.from(record.querySelectorAll<HTMLElement>("[data-part]"));
  const routes = Array.from(record.querySelectorAll<HTMLElement>("[data-route]"));
  const log = record.querySelector<HTMLElement>(".record__log");
  const day = record.querySelector<HTMLElement>("[data-record-day]");
  const index = record.querySelector<HTMLElement>("[data-record-index]");
  const status = record.querySelector<HTMLElement>("[data-record-status]");
  const play = record.querySelector<HTMLButtonElement>("[data-record-play]");
  const playLabel = record.querySelector<HTMLElement>("[data-record-play-label]");
  const playIcon = record.querySelector<HTMLElement>("[data-record-play-icon]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!tabs.length || !entries.length) return;

  let current = 1;
  let timer: number | undefined;
  let playing = false;

  const stopPlayback = () => {
    if (timer) window.clearInterval(timer);
    timer = undefined;
    playing = false;
    if (play) play.setAttribute("aria-pressed", "false");
    if (playLabel) playLabel.textContent = "Play the first 1,000 days";
    if (playIcon) playIcon.textContent = "▶";
  };

  const setStage = (stage: number, focusTab = false) => {
    current = Math.min(Math.max(stage, 1), tabs.length);

    tabs.forEach((tab, i) => {
      const active = i + 1 === current;
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });

    entries.forEach((entry, i) => {
      const active = i + 1 === current;
      entry.hidden = !active;
      entry.classList.toggle("is-on", active);
    });

    parts.forEach((part) => {
      const from = Number(part.dataset.from ?? 0);
      part.classList.toggle("is-on", from <= current);
      part.classList.toggle("is-new", current > 1 && from === current);
    });

    routes.forEach((route) => {
      const from = Number(route.dataset.from ?? 0);
      route.classList.toggle("is-on", from <= current);
      route.classList.toggle("is-new", current > 1 && from === current);
    });

    const entry = entries[current - 1];
    const activeTab = tabs[current - 1];
    if (day) day.textContent = activeTab.textContent?.trim() ?? "";
    if (index) index.textContent = `${String(current).padStart(2, "0")} / ${String(tabs.length).padStart(2, "0")}`;
    if (log) log.setAttribute("aria-labelledby", activeTab.id);
    if (status && entry) {
      const title = entry.querySelector("h3")?.textContent?.trim() ?? "";
      status.textContent = `Showing ${activeTab.textContent?.trim() ?? ""}: ${title}`;
    }
    record.style.setProperty("--record-progress", `${(current / tabs.length) * 100}%`);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => {
      stopPlayback();
      setStage(i + 1);
    });
  });

  const tablist = record.querySelector<HTMLElement>(".record__tabs");
  tablist?.addEventListener("keydown", (event) => {
    const key = event.key;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
    event.preventDefault();
    const currentIndex = tabs.findIndex((tab) => tab.tabIndex === 0);
    let next = currentIndex < 0 ? 0 : currentIndex;
    if (key === "ArrowLeft") next = (next - 1 + tabs.length) % tabs.length;
    if (key === "ArrowRight") next = (next + 1) % tabs.length;
    if (key === "Home") next = 0;
    if (key === "End") next = tabs.length - 1;
    stopPlayback();
    setStage(next + 1, true);
  });

  if (play) {
    play.addEventListener("click", () => {
      if (reducedMotion.matches) {
        setStage(current === tabs.length ? 1 : current + 1, false);
        return;
      }
      if (playing) {
        stopPlayback();
        return;
      }
      if (current === tabs.length) setStage(1);
      playing = true;
      play.setAttribute("aria-pressed", "true");
      if (playLabel) playLabel.textContent = "Pause the record";
      if (playIcon) playIcon.textContent = "Ⅱ";
      timer = window.setInterval(() => {
        if (!playing) return;
        if (current >= tabs.length) {
          stopPlayback();
          return;
        }
        setStage(current + 1);
      }, 2300);
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopPlayback();
  });

  setStage(1);
}
