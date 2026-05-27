/* global window, document, localStorage */

(function () {
  const STORAGE_KEY = "quizshow:v1";

  /** @typedef {"red"|"yellow"|"blue"} ColorKey */

  /** @returns {{names: Record<ColorKey,string>, scores: Record<ColorKey,number>}} */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const next = defaultState();

      if (parsed && typeof parsed === "object") {
        if (parsed.names && typeof parsed.names === "object") {
          for (const k of ["red", "yellow", "blue"]) {
            if (typeof parsed.names[k] === "string" && parsed.names[k].trim()) {
              next.names[k] = parsed.names[k].trim();
            }
          }
        }
        if (parsed.scores && typeof parsed.scores === "object") {
          for (const k of ["red", "yellow", "blue"]) {
            const v = parsed.scores[k];
            if (typeof v === "number" && Number.isFinite(v)) next.scores[k] = v;
          }
        }
      }
      return next;
    } catch {
      return defaultState();
    }
  }

  /** @returns {{names: Record<ColorKey,string>, scores: Record<ColorKey,number>}} */
  function defaultState() {
    return {
      names: { red: "Red", yellow: "Yellow", blue: "Blue" },
      scores: { red: 0, yellow: 0, blue: 0 },
    };
  }

  /** @param {{names: Record<ColorKey,string>, scores: Record<ColorKey,number>}} state */
  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  /** @param {number} n */
  function formatInt(n) {
    if (!Number.isFinite(n)) return "0";
    return String(Math.trunc(n));
  }

  /** @param {ColorKey} color */
  function colorMeta(color) {
    switch (color) {
      case "red":
        return { label: "Red", accentClass: "accent-red" };
      case "yellow":
        return { label: "Yellow", accentClass: "accent-yellow" };
      case "blue":
        return { label: "Blue", accentClass: "accent-blue" };
      default:
        return { label: "Contestant", accentClass: "" };
    }
  }

  /** @param {ColorKey} color */
  function cardTemplate(color) {
    const { label, accentClass } = colorMeta(color);
    return `
      <article class="card ${accentClass}" data-color="${color}">
        <div class="cardTop">
          <h2 class="name" data-role="name"></h2>
          <span class="badge">${label}</span>
        </div>

        <div class="scoreBox">
          <div class="scoreLabel">Total</div>
          <div class="scoreValue" data-role="score">0</div>
        </div>

        <div class="actions">
          <div class="actionRow">
            <button class="button primary" type="button" data-action="add10">+10 Correct</button>
            <button class="button primary" type="button" data-action="add20">+20 Laugh</button>
          </div>

          <div class="customRow">
            <input class="input customInput" inputmode="numeric" type="number" step="1" placeholder="Custom (e.g. 5 or -3)" data-role="custom" />
            <button class="button" type="button" data-action="applyCustom">Apply</button>
            <button class="button ghost" type="button" data-action="clearCustom" title="Clear custom value">Clear</button>
          </div>

          <div class="hint">Custom can be positive (add) or negative (subtract).</div>
        </div>
      </article>
    `;
  }

  function initSetupPage() {
    const form = document.getElementById("setupForm");
    const clearAllBtn = document.getElementById("clearAll");
    if (!(form instanceof HTMLFormElement) || !(clearAllBtn instanceof HTMLElement)) return;

    const state = loadState();

    const inputRed = /** @type {HTMLInputElement|null} */ (document.getElementById("nameRed"));
    const inputYellow = /** @type {HTMLInputElement|null} */ (document.getElementById("nameYellow"));
    const inputBlue = /** @type {HTMLInputElement|null} */ (document.getElementById("nameBlue"));

    if (inputRed) inputRed.value = state.names.red ?? "";
    if (inputYellow) inputYellow.value = state.names.yellow ?? "";
    if (inputBlue) inputBlue.value = state.names.blue ?? "";

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const next = loadState();
      next.names.red = (inputRed?.value ?? "Red").trim() || "Red";
      next.names.yellow = (inputYellow?.value ?? "Yellow").trim() || "Yellow";
      next.names.blue = (inputBlue?.value ?? "Blue").trim() || "Blue";
      saveState(next);
      window.location.href = "scoreboard.html";
    });

    clearAllBtn.addEventListener("click", () => {
      const next = defaultState();
      saveState(next);
      if (inputRed) inputRed.value = next.names.red;
      if (inputYellow) inputYellow.value = next.names.yellow;
      if (inputBlue) inputBlue.value = next.names.blue;
    });
  }

  function initScoreboardPage() {
    const cardsEl = document.getElementById("cards");
    const resetScoresBtn = document.getElementById("resetScores");
    if (!(cardsEl instanceof HTMLElement) || !(resetScoresBtn instanceof HTMLElement)) return;

    cardsEl.innerHTML = ["red", "yellow", "blue"].map((c) => cardTemplate(/** @type {ColorKey} */ (c))).join("");

    function render() {
      const state = loadState();
      const cards = cardsEl.querySelectorAll("[data-color]");
      for (const card of cards) {
        const color = /** @type {ColorKey|null} */ (card.getAttribute("data-color"));
        if (!color) continue;

        const nameEl = card.querySelector('[data-role="name"]');
        const scoreEl = card.querySelector('[data-role="score"]');
        if (nameEl) nameEl.textContent = state.names[color] || colorMeta(color).label;
        if (scoreEl) scoreEl.textContent = formatInt(state.scores[color] ?? 0);
      }
    }

    function applyDelta(color, delta) {
      const state = loadState();
      const cur = state.scores[color] ?? 0;
      state.scores[color] = Math.trunc(cur + delta);
      saveState(state);
      render();
    }

    cardsEl.addEventListener("click", (e) => {
      const target = /** @type {HTMLElement|null} */ (e.target instanceof HTMLElement ? e.target : null);
      if (!target) return;
      const action = target.getAttribute("data-action");
      if (!action) return;

      const card = target.closest("[data-color]");
      const color = /** @type {ColorKey|null} */ (card ? card.getAttribute("data-color") : null);
      if (!color) return;

      if (action === "add10") applyDelta(color, 10);
      if (action === "add20") applyDelta(color, 20);
      if (action === "clearCustom") {
        const input = card.querySelector('[data-role="custom"]');
        if (input instanceof HTMLInputElement) input.value = "";
      }
      if (action === "applyCustom") {
        const input = card.querySelector('[data-role="custom"]');
        if (!(input instanceof HTMLInputElement)) return;
        const raw = (input.value ?? "").trim();
        if (!raw) return;
        const n = Number(raw);
        if (!Number.isFinite(n)) return;
        applyDelta(color, Math.trunc(n));
        input.value = "";
      }
    });

    cardsEl.addEventListener("keydown", (e) => {
      if (!(e instanceof KeyboardEvent)) return;
      if (e.key !== "Enter") return;
      const target = e.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (target.getAttribute("data-role") !== "custom") return;
      const card = target.closest("[data-color]");
      const color = /** @type {ColorKey|null} */ (card ? card.getAttribute("data-color") : null);
      if (!color) return;
      const raw = (target.value ?? "").trim();
      if (!raw) return;
      const n = Number(raw);
      if (!Number.isFinite(n)) return;
      applyDelta(color, Math.trunc(n));
      target.value = "";
    });

    resetScoresBtn.addEventListener("click", () => {
      const state = loadState();
      state.scores.red = 0;
      state.scores.yellow = 0;
      state.scores.blue = 0;
      saveState(state);
      render();
    });

    render();
  }

  window.QuizShow = {
    initSetupPage,
    initScoreboardPage,
  };
})();

