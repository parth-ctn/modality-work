import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";

export interface SocketMessage {
    event?: string;
    data?: any;
    status?: string;
    message?: string;
    [key: string]: any;
}

export interface SocketSessionState {
    chatId: string;
    isConnected: boolean;
    connectionStatus: "connected" | "disconnected" | "reconnecting";
    messages: SocketMessage[];
    streamBuffer: string; // Accumulated stream content
    streamBufferStop: boolean; // While get ##### then stop 
    currentStatus: string; // Current SSE status (Info, Stream, Success, Error, etc.)
    isOngoing: boolean
    currentStatusMessage: string;
    lastUpdate: number;
    reconnectAttempts: number;
    showInstantLoader: boolean;
    wasIdleDisconnected: boolean; // true when closed by idle-disconnect timer (silent reconnect on return)
}

interface MultiSocketState {
    sessions: Record<string, SocketSessionState>;
    activeSessionId: string | null;
}

const initialState: MultiSocketState = {
    sessions: {},
    activeSessionId: null,
};

const multiSocketSlice = createSlice({
    name: "multiSocket",
    initialState,
    reducers: {
        // Create or get existing SSE session
        initSession: (state, action: PayloadAction<{ chatId: string }>) => {
            const { chatId } = action.payload;

            if (!state.sessions[chatId]) {
                state.sessions[chatId] = {
                    chatId,
                    isConnected: false,
                    connectionStatus: "disconnected",
                    messages: [],
                    streamBuffer: "",
                    streamBufferStop: false,
                    currentStatus: "",
                    isOngoing: false,
                    currentStatusMessage: "",
                    lastUpdate: Date.now(),
                    reconnectAttempts: 0,
                    showInstantLoader: false,
                    wasIdleDisconnected: false,
                };
            }
        },

        // Set active session (switching chats)
        setActiveSession: (state, action: PayloadAction<string>) => {
            state.activeSessionId = action.payload;
        },


        setShowInstantLoader: (
            state,
            action: PayloadAction<{ chatId: string; value: boolean }>
        ) => {
            const { chatId, value } = action.payload;
            if (state.sessions[chatId]) {
                state.sessions[chatId].showInstantLoader = value;
                state.sessions[chatId].lastUpdate = Date.now();
            }
        },

        // Update connection status
        updateConnectionStatus: (
            state,
            action: PayloadAction<{
                chatId: string;
                isConnected: boolean;
                connectionStatus: "connected" | "disconnected" | "reconnecting";
            }>
        ) => {
            const { chatId, isConnected, connectionStatus } = action.payload;
            if (state.sessions[chatId]) {
                state.sessions[chatId].isConnected = isConnected;
                state.sessions[chatId].connectionStatus = connectionStatus;
                state.sessions[chatId].lastUpdate = Date.now();

                if (connectionStatus === "connected") {
                    state.sessions[chatId].reconnectAttempts = 0;
                }
            }
        },

        // Add a complete message to session
        addMessageToSession: (
            state,
            action: PayloadAction<{ chatId: string; message: SocketMessage }>
        ) => {
            const { chatId, message } = action.payload;
            if (state.sessions[chatId]) {
                state.sessions[chatId].messages.push(message);
                state.sessions[chatId].lastUpdate = Date.now();
            }
        },

        // Update stream buffer (for streaming messages)
        updateStreamBuffer: (
            state,
            action: PayloadAction<{ chatId: string; content: string }>
        ) => {
            const { chatId, content } = action.payload;

            if (content.startsWith("#####")) {
                state.sessions[chatId].streamBufferStop = true;
                return; // Don't concat this message
            }

            if (state.sessions[chatId] && !state.sessions[chatId].streamBufferStop) {
                state.sessions[chatId].streamBuffer += content;
                state.sessions[chatId].lastUpdate = Date.now();
            }
            state.sessions[chatId].showInstantLoader = false
        },

        // Clear stream buffer (when stream completes)
        clearStreamBuffer: (state, action: PayloadAction<string>) => {
            const chatId = action.payload;
            if (state.sessions[chatId]) {
                state.sessions[chatId].streamBuffer = "";
                state.sessions[chatId].streamBufferStop = false;
            }
        },

        // Update current status
        updateSessionStatus: (
            state,
            action: PayloadAction<{
                chatId: string;
                status: string;
                statusMessage?: string;
            }>
        ) => {
            const { chatId, status, statusMessage } = action.payload;
            if (state.sessions[chatId]) {
                state.sessions[chatId].currentStatus = status;
                state.sessions[chatId].isOngoing = (status == "Info" || status == "Stream" || status == "Stream_Start" || status == "No Relevant");
                state.sessions[chatId].currentStatusMessage = statusMessage || "";
                state.sessions[chatId].lastUpdate = Date.now();
                state.sessions[chatId].showInstantLoader = false;
            }
        },

        // Increment reconnect attempts
        incrementReconnectAttempts: (state, action: PayloadAction<string>) => {
            const chatId = action.payload;
            if (state.sessions[chatId]) {
                state.sessions[chatId].reconnectAttempts += 1;
            }
        },

        // Close a specific SSE session
        closeSession: (
            state,
            action: PayloadAction<{ chatId: string; wasIdleDisconnected?: boolean }>
        ) => {
            const { chatId, wasIdleDisconnected = false } = action.payload;

            if (state.sessions[chatId]) {
                state.sessions[chatId].isConnected = false;
                state.sessions[chatId].connectionStatus = "disconnected";
                state.sessions[chatId].isOngoing = false;
                state.sessions[chatId].streamBuffer = "";
                state.sessions[chatId].streamBufferStop = false;
                state.sessions[chatId].showInstantLoader = false;
                state.sessions[chatId].messages = [];
                state.sessions[chatId].currentStatus = "";
                state.sessions[chatId].wasIdleDisconnected = wasIdleDisconnected;
            }
        },

        // Remove session completely (cleanup)
        removeSession: (state, action: PayloadAction<string>) => {
            const chatId = action.payload;
            delete state.sessions[chatId];

            // If removed session was active, clear active session
            if (state.activeSessionId === chatId) {
                state.activeSessionId = null;
            }
        },

        // Clear all sessions (logout, etc.)
        clearAllSessions: (state) => {
            state.sessions = {};
            state.activeSessionId = null;
        },
    },
});

// Selectors
export const selectMultiSocket = (state: RootState) => state.multiSocket;

export const selectSessionById = (chatId: string) => (state: RootState) => {
    return state.multiSocket.sessions[chatId] || null;
};

export const selectActiveSession = (state: RootState) => {
    const activeId = state.multiSocket.activeSessionId;
    return activeId ? state.multiSocket.sessions[activeId] || null : null;
};

export const selectAllSessions = (state: RootState) => {
    return Object.values(state.multiSocket.sessions);
};

export const selectSessionCount = (state: RootState) => {
    return Object.keys(state.multiSocket.sessions).length;
};


export const {
    initSession,
    setActiveSession,
    updateConnectionStatus,
    addMessageToSession,
    updateStreamBuffer,
    clearStreamBuffer,
    updateSessionStatus,
    incrementReconnectAttempts,
    closeSession,
    removeSession,
    clearAllSessions,
    setShowInstantLoader
} = multiSocketSlice.actions;

export default multiSocketSlice.reducer;
