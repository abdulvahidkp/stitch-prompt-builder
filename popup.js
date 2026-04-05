// Main popup orchestrator - wires together all modules
// Modules loaded before this: state.js, color-utils.js, storage.js,
// color-picker.js, prompt-builder.js, stitch-sender.js

// ── DOM refs ──

const mainView = document.getElementById("mainView");
const blockedView = document.getElementById("blockedView");
const blockedMessage = document.getElementById("blockedMessage");
const stepperTrackFill = document.getElementById("stepperTrackFill");
const backBtn = document.getElementById("backBtn");
const nextBtn = document.getElementById("nextBtn");

// ── URL gating ──

function checkPage() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const url = tabs[0]?.url || "";

    if (url === "https://stitch.withgoogle.com/" || url === "https://stitch.withgoogle.com") {
      mainView.style.display = "flex";
      blockedView.style.display = "none";
    } else if (url.startsWith("https://stitch.withgoogle.com/projects")) {
      blockedView.style.display = "flex";
      mainView.style.display = "none";
      blockedMessage.textContent =
        "You already have an open project. This extension only helps with initial creation on the Stitch homepage.";
    } else {
      blockedView.style.display = "flex";
      mainView.style.display = "none";
      blockedMessage.textContent =
        "Navigate to the Stitch homepage to use the prompt builder.";
    }
  });
}

// ── Stepper navigation ──

function goToStep(step) {
  currentStep = step;

  for (let i = 1; i <= TOTAL_STEPS; i++) {
    document.getElementById(`step-${i}`).style.display = i === step ? "block" : "none";
  }

  document.querySelectorAll(".stepper-node").forEach((node) => {
    const s = parseInt(node.dataset.step);
    node.classList.toggle("active", s === step);
    node.classList.toggle("done", s < step);
  });

  stepperTrackFill.style.width = `${((step - 1) / (TOTAL_STEPS - 1)) * 100}%`;
  backBtn.style.visibility = step === 1 ? "hidden" : "visible";
  updateNextButton();

  if (step === TOTAL_STEPS) {
    populateReview();
  }

  // Auto-save when navigating (not during init)
  if (initComplete && (selections.pageDescription.trim().length > 0 || selections.designStyle || selections.sections.length > 0)) {
    saveDraft();
  }
}

function updateNextButton() {
  const isLastStep = currentStep === TOTAL_STEPS;

  if (isLastStep) {
    nextBtn.innerHTML = `
      Send to Stitch
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
    `;
    nextBtn.classList.add("confirm-btn");
    nextBtn.disabled = false;
  } else {
    nextBtn.innerHTML = `
      Next
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
    `;
    nextBtn.classList.remove("confirm-btn");
    nextBtn.disabled = !isStepValid(currentStep);
  }
}

function isStepValid(step) {
  switch (step) {
    case 1: return selections.pageDescription.trim().length > 0;
    case 2: return !!selections.designStyle;
    case 3: return true;
    case 4: return selections.sections.length > 0;
    case 5: return true;
    default: return false;
  }
}

// ── Generic card handlers ──

function setupSingleSelect(containerId, selectionKey) {
  const container = document.getElementById(containerId);
  const cards = container.querySelectorAll(".option-card");

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      cards.forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      selections[selectionKey] = card.dataset.value;
      displayNames[selectionKey] = card.querySelector(".option-name")?.textContent || card.dataset.value;
      updateNextButton();
      markUnsaved();
    });
  });
}

function setupMultiSelect(containerId, selectionKey) {
  const container = document.getElementById(containerId);
  const cards = container.querySelectorAll(".option-card");

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const value = card.dataset.value;
      if (card.classList.contains("selected")) {
        card.classList.remove("selected");
        selections[selectionKey] = selections[selectionKey].filter((v) => v !== value);
      } else {
        card.classList.add("selected");
        selections[selectionKey].push(value);
      }
      updateNextButton();
      markUnsaved();
    });
  });
}

// ── Step 1: Describe inputs ──

function initDescribeInputs() {
  const projectName = document.getElementById("projectName");
  const pageDescription = document.getElementById("pageDescription");
  const keyContent = document.getElementById("keyContent");

  projectName.addEventListener("input", () => {
    selections.projectName = projectName.value;
    markUnsaved();
  });

  pageDescription.addEventListener("input", () => {
    selections.pageDescription = pageDescription.value;
    updateNextButton();
    markUnsaved();
  });

  keyContent.addEventListener("input", () => {
    selections.keyContent = keyContent.value;
    markUnsaved();
  });
}

// ── Step 3: Adjective pills ──

function initAdjectivePills() {
  const pills = document.querySelectorAll(".adj-pill");
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const value = pill.dataset.value;
      if (pill.classList.contains("selected")) {
        pill.classList.remove("selected");
        selections.adjectives = selections.adjectives.filter((v) => v !== value);
      } else {
        if (selections.adjectives.length >= 4) return;
        pill.classList.add("selected");
        selections.adjectives.push(value);
      }
      markUnsaved();
    });
  });
}

// ── Toast ──

function showToast(message, type = "") {
  let toast = document.querySelector(".notification-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "notification-toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = `notification-toast ${type}`;

  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => toast.classList.remove("show"), 2500);
}

// ── Wire everything up ──

function initAllHandlers() {
  // Step 1
  initDescribeInputs();
  // Step 2
  setupSingleSelect("designStyles", "designStyle");
  // Step 3
  initAdjectivePills();
  initColorSkipToggle();
  initColorModeTabs();
  setupSingleSelect("colorPresets", "colorDirection");
  initCustomColorPicker();
  // Step 4
  setupMultiSelect("sections", "sections");
}

// ── Navigation listeners ──

backBtn.addEventListener("click", () => {
  if (currentStep > 1) goToStep(currentStep - 1);
});

nextBtn.addEventListener("click", () => {
  if (currentStep === TOTAL_STEPS) {
    sendToStitch();
  } else if (currentStep < TOTAL_STEPS) {
    goToStep(currentStep + 1);
  }
});

// ── Init ──

document.addEventListener("DOMContentLoaded", async () => {
  checkPage();
  initAllHandlers();
  initDraftBar();

  const restored = await loadDraft();
  if (restored) {
    updateDraftBar(true);
    goToStep(currentStep);
  } else {
    goToStep(1);
  }

  initComplete = true;
});
