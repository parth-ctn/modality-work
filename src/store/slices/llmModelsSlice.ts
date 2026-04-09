import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";
import type { LLMApiResponse } from "../../utils/llmModelConfig";

interface LLMModelsState {
  rawData: LLMApiResponse;
  model_name: string;
  llm_client: string;
}

const initialState: LLMModelsState = {
  rawData: {},
  model_name: "gpt-4o-mini",
  llm_client: "chatgpt",
};

export const llmModelsSlice = createSlice({
  name: "llmModels",
  initialState,
  reducers: {
    setRawModels(state, action: PayloadAction<LLMApiResponse>) {
      state.rawData = action.payload;
    },
    setSelectedModel(state, action: PayloadAction<{ model_name: string; llm_client: string }>) {
      state.model_name = action.payload.model_name;
      state.llm_client = action.payload.llm_client;
    },
  },
});

export const selectRawModels = (state: RootState) => state.llmModels.rawData;
export const selectSelectedModel = (state: RootState) => ({
  model_name: state.llmModels.model_name,
  llm_client: state.llmModels.llm_client,
});

export const { setRawModels, setSelectedModel } = llmModelsSlice.actions;

export default llmModelsSlice.reducer;
