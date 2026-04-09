export type CreditsUiProps = {
  label: string;
  initialCredits?: number;
  onRefresh?: () => Promise<number>; // async refresh handler
};
