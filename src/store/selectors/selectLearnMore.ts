import type { RootState } from "../store";
export const selectLearnMore = (state: RootState) => state.learnMore;
export const selectLearnMoreText = (state: RootState) => state.learnMore.text;
export const selectLearnMoreVisible = (state: RootState) => state.learnMore.visible;