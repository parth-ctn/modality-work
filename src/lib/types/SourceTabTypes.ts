export interface SourceItem {
  link: string;
  domain: string;
  title: string;
  description: string;
  favicon: string | null
}

export type SourceData = Record<string, SourceItem[]>;