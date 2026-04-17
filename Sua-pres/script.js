const textBatches = document.getElementById("textBatches");
const counterBlock = document.getElementById("counterBlock");
const counterLabel = document.getElementById("counterLabel");
const counterPrefix = document.getElementById("counterPrefix");
const counterValue = document.getElementById("counterValue");
const counterSuffix = document.getElementById("counterSuffix");
const counterFootnote = document.getElementById("counterFootnote");
const revealLayer = document.getElementById("revealLayer");
const cardName = document.getElementById("cardName");
const cardTagline = document.getElementById("cardTagline");
const cardImage = document.getElementById("cardImage");
const endingLayer = document.getElementById("endingLayer");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const playbackFactor = prefersReducedMotion ? 0.03 : 1.35;
const debugScene = new URLSearchParams(window.location.search).get("scene");

const formatNumber = (value) => Math.round(value).toLocaleString("ru-RU");
const easeOutCubic = (value) => 1 - Math.pow(1 - value, 3);
const easeInOutCubic = (value) =>
  value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2;

function scaleTime(ms) {
  return prefersReducedMotion ? Math.min(ms, 80) : Math.round(ms * playbackFactor);
}

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, scaleTime(ms));
  });
}

function clearText() {
  textBatches.innerHTML = "";
}

function createStaticBatch(lines) {
  clearText();

  const batch = document.createElement("div");
  batch.className = "text-batch";

  lines.forEach((line) => {
    const element = document.createElement("div");
    element.className = `line ${line.className || ""} is-visible`.trim();
    element.innerHTML = line.html;
    batch.appendChild(element);
  });

  textBatches.appendChild(batch);
}

function resetCounterState() {
  counterBlock.classList.remove("is-visible");
  counterBlock.setAttribute("aria-hidden", "true");
  counterBlock.dataset.tone = "";
  counterLabel.textContent = "";
  counterPrefix.textContent = "";
  counterValue.textContent = "0";
  counterSuffix.textContent = "";
  counterFootnote.textContent = "";
  document.documentElement.style.setProperty("--counter-scale", "1");
}

function hideCounter(immediate = false) {
  counterBlock.classList.remove("is-visible");
  counterBlock.setAttribute("aria-hidden", "true");

  if (immediate) {
    resetCounterState();
  }
}

async function showMessage(lines, options = {}) {
  const {
    hold = 2400,
    stagger = 120,
    exitDelay = 720,
  } = options;

  hideCounter(true);
  clearText();

  const batch = document.createElement("div");
  batch.className = "text-batch";

  lines.forEach((line, index) => {
    const element = document.createElement("div");
    element.className = `line ${line.className || ""}`.trim();
    element.style.transitionDelay = `${index * stagger}ms`;
    element.innerHTML = line.html;
    batch.appendChild(element);
  });

  textBatches.appendChild(batch);
  await wait(24);

  batch.querySelectorAll(".line").forEach((element) => {
    element.classList.add("is-visible");
  });

  await wait(hold);

  batch.querySelectorAll(".line").forEach((element, index) => {
    element.style.transitionDelay = `${index * 70}ms`;
    element.classList.remove("is-visible");
    element.classList.add("is-leaving");
  });

  await wait(exitDelay);
  clearText();
}

async function animateCounter(config) {
  const {
    label,
    prefix = "",
    suffix = "",
    footnote = "",
    tone = "default",
    start,
    end,
    duration = 3000,
    hold = 1400,
  } = config;

  clearText();
  counterBlock.dataset.tone = tone;
  counterLabel.textContent = label;
  counterPrefix.textContent = prefix;
  counterSuffix.textContent = suffix;
  counterFootnote.textContent = footnote;
  counterValue.textContent = formatNumber(start);
  counterBlock.classList.add("is-visible");
  counterBlock.setAttribute("aria-hidden", "false");

  const totalDuration = scaleTime(duration);
  const direction = end >= start ? 1 : -1;

  await new Promise((resolve) => {
    const startedAt = performance.now();

    const tick = (now) => {
      const rawProgress = Math.min((now - startedAt) / totalDuration, 1);
      const easedProgress = direction > 0
        ? easeOutCubic(rawProgress)
        : easeInOutCubic(rawProgress);
      const current = start + (end - start) * easedProgress;
      const scaled = direction > 0
        ? 1 + easedProgress * 0.24
        : 1.16 - easedProgress * 0.14;

      counterValue.textContent = formatNumber(current);
      document.documentElement.style.setProperty("--counter-scale", scaled.toFixed(3));

      if (rawProgress < 1) {
        requestAnimationFrame(tick);
      } else {
        counterValue.textContent = formatNumber(end);
        resolve();
      }
    };

    requestAnimationFrame(tick);
  });

  await wait(hold);
  hideCounter();
  await wait(560);
  resetCounterState();
}

function resetReveal() {
  revealLayer.classList.remove("is-active");
  revealLayer.setAttribute("aria-hidden", "true");
  cardName.classList.remove("is-visible", "is-out");
  cardTagline.classList.remove("is-visible");
}

async function revealCard() {
  clearText();
  resetCounterState();
  resetReveal();

  revealLayer.classList.add("is-active");
  revealLayer.setAttribute("aria-hidden", "false");

  await wait(2200);
  cardName.classList.add("is-visible");

  await wait(2900);
  cardName.classList.remove("is-visible");
  cardName.classList.add("is-out");

  await wait(650);
  cardTagline.classList.add("is-visible");

  await wait(3600);
  revealLayer.classList.remove("is-active");
  revealLayer.setAttribute("aria-hidden", "true");

  await wait(900);
}

