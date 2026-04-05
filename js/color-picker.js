// Custom color picker UI - handles the palette generator, shuffle, and editable swatches

const PALETTE_KEYS = ["primary", "secondary", "accent", "bg", "surface", "textPrimary"];
const PALETTE_LABELS = ["Primary", "Secondary", "Accent", "Bg", "Surface", "Text"];

function initColorSkipToggle() {
  const checkbox = document.getElementById("colorSkipCheck");
  const area = document.getElementById("colorSelectionArea");

  checkbox.addEventListener("change", () => {
    const skipped = checkbox.checked;
    colorMode = skipped ? "skip" : (area.querySelector(".color-mode-tab.active")?.dataset.mode || "descriptive");
    area.classList.toggle("disabled", skipped);

    if (skipped) {
      selections.colorDirection = null;
      displayNames.colorDirection = "Picking in Stitch";
    } else if (colorMode === "custom") {
      regeneratePalette();
    }
    markUnsaved();
  });
}

function initColorModeTabs() {
  const tabs = document.querySelectorAll(".color-mode-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      if (document.getElementById("colorSkipCheck").checked) return;

      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      colorMode = tab.dataset.mode;

      document.getElementById("colorPanel-descriptive").style.display = colorMode === "descriptive" ? "block" : "none";
      document.getElementById("colorPanel-custom").style.display = colorMode === "custom" ? "block" : "none";

      if (colorMode === "custom") {
        regeneratePalette();
      }
      markUnsaved();
    });
  });
}

function initCustomColorPicker() {
  const primaryInput = document.getElementById("customPrimary");
  const primaryHexInput = document.getElementById("customPrimaryHex");
  const bgLight = document.getElementById("bgLight");
  const bgDark = document.getElementById("bgDark");
  const shuffleBtn = document.getElementById("shuffleBtn");

  primaryInput.addEventListener("input", () => {
    customPrimaryHex = primaryInput.value;
    primaryHexInput.value = primaryInput.value.toUpperCase();
    primaryHexInput.classList.remove("invalid");
    currentHarmonyIndex = 0;
    regeneratePalette();
  });

  primaryHexInput.addEventListener("input", () => {
    let val = primaryHexInput.value.trim();
    if (!val.startsWith("#")) val = "#" + val;
    primaryHexInput.value = val.toUpperCase();

    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      primaryHexInput.classList.remove("invalid");
      customPrimaryHex = val;
      primaryInput.value = val;
      currentHarmonyIndex = 0;
      regeneratePalette();
    } else {
      primaryHexInput.classList.toggle("invalid", val.length > 1);
    }
  });

  primaryHexInput.addEventListener("blur", () => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(primaryHexInput.value)) {
      primaryHexInput.value = customPrimaryHex.toUpperCase();
      primaryHexInput.classList.remove("invalid");
    }
  });

  bgLight.addEventListener("click", () => {
    customBgMode = "light";
    bgLight.classList.add("active");
    bgDark.classList.remove("active");
    regeneratePalette();
  });

  bgDark.addEventListener("click", () => {
    customBgMode = "dark";
    bgDark.classList.add("active");
    bgLight.classList.remove("active");
    regeneratePalette();
  });

  shuffleBtn.addEventListener("click", () => {
    currentHarmonyIndex = (currentHarmonyIndex + 1) % HARMONIES.length;
    shuffleBtn.classList.add("spinning");
    setTimeout(() => shuffleBtn.classList.remove("spinning"), 400);
    regeneratePalette();
  });

  regeneratePalette();
}

function regeneratePalette() {
  generatedPalette = generatePalette(customPrimaryHex, customBgMode, currentHarmonyIndex);
  renderPalettePreview(generatedPalette);
  buildCustomColorValue(generatedPalette);
  markUnsaved();
}

function renderPalettePreview(p) {
  const swatches = document.getElementById("paletteSwatches");
  const labels = document.getElementById("paletteLabels");
  const harmonyLabel = document.getElementById("harmonyName");

  harmonyLabel.textContent = p.name;

  swatches.innerHTML = PALETTE_KEYS.map((key, i) => {
    const hex = p[key];
    const border = key === "bg" && hex === "#FFFFFF" ? "border:1px solid rgba(255,255,255,0.1);" : "";
    return `
      <div class="palette-swatch" style="background:${hex};${border}" data-key="${key}" title="Click to change ${PALETTE_LABELS[i]}">
        <input type="color" class="swatch-picker" value="${hex}" data-key="${key}" />
      </div>`;
  }).join("");

  labels.innerHTML = PALETTE_KEYS.map((key, i) =>
    `<div class="palette-label">${PALETTE_LABELS[i]}
      <input type="text" class="swatch-hex-input" id="hex-${key}" data-key="${key}" value="${p[key]}" maxlength="7" spellcheck="false" />
    </div>`
  ).join("");

  // Swatch color picker listeners
  swatches.querySelectorAll(".swatch-picker").forEach((picker) => {
    picker.addEventListener("input", (e) => {
      const key = e.target.dataset.key;
      const newHex = e.target.value.toUpperCase();
      generatedPalette[key] = newHex;
      e.target.closest(".palette-swatch").style.background = newHex;
      const hexInput = document.getElementById(`hex-${key}`);
      if (hexInput) hexInput.value = newHex;
      buildCustomColorValue(generatedPalette);
    });
  });

  // Swatch hex input listeners
  labels.querySelectorAll(".swatch-hex-input").forEach((input) => {
    input.addEventListener("input", () => {
      let val = input.value.trim();
      if (!val.startsWith("#")) val = "#" + val;
      input.value = val.toUpperCase();

      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        input.classList.remove("invalid");
        const key = input.dataset.key;
        generatedPalette[key] = val;
        const swatch = swatches.querySelector(`.palette-swatch[data-key="${key}"]`);
        if (swatch) swatch.style.background = val;
        const picker = swatches.querySelector(`.swatch-picker[data-key="${key}"]`);
        if (picker) picker.value = val;
        buildCustomColorValue(generatedPalette);
      } else {
        input.classList.toggle("invalid", val.length > 1);
      }
    });

    input.addEventListener("blur", () => {
      const key = input.dataset.key;
      if (!/^#[0-9A-Fa-f]{6}$/.test(input.value)) {
        input.value = generatedPalette[key];
        input.classList.remove("invalid");
      }
    });
  });
}

function buildCustomColorValue(p) {
  if (!p) return;
  const isLight = customBgMode === "light";
  selections.colorDirection = `custom color scheme with primary ${p.primary}, secondary ${p.secondary}, accent ${p.accent}, ${isLight ? "light" : "dark"} background ${p.bg}, surface ${p.surface}`;
  displayNames.colorDirection = `Custom (${p.name})`;
}
