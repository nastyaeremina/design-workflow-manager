import { loadFonts } from "./fonts";
import {
  PAGE_WIDTH,
  LABEL_BAR_HEIGHT,
  BRIEF_PANEL_WIDTH,
  SECTION_HEIGHT,
  SECTION_GAP,
  FLOW_SECTION_X,
  BOARD_BG,
  ACCENT,
  WHITE,
  DARK_TEXT,
  MUTED_LIGHT,
  FONT_BOLD,
  FONT_SEMI,
  FONT_REGULAR,
  FONT_MONO_BOLD,
  FONT_MONO,
  ENG_GREEN,
  ENG_CARD_BG,
  BRIEF_SECTIONS,
} from "./constants";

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

function createLabelBar(title: string): FrameNode {
  const bar = figma.createFrame();
  bar.name = `\uD83D\uDCCC Tasks: ${title}`;
  bar.resize(PAGE_WIDTH, LABEL_BAR_HEIGHT);
  bar.fills = [{ type: "SOLID", color: ACCENT }];
  bar.layoutMode = "HORIZONTAL";
  bar.primaryAxisAlignItems = "MIN";
  bar.primaryAxisSizingMode = "FIXED";
  bar.counterAxisSizingMode = "FIXED";
  bar.counterAxisAlignItems = "CENTER";
  bar.paddingLeft = 16;
  bar.paddingRight = 16;
  bar.itemSpacing = 8;
  bar.cornerRadius = 6;

  const icon = createText("\uD83D\uDCCC", FONT_REGULAR, 14, DARK_TEXT);
  bar.appendChild(icon);

  const label = createText(`Tasks: ${title}`, FONT_SEMI, 14, DARK_TEXT);
  bar.appendChild(label);

  return bar;
}

function createBriefPanel(problemText: string): FrameNode {
  const panel = figma.createFrame();
  panel.name = "\uD83D\uDCCB Brief";
  panel.resize(BRIEF_PANEL_WIDTH, 1);
  panel.fills = [{ type: "SOLID", color: BOARD_BG }];
  panel.layoutMode = "VERTICAL";
  panel.primaryAxisSizingMode = "AUTO";
  panel.counterAxisSizingMode = "FIXED";
  panel.paddingTop = 24;
  panel.paddingBottom = 24;
  panel.paddingLeft = 20;
  panel.paddingRight = 20;
  panel.itemSpacing = 6;
  panel.cornerRadius = 8;

  // Brief title
  const briefTitle = createText("\uD83D\uDCCB  Brief", FONT_BOLD, 16, WHITE);
  briefTitle.layoutAlign = "STRETCH";
  panel.appendChild(briefTitle);

  // Divider
  const divider = figma.createFrame();
  divider.name = "divider";
  divider.resize(BRIEF_PANEL_WIDTH - 40, 1);
  divider.fills = [{ type: "SOLID", color: MUTED_LIGHT, opacity: 0.3 }];
  divider.layoutAlign = "STRETCH";
  panel.appendChild(divider);

  // Spacer after divider
  const spacerTop = figma.createFrame();
  spacerTop.name = "spacer";
  spacerTop.resize(10, 8);
  spacerTop.fills = [];
  spacerTop.layoutAlign = "STRETCH";
  panel.appendChild(spacerTop);

  for (let i = 0; i < BRIEF_SECTIONS.length; i++) {
    const s = BRIEF_SECTIONS[i];
    const placeholder = i === 0 && problemText ? problemText : s.placeholder;

    const header = createText(`${s.emoji}  ${s.heading}`, FONT_SEMI, 13, WHITE);
    header.layoutAlign = "STRETCH";
    panel.appendChild(header);

    const body = createText(placeholder, FONT_REGULAR, 11, MUTED_LIGHT);
    body.layoutAlign = "STRETCH";
    body.textAutoResize = "HEIGHT";
    panel.appendChild(body);

    // Spacer between sections
    const spacer = figma.createFrame();
    spacer.name = "spacer";
    spacer.resize(10, 6);
    spacer.fills = [];
    spacer.layoutAlign = "STRETCH";
    panel.appendChild(spacer);
  }

  return panel;
}

