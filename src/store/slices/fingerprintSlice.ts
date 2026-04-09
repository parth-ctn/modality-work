import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Define the structure of the FingerprintState interface
export interface FingerprintState {
  requestId: string;
  visitorId: string;
}

// Define the initial state using FingerprintState
const initialState: FingerprintState = {
  requestId: "",
  visitorId: "",
};

// Create the slice
export const fingerprintSlice = createSlice({
  name: "fingerprint",
  initialState,
  reducers: {
    // Action to set fingerprint data
    setFingerPrint: (state, action: PayloadAction<FingerprintState>) => {
      state.requestId = action.payload.requestId;
      state.visitorId = action.payload.visitorId;
    },

    // Action to reset fingerprint data
    removeFingerPrint: () => initialState,
  },
});

// Export actions
export const { setFingerPrint, removeFingerPrint } = fingerprintSlice.actions;

// Export reducer
export default fingerprintSlice.reducer;
