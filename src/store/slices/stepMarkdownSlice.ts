import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";

// Define state structure
export interface StepMarkdownState {
    hashId: string | null;
    title: string
}

// Initial state
const initialState: StepMarkdownState = {
    hashId: null,
    title: ""
};

// Create slice
export const stepMarkdownSlice = createSlice({
    name: "stepMarkdown",
    initialState,
    reducers: {
        // Set hash ID
        setStepHashId: (state, action: PayloadAction<string>) => {
            state.hashId = action.payload;
        },

        setStepTitle: (state, action: PayloadAction<string>) => {
            state.title = action.payload;
        },

        // Clear hash ID
        clearStepHashId: (state) => {
            state.hashId = null;
            state.title = "";
        },

        // Reset to initial
        resetStepMarkdown: () => initialState,
    },
});

// ✅ Selector
export const selectStepHashId = (state: RootState) => state.stepMarkdown.hashId;
export const selectStepTitle = (state: RootState) => state.stepMarkdown.title;

// ✅ Export actions
export const { setStepHashId, clearStepHashId, resetStepMarkdown,setStepTitle } =
    stepMarkdownSlice.actions;

// ✅ Export reducer
export default stepMarkdownSlice.reducer;
