import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type PlanUiMode = "plan" | "topup" | null;

interface PlanUiState {
  isOpen: boolean;
  mode: PlanUiMode;
}

const initialState: PlanUiState = {
  isOpen: false,
  mode: null,
};

const planUiSlice = createSlice({
  name: "planUi",
  initialState,
  reducers: {
    openPlanUi: (state, action: PayloadAction<PlanUiMode>) => {
      state.isOpen = true;
      state.mode = action.payload;
    },

    closePlanUi: (state) => {
      state.isOpen = false;
      state.mode = null;
    },
  },
});

export const { openPlanUi, closePlanUi } = planUiSlice.actions;
export default planUiSlice.reducer;