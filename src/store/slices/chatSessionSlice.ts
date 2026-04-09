import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";

// Define the shape of the state
interface ChatSessionState {
    chatSessionUUID: string | null;
    title: string | null;
    messageList: any[];   // Array of messages
    videos: any[];     // Array of video URLs
    photos: any[];     // Array of photo URLs
    source: any[];     // Array of sources
    step: any[];
    isConversationsRunning: boolean;
    isFetchChatList: boolean;
    SocketStatus: string
}

const initialState: ChatSessionState = {
    chatSessionUUID: null,
    title: null,
    messageList: [],       // Initialize as empty arrays
    videos: [],
    photos: [],
    source: [],
    step: [],
    isConversationsRunning: false,
    isFetchChatList: false,
    SocketStatus:"",
};

const chatSessionSlice = createSlice({
    name: "chatSession",
    initialState,
    reducers: {
        setChatSession: (
            state,
            action: PayloadAction<{ chatSessionUUID: string; title?: string }>
        ) => {
            state.chatSessionUUID = action.payload.chatSessionUUID;
            state.title = action.payload.title ?? null;
        },

        // Action to add a message
        addMessage: (state, action: PayloadAction<any>) => {
            state.messageList = action.payload;
            state.isFetchChatList = false
        },
        // Action to add a video
        addVideo: (state, action: PayloadAction<any>) => {
            state.videos = action.payload;
        },
        // Action to add a photo
        addPhoto: (state, action: PayloadAction<any>) => {
            state.photos = action.payload;
        },
        // Action to add a source
        addSource: (state, action: PayloadAction<any>) => {
            state.source = action.payload;
        },
        // Action to set the current step
        setStep: (state, action: PayloadAction<any>) => {
            state.step = action.payload
        },

        setIsConversationsRunning: (state, action: PayloadAction<any>) => {
            state.isConversationsRunning = action.payload;
        },

        setIsFatchChatList: (state, action: PayloadAction<any>) => {
            state.isFetchChatList = action.payload;
        },
        setSocketStatus: (state, action: PayloadAction<any>) => {
            state.SocketStatus = action.payload;
        },

        clearChatSession: (state) => {
            state.chatSessionUUID = null;
            state.title = null;
            state.messageList = [];
            state.videos = [];
            state.photos = [];
            state.source = [];
            state.step = [];
            state.isConversationsRunning = false
            state.isFetchChatList = false
            state.SocketStatus = ""
        },
    },
});

export const selectChatSession = (state: RootState) => state.chatSession;

export const {
    setChatSession,
    clearChatSession,
    addMessage,
    addVideo,
    addPhoto,
    addSource,
    setStep,
    setIsConversationsRunning,
    setIsFatchChatList,
    setSocketStatus
} = chatSessionSlice.actions;

export default chatSessionSlice.reducer;
