// Shared application state and constants

const TOTAL_STEPS = 5;
let currentStep = 1;
let colorMode = "descriptive"; // "descriptive" | "custom" | "skip"
let initComplete = false;

const selections = {
  projectName: "",
  pageDescription: "",
  keyContent: "",
  designStyle: null,
  adjectives: [],
  colorDirection: null,
  sections: [],
};

const displayNames = {
  designStyle: null,
  colorDirection: null,
};

// Custom color state
let customPrimaryHex = "#4f46e5";
let customBgMode = "light";
let currentHarmonyIndex = 0;
let generatedPalette = null;
