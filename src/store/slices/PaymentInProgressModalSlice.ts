import { createSlice } from "@reduxjs/toolkit";

interface PaymentInProgressModalState {
  isOpen: boolean;
}

const initialState: PaymentInProgressModalState = {
  isOpen: false,
};

const paymentInProgressModalSlice = createSlice({
  name: "paymentInProgressModal",
  initialState,
  reducers: {
    openPaymentInProgressModal: (state) => {
      state.isOpen = true;
    },
    
    closePaymentInProgressModal: (state) => {
      state.isOpen = false;
    },
  },
});

export const {
  openPaymentInProgressModal,
  closePaymentInProgressModal,
} = paymentInProgressModalSlice.actions;

export default paymentInProgressModalSlice.reducer;