import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface LearnMoreState {
    text: string | null;
    visible: boolean;
    referenceUuid: string;
}

const initialState: LearnMoreState = {
    text: null,
    visible: false,
    referenceUuid: "",
};

const learnMoreSlice = createSlice({
    name: "learnMore",
    initialState,
    reducers: {
        setLearnMoreText: (
            state,
            action: PayloadAction<{ text: string; referenceUuid: string }>
        ) => {
            state.text = action.payload.text;
            state.referenceUuid = action.payload.referenceUuid;
            state.visible = true;
        },

        clearLearnMoreText: (state) => {
            state.text = null;
            state.visible = false;
            state.referenceUuid = "";
        },

        setLearnMoreVisible: (state, action: PayloadAction<boolean>) => {
            state.visible = action.payload;
        },
    },
});

export const {
    setLearnMoreText,
    clearLearnMoreText,
    setLearnMoreVisible,
} = learnMoreSlice.actions;

export default learnMoreSlice.reducer;