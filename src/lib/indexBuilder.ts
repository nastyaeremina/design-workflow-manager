import { loadFonts } from "./fonts";
import { getPageMeta } from "./metadata";
import {
  FONT_BOLD,
  FONT_SEMI,
  FONT_REGULAR,
  WHITE,
  DARK_TEXT,
  MUTED_LIGHT,
  ACCENT,
  INDEX_PAGE_NAME,
} from "./constants";

interface PageEntry {
  name: string;
  pageId: string;
  status: string;
  productArea: string;
}

// Orange accent for the project label
const ACCENT_ORANGE: RGB = { r: 0.9, g: 0.35, b: 0.15 };
const MUTED_GRAY: RGB = { r: 0.6, g: 0.6, b: 0.6 };

function createText(
  content: string,
  font: FontName,
  size: number,
  color: RGB = DARK_TEXT
): TextNode {
  const text = figma.createText();
  text.fontName = font;
  text.fontSize = size;
  text.characters = content;
  text.fills = [{ type: "SOLID", color }];
  return text;
}

function createSpacer(height: number): FrameNode {
  const sp = figma.createFrame();
  sp.name = "spacer";
  sp.resize(10, height);
  sp.fills = [];
  sp.layoutAlign = "STRETCH";
  return sp;
}

function createPageRow(entry: PageEntry): FrameNode {
  const row = figma.createFrame();
  row.name = entry.name;
  row.fills = [];
  row.layoutMode = "HORIZONTAL";
  row.primaryAxisSizingMode = "AUTO";
  row.counterAxisSizingMode = "AUTO";
  row.counterAxisAlignItems = "CENTER";
  row.itemSpacing = 8;

  // Page icon
  const icon = createText("\uD83D\uDCC4", FONT_REGULAR, 14, MUTED_GRAY);
  row.appendChild(icon);

  // Page name as clickable link
  const link = createText(entry.name, FONT_REGULAR, 16, DARK_TEXT);
  link.setRangeHyperlink(0, entry.name.length, {
    type: "NODE",
    value: entry.pageId,
  });
  link.setRangeTextDecoration(0, entry.name.length, "UNDERLINE");
  row.appendChild(link);

  return row;
}

export async function buildIndexContent(indexPage: PageNode): Promise<void> {
  await loadFonts();

  // Clear existing content
  for (const child of [...indexPage.children]) {
    child.remove();
  }

  // Gather page data
  const entries: PageEntry[] = [];
  for (var i = 0; i < figma.root.children.length; i++) {
    var page = figma.root.children[i];
    if (page.id === indexPage.id) continue;

    // Try to read metadata — may fail if page not loaded
    var meta: ReturnType<typeof getPageMeta> = null;
    try {
      meta = getPageMeta(page);
    } catch (_e) {
      // Page not loaded, skip metadata
    }
    entries.push({
      name: page.name,
      pageId: page.id,
      status: meta ? meta.status || "" : "",
      productArea: meta ? meta.productArea || "" : "",
    });
  }

  // Group by product area
  const groups = new Map<string, PageEntry[]>();
  for (const entry of entries) {
    const key = entry.productArea || "";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(entry);
  }

  // Sort: named areas alphabetically, ungrouped last
  const sortedKeys = [...groups.keys()].sort((a, b) => {
    if (a === "") return 1;
    if (b === "") return -1;
    return a.localeCompare(b);
  });

  // Build container — white background, clean layout
  const container = figma.createFrame();
  container.name = "Navigation";
  container.fills = [{ type: "SOLID", color: WHITE }];
  container.layoutMode = "VERTICAL";
  container.primaryAxisSizingMode = "AUTO";
  container.counterAxisSizingMode = "AUTO";
  container.paddingTop = 40;
  container.paddingBottom = 60;
  container.paddingLeft = 40;
  container.paddingRight = 40;
  container.itemSpacing = 8;
  container.cornerRadius = 8;

  // Project label
  const projectLabel = createText("\u2728 DESIGN WORKFLOW", FONT_BOLD, 11, ACCENT_ORANGE);
  projectLabel.letterSpacing = { value: 1.5, unit: "PIXELS" };
  container.appendChild(projectLabel);

  // Title
  const title = createText("\uD83C\uDF0D Navigation", FONT_BOLD, 32, DARK_TEXT);
  container.appendChild(title);

  container.appendChild(createSpacer(24));

  // PAGES section header
  const pagesLabel = createText("PAGES", FONT_BOLD, 10, MUTED_GRAY);
  pagesLabel.letterSpacing = { value: 1.5, unit: "PIXELS" };
  container.appendChild(pagesLabel);

  container.appendChild(createSpacer(8));

  if (entries.length === 0) {
    const empty = createText(
      "No work pages found. Use 'Set Up Page' to create one.",
      FONT_REGULAR,
      14,
      MUTED_GRAY
    );
    container.appendChild(empty);
  }

  // Render groups
  for (const key of sortedKeys) {
    const groupEntries = groups.get(key)!;

    if (key) {
      // Product area header (bold, underlined, clickable to first page)
      container.appendChild(createSpacer(8));
      const groupHeader = createText(key, FONT_SEMI, 16, DARK_TEXT);
      groupHeader.setRangeTextDecoration(0, key.length, "UNDERLINE");
      container.appendChild(groupHeader);
    }

    // Page entries (indented if grouped)
    for (const entry of groupEntries) {
      const row = createPageRow(entry);
      if (key) {
        // Indent grouped pages
        row.paddingLeft = 20;
      }
      container.appendChild(row);
    }
  }

  indexPage.appendChild(container);
  container.x = 0;
  container.y = 0;
}