function createSection(
  emoji: string,
  name: string,
  y: number,
  width: number
): SectionNode {
  const section = figma.createSection();
  section.name = `${emoji} ${name}`;
  section.x = FLOW_SECTION_X;
  section.y = y;
  section.resizeWithoutConstraints(width, SECTION_HEIGHT);
  section.fills = [{ type: "SOLID", color: BOARD_BG }];

  // Accent header bar inside the section
  const header = figma.createFrame();
  header.name = name;
  header.resize(width - 40, 34);
  header.fills = [{ type: "SOLID", color: ACCENT }];
  header.layoutMode = "HORIZONTAL";
  header.primaryAxisSizingMode = "FIXED";
  header.counterAxisSizingMode = "FIXED";
  header.counterAxisAlignItems = "CENTER";
  header.paddingLeft = 12;
  header.itemSpacing = 8;
  header.cornerRadius = 4;

  const headerText = createText(`${emoji}  ${name}`, FONT_SEMI, 12, DARK_TEXT);
  header.appendChild(headerText);

  section.appendChild(header);
  header.x = 20;
  header.y = 14;

  return section;
}

export async function buildPageTemplate(
  page: PageNode,
  title: string,
  problemText: string
): Promise<void> {
  await loadFonts();

  // 1. Label bar (accent color)
  const labelBar = createLabelBar(title);
  labelBar.x = 0;
  labelBar.y = 0;
  page.appendChild(labelBar);

  // 2. Brief panel (dark board, left side)
  const briefPanel = createBriefPanel(problemText);
  briefPanel.x = 0;
  briefPanel.y = 56;
  page.appendChild(briefPanel);

  // 3. Flow sections (dark boards with accent headers)
  const flowSectionWidth = PAGE_WIDTH - FLOW_SECTION_X;
  const flowStartY = 56;

  const flowSections = [
    { emoji: "\uD83D\uDD04", name: "Flow 1" },
    { emoji: "\uD83D\uDD04", name: "Flow 2" },
    { emoji: "\uD83D\uDD04", name: "Flow 3" },
  ];
  for (let i = 0; i < flowSections.length; i++) {
    const y = flowStartY + i * (SECTION_HEIGHT + SECTION_GAP);
    const s = flowSections[i];
    const section = createSection(s.emoji, s.name, y, flowSectionWidth);
    page.appendChild(section);
  }

  // 4. Explorations section (with cleanup reminder)
  const explorationsY = flowStartY + flowSections.length * (SECTION_HEIGHT + SECTION_GAP);
  const explorations = createSection("\uD83D\uDCA1", "Explorations", explorationsY, flowSectionWidth);
  page.appendChild(explorations);

  const reminder = createText(
    "\u26A0\uFE0F  REMOVE WHEN DONE \u2014 this section is for temporary explorations",
    FONT_MONO, 9, MUTED_LIGHT
  );
  explorations.appendChild(reminder);
  reminder.x = 20;
  reminder.y = 58;

  // 5. Components section
  const componentsY = explorationsY + SECTION_HEIGHT + SECTION_GAP;
  const components = createSection("\uD83E\uDDE9", "Components", componentsY, flowSectionWidth);
  page.appendChild(components);

  // 5. ENG Notes card (below brief panel, left sidebar)
  const engNotes = createEngNotesCard();
  engNotes.x = 0;
  engNotes.y = 56 + briefPanel.height + 16;
  page.appendChild(engNotes);

  // 6. Flow Notes card inside Flow 1
  const flow1 = page.children.find(
    (c) => c.type === "SECTION" && c.name.includes("Flow 1")
  ) as SectionNode | undefined;
  if (flow1) {
    const flowNotes = createFlowNotesCard();
    flow1.appendChild(flowNotes);
    flowNotes.x = 20;
    flowNotes.y = 58;
  }
}

