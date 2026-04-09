import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface MaintenanceState {
  id: number | null;
  enabled: boolean;
  message: string;
  modules: string[];
  start_at: string | null;
  end_at: string | null;
  updated_at: string | null;
  loading: boolean;
}

type MaintenancePayload = Omit<MaintenanceState, "loading">;

const initialState: MaintenanceState = {
  id: null,
  enabled: false,
  message: "",
  modules: [],
  start_at: null,
  end_at: null,
  updated_at: null,
  loading: false,
};

const maintenanceSlice = createSlice({
  name: "maintenance",
  initialState,
  reducers: {
    setMaintenance(state, action: PayloadAction<MaintenancePayload>) {
        console.log(action);
        
      return {
        ...state,
        ...action.payload,
        loading: false,
      };
    },

    updateMaintenance(state, action: PayloadAction<Partial<MaintenanceState>>) {
      Object.assign(state, action.payload);
    },

    toggleMaintenance(state) {
      state.enabled = !state.enabled;
    },

    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },

    resetMaintenance: () => initialState,
  },
});

export const {
  setMaintenance,
  updateMaintenance,
  toggleMaintenance,
  setLoading,
  resetMaintenance,
} = maintenanceSlice.actions;

export default maintenanceSlice.reducer;