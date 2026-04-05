// Draft persistence - saves/restores all step data
// Uses chrome.storage.local with localStorage fallback

const STORAGE_KEY = "stitchDraft";

const storage = {
  set(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* */ }
    try { if (chrome?.storage?.local) chrome.storage.local.set({ [STORAGE_KEY]: data }); } catch (e) { /* */ }
  },
  async get() {
    try {
      if (chrome?.storage?.local) {
        const result = await chrome.storage.local.get(STORAGE_KEY);
        if (result[STORAGE_KEY]) return result[STORAGE_KEY];
      }
    } catch (e) { /* */ }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* */ }
    return null;
  },
  clear() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* */ }
    try { if (chrome?.storage?.local) chrome.storage.local.remove(STORAGE_KEY); } catch (e) { /* */ }
  }
};

function saveDraft() {
  storage.set({
    v: 1,
    currentStep, colorMode, customPrimaryHex, customBgMode, currentHarmonyIndex,
    selections: JSON.parse(JSON.stringify(selections)),
    displayNames: JSON.parse(JSON.stringify(displayNames)),
    generatedPalette: generatedPalette ? JSON.parse(JSON.stringify(generatedPalette)) : null,
  });
  updateDraftBar(true);
}

async function loadDraft() {
  const state = await storage.get();
  if (!state || !state.selections) return false;

  // Restore JS state
  currentStep = state.currentStep || 1;
  colorMode = state.colorMode || "descriptive";
  Object.assign(selections, state.selections);
  if (state.displayNames) Object.assign(displayNames, state.displayNames);
  customPrimaryHex = state.customPrimaryHex || "#4f46e5";
  customBgMode = state.customBgMode || "light";
  currentHarmonyIndex = state.currentHarmonyIndex || 0;
  generatedPalette = state.generatedPalette || null;

  // Restore DOM: Step 1
  document.getElementById("projectName").value = selections.projectName || "";
  document.getElementById("pageDescription").value = selections.pageDescription || "";
  document.getElementById("keyContent").value = selections.keyContent || "";

  // Restore DOM: Step 2
  if (selections.designStyle) {
    const card = document.querySelector(`#designStyles .option-card[data-value="${selections.designStyle}"]`);
    if (card) card.classList.add("selected");
  }

  // Restore DOM: Step 3 adjectives
  (selections.adjectives || []).forEach((adj) => {
    const pill = document.querySelector(`.adj-pill[data-value="${adj}"]`);
    if (pill) pill.classList.add("selected");
  });

  // Restore DOM: Step 3 color
  if (colorMode === "skip") {
    document.getElementById("colorSkipCheck").checked = true;
    document.getElementById("colorSelectionArea").classList.add("disabled");
  }

  document.querySelectorAll(".color-mode-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.mode === (colorMode === "skip" ? "descriptive" : colorMode));
  });
  document.getElementById("colorPanel-descriptive").style.display = (colorMode !== "custom") ? "block" : "none";
  document.getElementById("colorPanel-custom").style.display = (colorMode === "custom") ? "block" : "none";

  if (selections.colorDirection) {
    const card = document.querySelector(`#colorPresets .option-card[data-value="${selections.colorDirection}"]`);
    if (card) card.classList.add("selected");
  }

  document.getElementById("customPrimary").value = customPrimaryHex;
  document.getElementById("customPrimaryHex").value = customPrimaryHex.toUpperCase();
  document.getElementById("bgLight").classList.toggle("active", customBgMode === "light");
  document.getElementById("bgDark").classList.toggle("active", customBgMode === "dark");
  if (generatedPalette && colorMode === "custom") {
    renderPalettePreview(generatedPalette);
  }

  // Restore DOM: Step 4
  (selections.sections || []).forEach((val) => {
    document.querySelectorAll("#sections .option-card").forEach((card) => {
      if (card.dataset.value === val) card.classList.add("selected");
    });
  });

  return true;
}

function clearDraft() {
  storage.clear();
  updateDraftBar(false);
}

function markUnsaved() {
  if (initComplete) saveDraft();
}

function updateDraftBar(hasDraft) {
  const bar = document.getElementById("draftBar");
  const indicator = document.getElementById("draftIndicator");
  const actions = document.getElementById("draftActions");

  if (hasDraft) {
    bar.classList.add("has-draft");
    indicator.textContent = "Draft saved";
    actions.style.display = "flex";
  } else {
    bar.classList.remove("has-draft");
    indicator.textContent = "";
    actions.style.display = "none";
  }
}

function initDraftBar() {
  document.getElementById("draftNew").addEventListener("click", () => {
    clearDraft();

    selections.projectName = "";
    selections.pageDescription = "";
    selections.keyContent = "";
    selections.designStyle = null;
    selections.adjectives = [];
    selections.colorDirection = null;
    selections.sections = [];
    displayNames.designStyle = null;
    displayNames.colorDirection = null;
    colorMode = "descriptive";
    customPrimaryHex = "#4f46e5";
    customBgMode = "light";
    currentHarmonyIndex = 0;

    document.getElementById("projectName").value = "";
    document.getElementById("pageDescription").value = "";
    document.getElementById("keyContent").value = "";
    document.querySelectorAll(".option-card.selected, .adj-pill.selected").forEach((el) => el.classList.remove("selected"));
    document.getElementById("colorSkipCheck").checked = false;
    document.getElementById("colorSelectionArea").classList.remove("disabled");
    document.querySelectorAll(".color-mode-tab").forEach((t) => t.classList.toggle("active", t.dataset.mode === "descriptive"));
    document.getElementById("colorPanel-descriptive").style.display = "block";
    document.getElementById("colorPanel-custom").style.display = "none";
    document.getElementById("customPrimary").value = "#4f46e5";
    document.getElementById("customPrimaryHex").value = "#4F46E5";

    goToStep(1);
  });
}
