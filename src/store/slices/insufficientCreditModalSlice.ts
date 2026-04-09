import { createSlice } from "@reduxjs/toolkit";

interface InsufficientCreditModalState {
  isOpen: boolean;
}

const initialState: InsufficientCreditModalState = {
  isOpen: false,
};

const insufficientCreditModalSlice = createSlice({
  name: "insufficient_credit_modal",
  initialState,
  reducers: {
    openInsufficientCreditModal: (state) => {
      state.isOpen = true;
    },
    closeInsufficientCreditModal: (state) => {
      state.isOpen = false;
    },
  },
});

export const {
  openInsufficientCreditModal,
  closeInsufficientCreditModal,
} = insufficientCreditModalSlice.actions;

export default insufficientCreditModalSlice.reducer;