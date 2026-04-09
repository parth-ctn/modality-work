import { createSlice } from "@reduxjs/toolkit";

const warningModalSlice = createSlice({
    name: "warningModal",
    initialState: {
        isOpen: false,
        title: "",
        message: "",
        className: ""
    },
    reducers: {
        openWarningModal: (state, action) => {
            const { title, message, className } = action.payload;
            state.isOpen = true;
            state.title = title;
            state.message = message;
            state.className = className;
        },
        closeWarningModal: (state) => {
            state.isOpen = false;
            state.title = "";
            state.message = "";
            state.className = "";
        },
    },
});

export const { openWarningModal, closeWarningModal } = warningModalSlice.actions;
export default warningModalSlice.reducer;
