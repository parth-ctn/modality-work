import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";

interface CreditsState {
    modality_credits: number;
}

const initialState: CreditsState = {
    modality_credits: 0,
};

const creditsSlice = createSlice({
    name: "credits",
    initialState,
    reducers: {
        // ✅ set both credits
        setCredits: (state, action: PayloadAction<CreditsState>) => {
            state.modality_credits = action.payload.modality_credits;
        },

        // ✅ reset back to initial values
        resetCredits: () => initialState,
    },
});

export const { setCredits, resetCredits } = creditsSlice.actions;
export default creditsSlice.reducer;

// ✅ Selectors
export const selectCredits = (state: RootState) => state.credits;
