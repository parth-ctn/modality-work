import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface PermissionState {
  permissions: string[];
}

const initialState: PermissionState = {
  permissions: [],
};

const permissionSlice = createSlice({
  name: "permission",
  initialState,
  reducers: {
    setPermissions(state, action: PayloadAction<string[]>) {
      state.permissions = action.payload;
    },

    addPermission(state, action: PayloadAction<string>) {
      if (!state.permissions.includes(action.payload)) {
        state.permissions.push(action.payload);
      }
    },

    removePermission(state, action: PayloadAction<string>) {
      state.permissions = state.permissions.filter(
        (p) => p !== action.payload
      );
    },

    clearPermissions() {
      return initialState;
    },
  },
});

export const {
  setPermissions,
  addPermission,
  removePermission,
  clearPermissions,
} = permissionSlice.actions;

export default permissionSlice.reducer;
