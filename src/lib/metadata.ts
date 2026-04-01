import { META_KEY, INDEX_PAGE_ID_KEY } from "./constants";

export interface PageMeta {
  productArea: string;
  status: string;
  problemStatement: string;
  createdAt: string;
}

export function getPageMeta(page: PageNode): PageMeta | null {
  const raw = page.getPluginData(META_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PageMeta;
  } catch (_err) {
    return null;
  }
}

export function setPageMeta(page: PageNode, meta: PageMeta): void {
  page.setPluginData(META_KEY, JSON.stringify(meta));
}

export function getIndexPageId(): string {
  return figma.root.getPluginData(INDEX_PAGE_ID_KEY);
}

export function setIndexPageId(id: string): void {
  figma.root.setPluginData(INDEX_PAGE_ID_KEY, id);
}
