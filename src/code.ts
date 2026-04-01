import { setupTemplate, organizeExistingPage } from "./commands/createWorkPage";
import { rebuildIndex } from "./commands/rebuildIndex";
import { initEditMetadata, saveEditMetadata, EditMetaData } from "./commands/editMetadata";
import { DEFAULT_PRODUCT_AREAS } from "./lib/constants";

switch (figma.command) {
  case "setup": {
    figma.showUI(__html__, { width: 320, height: 340 });
    figma.ui.postMessage({
      type: "init",
      command: "setup",
      pageName: figma.currentPage.name,
      productAreas: DEFAULT_PRODUCT_AREAS,
      isInIndex: false,
    });
    break;
  }

  case "rebuild-index": {
    figma.showUI(__html__, { width: 320, height: 340 });
    figma.ui.postMessage({ type: "loading", text: "Updating index...", sub: "Building navigation with page links" });
    rebuildIndex();
    break;
  }

  case "edit-metadata": {
    initEditMetadata();
    break;
  }

  default: {
    figma.closePlugin("Unknown command");
  }
}

// Handle messages from the UI
figma.ui.on("message", function(msg: { type: string; data?: EditMetaData }) {
  switch (msg.type) {
    case "setup-template":
      setupTemplate();
      break;

    case "organize":
      organizeExistingPage();
      break;

    case "add-to-index":
      // Show loading state, then rebuild after a tick so UI updates
      figma.ui.postMessage({ type: "loading", text: "Updating index...", sub: "Building navigation with page links" });
      setTimeout(function() { rebuildIndex(); }, 100);
      break;

    case "submit-edit-meta":
      if (msg.data) saveEditMetadata(msg.data);
      break;

    case "cancel":
      figma.closePlugin();
      break;
  }
});
