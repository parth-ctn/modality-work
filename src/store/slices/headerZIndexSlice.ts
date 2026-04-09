import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store"; // adjust path if needed

// Define the state structure
export interface HeaderZIndexState {
  isActive: boolean;
}

// Initial state
const initialState: HeaderZIndexState = {
  isActive: false,
};

// Create slice
export const headerZIndexSlice = createSlice({
  name: "headerZIndex",
  initialState,
  reducers: {
    setHeaderZIndex: (state, action: PayloadAction<boolean>) => {
      state.isActive = action.payload;
    },
    toggleHeaderZIndex: (state) => {
      state.isActive = !state.isActive;
    },
    resetHeaderZIndex: () => initialState,
  },
});

// ✅ Selector — to read z-index active state
export const selectHeaderZIndex = (state: RootState) => state.headerZIndex.isActive;

// Export actions
export const { setHeaderZIndex, toggleHeaderZIndex, resetHeaderZIndex } =
  headerZIndexSlice.actions;

// Export reducer
export default headerZIndexSlice.reducer;
