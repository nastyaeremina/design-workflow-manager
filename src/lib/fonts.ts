import { FONT_BOLD, FONT_SEMI, FONT_REGULAR, FONT_MONO_BOLD, FONT_MONO } from "./constants";

let fontsLoaded = false;

export async function loadFonts(): Promise<void> {
  if (fontsLoaded) return;
  await figma.loadFontAsync(FONT_REGULAR);
  await figma.loadFontAsync(FONT_SEMI);
  await figma.loadFontAsync(FONT_BOLD);
  await figma.loadFontAsync(FONT_MONO_BOLD);
  await figma.loadFontAsync(FONT_MONO);
  fontsLoaded = true;
}
