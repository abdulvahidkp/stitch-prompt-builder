// Builds the final conversational prompt from all selections

function buildPrompt() {
  const parts = [];

  // Opening: project name + description
  if (selections.projectName) {
    parts.push(`A landing page for ${selections.projectName}. ${selections.pageDescription}.`);
  } else {
    parts.push(`${selections.pageDescription}.`);
  }

  // Style + adjectives + color in one natural line
  const styleParts = [];
  if (selections.designStyle) {
    styleParts.push(selections.designStyle);
  }
  if (selections.adjectives.length > 0) {
    styleParts.push(selections.adjectives.join(", ").toLowerCase());
  }

  let styleLine = styleParts.join(", ");
  if (styleLine) {
    if (colorMode !== "skip" && selections.colorDirection) {
      styleLine += `. ${selections.colorDirection}.`;
    } else {
      styleLine += ".";
    }
    parts.push(`\n\n${styleLine}`);
  } else if (colorMode !== "skip" && selections.colorDirection) {
    parts.push(`\n\n${selections.colorDirection}.`);
  }

  // Sections
  if (selections.sections.length > 0) {
    parts.push("\n\nInclude these sections:");
    selections.sections.forEach((section) => {
      parts.push(`\n- ${section}`);
    });
  }

  // Key content
  if (selections.keyContent.trim()) {
    parts.push(`\n\n${selections.keyContent.trim()}`);
  }

  return parts.join("");
}

function populateReview() {
  const items = [
    { label: "Project", value: selections.projectName || null },
    { label: "Page", value: selections.pageDescription ? (selections.pageDescription.length > 50 ? selections.pageDescription.slice(0, 50) + "..." : selections.pageDescription) : null },
    { label: "Style", value: displayNames.designStyle },
    { label: "Vibe", value: selections.adjectives.length > 0 ? selections.adjectives.join(", ") : null },
    { label: "Colors", value: colorMode === "skip" ? "Picking in Stitch" : displayNames.colorDirection },
    { label: "Sections", value: selections.sections.length > 0 ? selections.sections.length + " selected" : null },
  ];

  const reviewList = document.getElementById("reviewList");
  reviewList.innerHTML = items
    .map(
      (item) => `
    <div class="review-item">
      <span class="review-label">${item.label}</span>
      <span class="review-value ${item.value ? "" : "muted"}">${item.value || "Not set"}</span>
    </div>
  `
    )
    .join("");

  document.getElementById("promptPreview").textContent = buildPrompt();
}
