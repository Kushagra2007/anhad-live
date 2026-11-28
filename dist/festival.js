"use strict";
document.documentElement.classList.add("js");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-nav");
function setMenu(open, restoreFocus = false) {
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  navigation.classList.toggle("is-open", open);
  if (restoreFocus) menuButton.focus();
}
menuButton.addEventListener("click", () =>
  setMenu(menuButton.getAttribute("aria-expanded") !== "true"),
);
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".site-head")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuButton.getAttribute("aria-expanded") === "true"
  )
    setMenu(false, true);
});
matchMedia("(min-width: 821px)").addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

const timeZone = "Asia/Kolkata";
const until = Date.parse(document.body.dataset.start + "T00:00:00+05:30");
const finish =
  Date.parse(document.body.dataset.end + "T00:00:00+05:30") + 86400000;
const clock = document.getElementById("clock");
const countHeading = document.getElementById("count-heading");
clock.replaceChildren();
countHeading.textContent = "The festival begins in";
const labels = [
  ["Days", "days"],
  ["Hrs", "hours"],
  ["Min", "minutes"],
  ["Sec", "seconds"],
];
const values = labels.map(([label, full]) => {
  const part = document.createElement("span");
  const number = document.createElement("b");
  const unit = document.createElement("span");
  unit.textContent = label;
  unit.setAttribute("aria-hidden", "true");
  const accessibleUnit = document.createElement("span");
  accessibleUnit.className = "sr-only";
  accessibleUnit.textContent = " " + full;
  part.append(number, unit, accessibleUnit);
  clock.append(part);
  return number;
});
function updateClock() {
  const now = Date.now();
  if (now >= until) {
    countHeading.textContent =
      now < finish ? "The festival is here" : "The 2026 festival has concluded";
    clock.hidden = true;
    return;
  }
  const seconds = Math.ceil((until - now) / 1000);
  const parts = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
  parts.forEach((value, i) => {
    const display = String(value).padStart(2, "0");
    if (values[i].textContent !== display) values[i].textContent = display;
  });
}
updateClock();
let clockTimer = 0;
function scheduleClock() {
  window.clearInterval(clockTimer);
  if (!document.hidden && Date.now() < finish) {
    updateClock();
    clockTimer = window.setInterval(
      () => {
        updateClock();
        if (Date.now() >= finish) window.clearInterval(clockTimer);
      },
      Date.now() < until ? 1000 : 60000,
    );
  }
}
document.addEventListener("visibilitychange", () => {
  updateClock();
  scheduleClock();
});
scheduleClock();

const tabList = document.querySelector(".schedule-tabs");
const tabs = [...tabList.querySelectorAll(".day-tab")];
const panels = tabs.map((tab) =>
  document.getElementById("schedule-" + tab.dataset.day),
);
tabList.setAttribute("role", "tablist");
tabs.forEach((tab, i) => {
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panels[i].id);
  panels[i].setAttribute("role", "tabpanel");
  panels[i].tabIndex = 0;
});
function selectDay(index, changeAddress = false) {
  tabs.forEach((tab, i) => {
    tab.setAttribute("aria-selected", String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
    panels[i].hidden = i !== index;
  });
  if (changeAddress) history.replaceState(null, "", "#" + panels[index].id);
}
function hashDay() {
  return panels.findIndex((panel) => "#" + panel.id === location.hash);
}
const thisDate = new Intl.DateTimeFormat("en-CA", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());
const todayIndex = Math.round(
  (Date.parse(thisDate + "T00:00:00+05:30") - until) / 86400000,
);
selectDay(
  hashDay() >= 0
    ? hashDay()
    : todayIndex >= 0 && todayIndex < tabs.length
      ? todayIndex
      : 0,
);
tabList.addEventListener("click", (event) => {
  const tab = event.target.closest(".day-tab");
  if (!tab) return;
  event.preventDefault();
  selectDay(tabs.indexOf(tab), true);
});
tabList.addEventListener("keydown", (event) => {
  const i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  const keyIndices = {
    ArrowRight: (i + 1) % tabs.length,
    ArrowLeft: (i + tabs.length - 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  };
  if (!(event.key in keyIndices)) return;
  event.preventDefault();
  selectDay(keyIndices[event.key], true);
  tabs[keyIndices[event.key]].focus();
});
function openSchedule(id) {
  const i = panels.findIndex((panel) => panel.id === id);
  if (i < 0) return;
  selectDay(i);
  document.getElementById("schedule").scrollIntoView({ block: "start" });
}
document.querySelectorAll(".day-link").forEach((link) =>
  link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    history.pushState(null, "", link.hash);
    openSchedule(link.hash.slice(1));
    tabs[hashDay()].focus({ preventScroll: true });
  }),
);
window.addEventListener("hashchange", () => {
  if (hashDay() >= 0) openSchedule(location.hash.slice(1));
});
if (hashDay() >= 0)
  requestAnimationFrame(() => openSchedule(location.hash.slice(1)));

