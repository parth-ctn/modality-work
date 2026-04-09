export interface  SouceCardProps {
  title: string;
  description: string;
  link: string;
  domain: string;
  onShowAll?: () => void;
  showMoreLink?: boolean;
  extraSourcesCount?: number;
  favicon?: string | null
  isExpanded?: boolean;
  itemLength?: number;
}