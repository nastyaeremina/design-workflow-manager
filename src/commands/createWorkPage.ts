import { buildPageTemplate } from "../lib/pageTemplate";
import { rebuildIndex } from "./rebuildIndex";

export async function setupTemplate(): Promise<void> {
  try {
    const page = figma.currentPage;
    const title = page.name;

    figma.ui.postMessage({ type: "loading", text: "Setting up template...", sub: "Creating sections and panels" });

    await buildPageTemplate(page, title, "");

    figma.ui.postMessage({ type: "loading", text: "Updating index...", sub: "Adding page to navigation" });

    await rebuildIndex({ silent: true });

    figma.viewport.scrollAndZoomIntoView(page.children);

    figma.ui.postMessage({
      type: "complete",
      title: "Page assembled!",
      detail: "Template applied to \"" + title + "\" and added to index.",
    });

    // Return to main menu after 2 seconds
    setTimeout(function() {
      figma.ui.postMessage({ type: "init", command: "setup", isInIndex: true });
    }, 2000);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    figma.notify("Error: " + msg, { error: true });
  }
}

export async function organizeExistingPage(): Promise<void> {
  try {
    const page = figma.currentPage;
    const title = page.name;

    // 1. Snapshot all existing children and find their bounding box
    const existingNodes: SceneNode[] = [...page.children];

    if (existingNodes.length === 0) {
      await setupTemplate();
      return;
    }

    figma.ui.postMessage({
      type: "loading",
      text: "Organizing " + existingNodes.length + " items...",
      sub: "Analyzing existing layout",
    });

    // Find bounding box of all existing content
    let minX = Infinity;
    let minY = Infinity;
    let maxRight = 0;
    let maxBottom = 0;
    for (const node of existingNodes) {
      if (node.x < minX) minX = node.x;
      if (node.y < minY) minY = node.y;
      const r = node.x + node.width;
      const b = node.y + node.height;
      if (r > maxRight) maxRight = r;
      if (b > maxBottom) maxBottom = b;
    }

    const contentWidth = maxRight - minX;
    const contentHeight = maxBottom - minY;

    figma.ui.postMessage({
      type: "loading",
      text: "Building structure...",
      sub: "Adding label bar, brief panel, and sections",
    });

    // 2. Shift all existing content right and down to make room for template
    // Leave space for: label bar (top), brief panel (left 280px)
    const shiftX = 280 - minX; // push content to start at x=280
    const shiftY = 56 - minY;  // push content to start at y=56 (below label bar)

    for (const node of existingNodes) {
      node.x = node.x + shiftX;
      node.y = node.y + shiftY;
    }

    // 3. Build template elements around the existing content
    await buildPageTemplate(page, title, "");

    // 4. Resize Flow 1 to encompass all existing content
    const flow1 = page.children.find(
      function(c) { return c.type === "SECTION" && c.name.includes("Flow 1"); }
    ) as SectionNode | undefined;

    if (flow1) {
      // Make Flow 1 big enough to hold all existing content
      const neededWidth = Math.max(contentWidth + 300, 3720);
      const neededHeight = Math.max(contentHeight + 120, 480);
      flow1.resizeWithoutConstraints(neededWidth, neededHeight);

      // Move existing frames into Flow 1
      for (const node of existingNodes) {
        const absX = node.x;
        const absY = node.y;
        flow1.appendChild(node);
        // Position relative to section — section is at (280, 56)
        node.x = absX - flow1.x + 20;
        node.y = absY - flow1.y + 58;
      }
    }

    // 5. Reposition remaining sections below Flow 1
    const sections = page.children.filter(
      function(c) { return c.type === "SECTION" && !c.name.includes("Flow 1"); }
    ) as SectionNode[];

    let nextY = flow1 ? (flow1.y + flow1.height + 100) : 2000;
    for (const section of sections) {
      section.y = nextY;
      nextY = nextY + section.height + 100;
    }

    figma.ui.postMessage({ type: "loading", text: "Updating index...", sub: "Adding page to navigation" });

    await rebuildIndex({ silent: true });

    figma.viewport.scrollAndZoomIntoView(page.children);

    figma.ui.postMessage({
      type: "complete",
      title: "Page organized!",
      detail: existingNodes.length + " items structured on \"" + title + "\".",
    });

    setTimeout(function() {
      figma.ui.postMessage({ type: "init", command: "setup", isInIndex: true });
    }, 2000);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    figma.notify("Error: " + msg, { error: true });
  }
}