const viewer = document.getElementById("art-dialog");
const plates = [...document.querySelectorAll(".plate")];
let selected = 0;
let opener = null;
function loadPlate(i) {
  selected = (i + plates.length) % plates.length;
  const plate = plates[selected];
  const image = document.getElementById("dialog-image");
  image.src = plate.href;
  image.alt = plate.querySelector("img").alt;
  document.getElementById("art-caption").textContent = plate.dataset.label;
  document.getElementById("art-position").textContent =
    selected + 1 + " of " + plates.length;
}
if (typeof viewer.showModal === "function") {
  plates.forEach((plate, i) =>
    plate.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      opener = plate;
      loadPlate(i);
      viewer.showModal();
      viewer.querySelector(".close-art").focus();
      document.body.classList.add("dialog-open");
    }),
  );
  viewer
    .querySelector(".close-art")
    .addEventListener("click", () => viewer.close());
  viewer
    .querySelectorAll("[data-step]")
    .forEach((btn) =>
      btn.addEventListener("click", () =>
        loadPlate(selected + Number(btn.dataset.step)),
      ),
    );
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      loadPlate(selected + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  viewer.addEventListener("click", (event) => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      viewer.close();
  });
  viewer.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    opener?.focus({ preventScroll: true });
  });
}

if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const stage = document.querySelector(".stage");
  stage.classList.add("motion-ready");
  const observeStage = new IntersectionObserver(([entry]) => {
    stage.classList.toggle("motion-paused", !entry.isIntersecting);
  });
  observeStage.observe(stage);
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("enter-page");
        reveal.unobserve(entry.target);
      }
    },
    { threshold: 0.1 },
  );
  document
    .querySelectorAll(
      ".day-card, .section-intro, .gallery-grid figure, .about-layout, .event, .schedule-intro, .schedule-programme, .reg-inner",
    )
    .forEach((node) => reveal.observe(node));
}

// The CSS fallback also hides the opening if a script is delayed.
const curtain = document.querySelector(".royal-curtain");
if (document.documentElement.classList.contains("with-curtain")) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const skip = curtain.querySelector(".skip-curtain");
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  function dismissCurtain() {
    const returnFocus = document.activeElement === skip;
    // Keep the hero entrance class to avoid restarting its animations.
    curtain.hidden = true;
    listeners.abort();
    clearTimeout(safetyTimer);
    if (returnFocus)
      document.querySelector(".brand").focus({ preventScroll: true });
  }
  const safetyTimer = setTimeout(dismissCurtain, 2700);
  skip.addEventListener("click", dismissCurtain, options);
  curtain.addEventListener(
    "animationend",
    (event) => {
      if (event.animationName === "curtain-finished") dismissCurtain();
    },
    options,
  );
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" || event.key === "Tab") dismissCurtain();
    },
    options,
  );
  window.addEventListener("scroll", dismissCurtain, {
    ...options,
    passive: true,
  });
  window.addEventListener("hashchange", dismissCurtain, options);
  window.addEventListener("pagehide", dismissCurtain, options);
  motionPreference.addEventListener("change", dismissCurtain, options);
}