// ENG Notes card (sidebar, green stripe, Roboto Mono)
function createEngNotesCard(): FrameNode {
  const noteCard = figma.createFrame();
  noteCard.name = "\uD83D\uDCBB ENG Notes";
  noteCard.resize(BRIEF_PANEL_WIDTH, 1);
  noteCard.fills = [{ type: "SOLID", color: ENG_CARD_BG }];
  noteCard.layoutMode = "VERTICAL";
  noteCard.primaryAxisSizingMode = "AUTO";
  noteCard.counterAxisSizingMode = "FIXED";
  noteCard.paddingTop = 0;
  noteCard.paddingBottom = 0;
  noteCard.paddingLeft = 0;
  noteCard.paddingRight = 0;
  noteCard.itemSpacing = 0;
  noteCard.cornerRadius = 6;
  noteCard.clipsContent = true;

  // Green top stripe (full width)
  const stripe = figma.createFrame();
  stripe.name = "accent-stripe";
  stripe.resize(BRIEF_PANEL_WIDTH, 4);
  stripe.fills = [{ type: "SOLID", color: ENG_GREEN }];
  stripe.layoutAlign = "STRETCH";
  noteCard.appendChild(stripe);

  // Content wrapper with padding
  const content = figma.createFrame();
  content.name = "content";
  content.resize(BRIEF_PANEL_WIDTH, 1);
  content.fills = [];
  content.layoutMode = "VERTICAL";
  content.primaryAxisSizingMode = "AUTO";
  content.counterAxisSizingMode = "FIXED";
  content.layoutAlign = "STRETCH";
  content.paddingTop = 12;
  content.paddingBottom = 16;
  content.paddingLeft = 16;
  content.paddingRight = 16;
  content.itemSpacing = 10;

  const cardTitle = createText("NOTES", FONT_MONO_BOLD, 10, WHITE);
  cardTitle.layoutAlign = "STRETCH";
  content.appendChild(cardTitle);

  const bullet1 = createText("\u2022 Add engineering notes here...", FONT_MONO, 9, MUTED_LIGHT);
  bullet1.layoutAlign = "STRETCH";
  bullet1.textAutoResize = "HEIGHT";
  content.appendChild(bullet1);

  const bullet2 = createText("\u2022 Implementation considerations", FONT_MONO, 9, MUTED_LIGHT);
  bullet2.layoutAlign = "STRETCH";
  bullet2.textAutoResize = "HEIGHT";
  content.appendChild(bullet2);

  noteCard.appendChild(content);
  return noteCard;
}

// Flow Notes card (compact, inside flow sections)
function createFlowNotesCard(): FrameNode {
  const card = figma.createFrame();
  card.name = "\uD83D\uDCDD Flow Notes";
  card.resize(180, 1);
  card.fills = [{ type: "SOLID", color: ENG_CARD_BG }];
  card.layoutMode = "VERTICAL";
  card.primaryAxisSizingMode = "AUTO";
  card.counterAxisSizingMode = "FIXED";
  card.paddingTop = 14;
  card.paddingBottom = 14;
  card.paddingLeft = 12;
  card.paddingRight = 12;
  card.itemSpacing = 8;
  card.cornerRadius = 4;

  const title = createText("NOTES", FONT_MONO_BOLD, 10, WHITE);
  title.layoutAlign = "STRETCH";
  card.appendChild(title);

  const body = createText(
    "\u2022 General notes about this flow...\n\u2022 Key decisions or constraints",
    FONT_MONO, 9, MUTED_LIGHT
  );
  body.layoutAlign = "STRETCH";
  body.textAutoResize = "HEIGHT";
  card.appendChild(body);

  return card;
}
