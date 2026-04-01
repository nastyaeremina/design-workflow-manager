// Colors
export const BOARD_BG: RGB = { r: 0.349, g: 0.349, b: 0.349 }; // #595959
export const ACCENT: RGB = { r: 0.737, g: 0.906, b: 0.957 };   // #BCE7F4
export const WHITE: RGB = { r: 1, g: 1, b: 1 };
export const DARK_TEXT: RGB = { r: 0.13, g: 0.13, b: 0.13 };    // #222222
export const MUTED_LIGHT: RGB = { r: 0.85, g: 0.85, b: 0.85 };  // #D9D9D9

// Dimensions
export const PAGE_WIDTH = 4000;
export const LABEL_BAR_HEIGHT = 44;
export const BRIEF_PANEL_WIDTH = 260;
export const SECTION_HEIGHT = 480;
export const SECTION_GAP = 100;
export const FLOW_SECTION_X = 280;

// Fonts
export const FONT_BOLD: FontName = { family: "Inter", style: "Bold" };
export const FONT_SEMI: FontName = { family: "Inter", style: "Semi Bold" };
export const FONT_REGULAR: FontName = { family: "Inter", style: "Regular" };
export const FONT_MONO_BOLD: FontName = { family: "Roboto Mono", style: "Bold" };
export const FONT_MONO: FontName = { family: "Roboto Mono", style: "Regular" };

// ENG Notes
export const ENG_GREEN: RGB = { r: 0.302, g: 0.784, b: 0.471 }; // #4DC878
export const ENG_CARD_BG: RGB = { r: 0.25, g: 0.25, b: 0.25 };  // darker card

// Metadata
export const META_KEY = "dwm-meta";
export const INDEX_PAGE_ID_KEY = "dwm-index-page-id";
export const INDEX_PAGE_NAME = "\uD83C\uDF0D Index";

// Default product areas (suggestions for the UI)
export const DEFAULT_PRODUCT_AREAS = [
  "Onboarding",
  "Payments",
  "Search",
  "Settings",
  "Dashboard",
  "Notifications",
];

// Status options
export const STATUS_OPTIONS = [
  "Exploring",
  "In Review",
  "Building",
  "Shipped",
  "Parked",
] as const;

export type Status = (typeof STATUS_OPTIONS)[number];

// Brief panel sections
export const BRIEF_SECTIONS = [
  { emoji: "\uD83D\uDD0D", heading: "Problem", placeholder: "What user pain point are we solving?" },
  { emoji: "\uD83C\uDFAF", heading: "Objective", placeholder: "What outcome are we targeting?" },
  { emoji: "\u26A1", heading: "Key Behavior", placeholder: "What should users be able to do?" },
  { emoji: "\u2705", heading: "Success Criteria", placeholder: "How do we know we've succeeded?" },
] as const;
