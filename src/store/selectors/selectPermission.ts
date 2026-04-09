import type { RootState } from "../store";

export const selectPermissions = (state: RootState) =>
  state.permission.permissions;
