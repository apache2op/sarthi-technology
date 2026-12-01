export function initReceipt() {
  const receipt = document.querySelector<HTMLElement>("[data-receipt]");
  if (!receipt) return;

  const lcpEl = receipt.querySelector<HTMLElement>('[data-metric="lcp"]');
  const clsEl = receipt.querySelector<HTMLElement>('[data-metric="cls"]');
  const transferEl = receipt.querySelector<HTMLElement>('[data-metric="transfer"]');
  const thirdPartyEl = receipt.querySelector<HTMLElement>('[data-metric="third-party"]');
  const cookiesEl = receipt.querySelector<HTMLElement>('[data-metric="cookies"]');
  const statusEl = receipt.querySelector<HTMLElement>("[data-receipt-status]");
  const reload = receipt.querySelector<HTMLButtonElement>("[data-receipt-reload]");

  let lcp = 0;
  let cls = 0;
  let measured = false;

  const setText = (el: HTMLElement | null, value: string) => {
    if (el && el.textContent !== value) el.textContent = value;
  };

  const formatTime = (value: number) => {
    if (!value || !Number.isFinite(value)) return "—";
    if (value < 1) return `${Math.round(value * 1000)} ms`;
    return `${value.toFixed(2)} s`;
  };

  const render = () => {
    setText(lcpEl, formatTime(lcp / 1000));
    setText(clsEl, cls ? cls.toFixed(3) : "0.000");
    if (measured && statusEl) statusEl.textContent = "Measured in this browser. No analytics.";
  };

  try {
    const lcpObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === "largest-contentful-paint") lcp = entry.startTime;
      }
      render();
    });
    lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });
  } catch {
    if (lcpEl) lcpEl.textContent = "n/a";
  }

  try {
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
        if (!shift.hadRecentInput && typeof shift.value === "number") cls += shift.value;
      }
      render();
    });
    clsObserver.observe({ type: "layout-shift", buffered: true });
  } catch {
    if (clsEl) clsEl.textContent = "n/a";
  }

  const updateResources = () => {
    const origin = window.location.origin;
    const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
    const nav = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const all = [...nav, ...resources];
    const sameOrigin = all.filter((entry) => {
      const url = entry.name;
      return url.startsWith(origin) || (!url.startsWith("http") && !url.startsWith("//"));
    });
    const thirdParty = all.filter((entry) => {
      const url = entry.name;
      return url.startsWith("http") && !url.startsWith(origin);
    });
    const total = sameOrigin.reduce((sum, entry) => sum + (entry.transferSize || 0), 0);

    if (transferEl) {
      if (total > 0) {
        const kb = total / 1024;
        transferEl.textContent = kb >= 100 ? `${Math.round(kb)} KB` : `${kb.toFixed(1)} KB`;
      } else {
        transferEl.textContent = "cached";
      }
    }
    if (thirdPartyEl) thirdPartyEl.textContent = String(thirdParty.length);
    if (cookiesEl) {
      const count = document.cookie ? document.cookie.split(";").filter(Boolean).length : 0;
      cookiesEl.textContent = String(count);
    }
    measured = true;
    render();
  };

  const finish = () => {
    window.setTimeout(updateResources, 700);
    window.setTimeout(() => {
      updateResources();
      render();
    }, 1800);
  };

  if (document.readyState === "complete") finish();
  else window.addEventListener("load", finish, { once: true });

  reload?.addEventListener("click", () => window.location.reload());
}
