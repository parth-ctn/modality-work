import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store"; // adjust path if needed

// Define chat session structure
export interface ChatSession {
  session_uuid: string;
  title: string;
}

// Define the state structure
export interface SidebarState {
  isOpen: boolean;
  data: {
    recent_history: ChatSession[];
    older_history: ChatSession[];
  };
}

// Initial state
const initialState: SidebarState = {
  isOpen: window.innerWidth < 991 ? window.innerWidth < 991 : true,
  data: {
    recent_history: [],
    older_history: [],
  },
};

// Create slice
export const sidebarSlice = createSlice({
  name: "sidebar",
  initialState,
  reducers: {
    // ✅ Keep existing reducers
    setSidebar: (state, action: PayloadAction<boolean>) => {
      state.isOpen = action.payload;
    },
    toggleSidebar: (state) => {
      state.isOpen = !state.isOpen;
    },
    resetSidebar: () => initialState,

    // ✅ New reducers for data management
    setSidebarData: (
      state,
      action: PayloadAction<{
        recent_history?: ChatSession[];
        older_history?: ChatSession[];
      }>
    ) => {
      state.data.recent_history = action.payload.recent_history ?? [];
      state.data.older_history = action.payload.older_history ?? [];
    },

    addRecentHistoryItem: (state, action: PayloadAction<ChatSession>) => {
      const exists = state.data.recent_history.some(
        (chat) => chat.session_uuid === action.payload.session_uuid
      );
      if (!exists) {
        state.data.recent_history.unshift(action.payload);
      }
    },

    addOlderHistoryItem: (state, action: PayloadAction<ChatSession>) => {
      const exists = state.data.older_history.some(
        (chat) => chat.session_uuid === action.payload.session_uuid
      );
      if (!exists) {
        state.data.older_history.unshift(action.payload);
      }
    },
  },
});

// ✅ Selectors
export const selectSidebar = (state: RootState) => state.sidebar.isOpen;
export const selectSidebarData = (state: RootState) => state.sidebar.data;

// Export actions
export const {
  setSidebar,
  toggleSidebar,
  resetSidebar,
  setSidebarData,
  addRecentHistoryItem,
  addOlderHistoryItem,
} = sidebarSlice.actions;

// Export reducer
export default sidebarSlice.reducer;
