import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";

export interface SettingsState {
  isOpen: boolean;

  // Personalized Prompt
  user_prompt: string;
  history_memory_on: boolean;
  history_memory_save: boolean;
}

const initialState: SettingsState = {
  isOpen: false,

  user_prompt: "",
  history_memory_on: true,
  history_memory_save: true,
};

export const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    openSettingsModal(state) {
      state.isOpen = true;
    },

    closeSettingsModal(state) {
      state.isOpen = false;
    },

    updateField<K extends keyof Omit<SettingsState, "isOpen">>(
      state: SettingsState,
      action: PayloadAction<{ key: K; value: SettingsState[K] }>
    ) {
      state[action.payload.key] = action.payload.value;
    },

    resetPromptSettings(state) {
      state.user_prompt = "";
      state.history_memory_on = true;
      state.history_memory_save = true;
    },
  },
});

export const selectSettings = (state: RootState) => state.settings;

export const {
  openSettingsModal,
  closeSettingsModal,
  updateField,
  resetPromptSettings,
} = settingsSlice.actions;

export default settingsSlice.reducer;