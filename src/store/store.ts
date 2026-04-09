import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import fingerprintReducer from "./slices/fingerprintSlice";
import chatSessionReducer from "./slices/chatSessionSlice";
import creditsReducer from "./slices/creditsSlice";
import headerZIndexReducer from "./slices/headerZIndexSlice";
import stepMarkdownReducer from "./slices/stepMarkdownSlice";
import sidebarReducer from "./slices/sidebarSlice";
import settingsReducer from "./slices/settingsSlice";
import multiSocketReducer from "./slices/multiSocketSlice";
import warningModalReducer from "./slices/warningModalSlice";
import permissionReducer from "./slices/permissionSlice";
import planUiReducer from "./slices/planUiSlice";
import maintenanceReducer from "./slices/maintenanceSlice";
import paymentInProgressModalReducer from "./slices/PaymentInProgressModalSlice";
import insufficientCreditModalReducer from "./slices/insufficientCreditModalSlice";
import learnMoreReducer from "./slices/learnMoreSlice"
import llmModelsReducer from "./slices/llmModelsSlice"

export const store = configureStore({
  reducer: {
    fingerprint: fingerprintReducer,
    auth: authReducer,
    chatSession: chatSessionReducer,
    credits: creditsReducer,
    headerZIndex: headerZIndexReducer,
    stepMarkdown: stepMarkdownReducer,
    sidebar: sidebarReducer,
    settings: settingsReducer,
    multiSocket: multiSocketReducer,
    warningModal: warningModalReducer,
    permission: permissionReducer,
    planUi: planUiReducer,
    maintenance: maintenanceReducer,
    paymentInProgressModal: paymentInProgressModalReducer,
    insufficientCreditModal: insufficientCreditModalReducer,
    learnMore: learnMoreReducer,
    llmModels: llmModelsReducer,
  },
});

// ✅ Types for useSelector & useDispatch
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
