import { getPageMeta, setPageMeta, PageMeta } from "../lib/metadata";
import { DEFAULT_PRODUCT_AREAS } from "../lib/constants";

export function initEditMetadata(): void {
  const currentPage = figma.currentPage;
  const meta = getPageMeta(currentPage);

  figma.showUI(__html__, { width: 320, height: 380 });
  figma.ui.postMessage({
    type: "init",
    command: "edit-metadata",
    pageName: currentPage.name,
    meta: meta || { productArea: "", status: "Exploring", problemStatement: "" },
    productAreas: DEFAULT_PRODUCT_AREAS,
  });
}

export interface EditMetaData {
  productArea: string;
  status: string;
  problemStatement: string;
}

export function saveEditMetadata(data: EditMetaData): void {
  const currentPage = figma.currentPage;
  const existing = getPageMeta(currentPage);

  const meta: PageMeta = {
    productArea: data.productArea,
    status: data.status,
    problemStatement: data.problemStatement,
    createdAt: existing?.createdAt || new Date().toISOString(),
  };

  setPageMeta(currentPage, meta);
  figma.notify(`Metadata updated for: ${currentPage.name}`);
  figma.closePlugin();
}
