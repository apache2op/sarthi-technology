import { initUI } from "./ui";
import { initWheel } from "./wheel";
import { initServiceRecord } from "./service-record";
import { initReceipt } from "./receipt";
import { initBrief } from "./brief";
import { initMotion } from "./motion";
import { initCursor } from "./cursor";
import { initScrollRail } from "./scroll-rail";

const boot = () => {
  initUI();
  initWheel();
  initServiceRecord();
  initReceipt();
  initBrief();
  initMotion();
  initCursor();
  initScrollRail();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
