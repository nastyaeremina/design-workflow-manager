import { getIndexPageId, setIndexPageId } from "../lib/metadata";
import { buildIndexContent } from "../lib/indexBuilder";
import { INDEX_PAGE_NAME } from "../lib/constants";

export interface RebuildOptions {
  silent?: boolean;
}

export async function rebuildIndex(options: RebuildOptions = {}): Promise<void> {
  try {
    // Find or create the index page
    let indexPage: PageNode | null = null;

    // First try stored ID
    var storedId = getIndexPageId();
    if (storedId) {
      try {
        var node = await figma.getNodeByIdAsync(storedId);
        if (node && node.type === "PAGE") {
          indexPage = node as PageNode;
        }
      } catch (_e) {
        // stored ID invalid, fall through
      }
    }

    // If not found by ID, try finding by name
    if (!indexPage) {
      for (var i = 0; i < figma.root.children.length; i++) {
        var page = figma.root.children[i];
        if (page.name === INDEX_PAGE_NAME) {
          indexPage = page;
          setIndexPageId(indexPage.id);
          break;
        }
      }
    }

    // If still not found, create it
    if (!indexPage) {
      indexPage = figma.createPage();
      indexPage.name = INDEX_PAGE_NAME;
      setIndexPageId(indexPage.id);
      figma.root.insertChild(0, indexPage);
    }

    // Load the index page so we can write to it
    await indexPage.loadAsync();

    // Build the index content (reads page names + metadata from root.children)
    await buildIndexContent(indexPage);

    if (!options.silent) {
      await figma.setCurrentPageAsync(indexPage);
      if (indexPage.children.length > 0) {
        figma.viewport.scrollAndZoomIntoView(indexPage.children);
      }

      figma.ui.postMessage({
        type: "complete",
        title: "Index updated!",
        detail: "Navigation page rebuilt with all pages linked.",
      });

      setTimeout(function() {
        figma.ui.postMessage({ type: "init", command: "setup", isInIndex: true });
      }, 2000);
    }
  } catch (err) {
    var msg = err instanceof Error ? err.message : String(err);
    figma.notify("Error: " + msg, { error: true });
    if (!options.silent) {
      figma.ui.postMessage({
        type: "complete",
        title: "Error",
        detail: msg,
      });
    }
  }
}
