// Sends the generated prompt to Stitch's TipTap editor
// Injects directly into the iframe's MAIN world via chrome.scripting.executeScript
// No content script, background script, or inject.js needed

function sendToStitch() {
  const prompt = buildPrompt();

  // Copy to clipboard first (while popup is focused) as fallback
  navigator.clipboard.writeText(prompt).catch(() => {});

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab) {
      showToast("Could not find active tab", "error");
      return;
    }

    chrome.scripting.executeScript(
      {
        target: { tabId: tab.id, allFrames: true },
        world: "MAIN",
        args: [prompt],
        func: (promptText) => {
          // Runs in every frame's MAIN world - only acts on the one with TipTap
          const dom = document.querySelector(".tiptap.ProseMirror");
          if (dom && dom.editor) {
            dom.editor.chain().focus().clearContent().insertContent(promptText).run();
            return true;
          }
          return false;
        },
      },
      (results) => {
        const filled = results?.some((r) => r.result === true);
        clearDraft();
        if (filled) {
          showToast("Prompt sent to Stitch!", "success");
        } else {
          showToast("Prompt copied! Paste with Cmd+V", "");
        }
        setTimeout(() => window.close(), 800);
      }
    );
  });
}