function showEnding() {
  endingLayer.classList.add("is-active");
  endingLayer.setAttribute("aria-hidden", "false");
}

function showStaticCounter(config) {
  const {
    label,
    prefix = "",
    suffix = "",
    footnote = "",
    tone = "default",
    value,
    scale = 1,
  } = config;

  clearText();
  resetReveal();
  endingLayer.classList.remove("is-active");
  endingLayer.setAttribute("aria-hidden", "true");

  counterBlock.dataset.tone = tone;
  counterLabel.textContent = label;
  counterPrefix.textContent = prefix;
  counterSuffix.textContent = suffix;
  counterFootnote.textContent = footnote;
  counterValue.textContent = formatNumber(value);
  counterBlock.classList.add("is-visible");
  counterBlock.setAttribute("aria-hidden", "false");
  document.documentElement.style.setProperty("--counter-scale", String(scale));
}

function runDebugScene(scene) {
  clearText();
  resetCounterState();
  resetReveal();
  endingLayer.classList.remove("is-active");
  endingLayer.setAttribute("aria-hidden", "true");

  switch (scene) {
    case "intro":
      createStaticBatch([
        { html: "Встречайте", className: "medium scene-exclusive-lead" },
        { html: "Эксклюзивную карту", className: "huge outline scene-exclusive-outline" },
        { html: "Первую из розыгрыша...", className: "large accent scene-exclusive-accent" },
      ]);
      break;
    case "price":
      showStaticCounter({
        label: "Её цена",
        suffix: "+ S",
        tone: "price",
        value: 5498,
        scale: 1.08,
      });
      break;
    case "rarity":
      showStaticCounter({
        label: "На всём MB всего",
        footnote: "таких карт",
        tone: "rarity",
        value: 87,
        scale: 1.02,
      });
      break;
    case "reveal":
      revealLayer.classList.add("is-active");
      revealLayer.setAttribute("aria-hidden", "false");
      cardTagline.classList.add("is-visible");
      break;
    case "ending":
      showEnding();
      break;
    default:
      createStaticBatch([
        { html: "Привет, Кит", className: "large" },
      ]);
      break;
  }
}

async function runSequence() {
  endingLayer.classList.remove("is-active");
  endingLayer.setAttribute("aria-hidden", "true");
  clearText();
  resetCounterState();
  resetReveal();

  await wait(360);

  await showMessage(
    [
      { html: "Привет, Кит", className: "large" },
    ],
    { hold: 1750 }
  );

  await showMessage(
    [
      { html: "Помнишь того самого...", className: "small whisper" },
      { html: "<span class='outline'>тайного спонсора</span>?", className: "large" },
    ],
    { hold: 2500 }
  );

  await showMessage(
    [
      { html: "Готовится к...", className: "medium faint scene-return-lead" },
      { html: "ВОЗВРАЩЕНИЮ!", className: "massive accent scene-return-main" },
    ],
    { hold: 2450, stagger: 170 }
  );

  await showMessage(
    [
      { html: "Абсолютный уровень", className: "large" },
      { html: "Невозможно дорогие карты", className: "medium accent" },
      { html: "Розыгрыш масштаба, который ещё <span class='slash'>MB</span> не видел", className: "small" },
    ],
    { hold: 3000 }
  );

  await showMessage(
    [
      { html: "Подарки, которые не дарят вам на дни рождения", className: "medium" },
      { html: "НО ПОДАРИМ МЫ!", className: "huge accent" },
    ],
    { hold: 2500, stagger: 180 }
  );

  await showMessage(
    [
      { html: "Первый спойлер", className: "eyebrow" },
      { html: "ОДНА из топовых карт", className: "large" },
      { html: "Прямо сейчас. Прямо здесь.", className: "medium accent" },
    ],
    { hold: 2600 }
  );

  await showMessage(
    [
      { html: "Встречайте", className: "medium scene-exclusive-lead" },
      { html: "Эксклюзивную карту", className: "huge outline scene-exclusive-outline" },
      { html: "Первую из розыгрыша...", className: "large accent scene-exclusive-accent" },
    ],
    { hold: 2900, stagger: 140 }
  );

  await animateCounter({
    label: "Её цена",
    start: 1,
    end: 5498,
    suffix: "+ S",
    tone: "price",
    duration: 3400,
    hold: 1600,
  });

  await animateCounter({
    label: "На всём MB всего",
    start: 10000,
    end: 87,
    footnote: "таких карт",
    tone: "rarity",
    duration: 3100,
    hold: 1700,
  });

  await showMessage(
    [
      { html: "И БОЛЬШЕ НЕ БУДЕТ!", className: "huge accent" },
      { html: "Уже догадались?", className: "large" },
      { html: "От вашей тайной <span class='whisper'>~</span>", className: "medium faint" },
    ],
    { hold: 2800, stagger: 170 }
  );

  await revealCard();
  showEnding();
}

async function preloadCard() {
  if (cardImage.complete) {
    return;
  }

  await new Promise((resolve) => {
    cardImage.addEventListener("load", resolve, { once: true });
    cardImage.addEventListener("error", resolve, { once: true });
  });
}

window.addEventListener("load", async () => {
  await preloadCard();

  if (debugScene) {
    runDebugScene(debugScene);
    return;
  }

  await runSequence();
});
