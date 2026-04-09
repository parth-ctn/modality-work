import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { BASE_URL, REFRESH_TOKEN_KEY, TOKEN_KEY, USERNAME } from "../../services/apiEnv";
import tokenService from "../../services/tokenService";

interface AuthState {
    username: string | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
}

// Load initial state from localStorage if available
const loadInitialState = (): AuthState => {
    if (typeof window === "undefined") {
        return {
            username: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
        };
    }

    const username = localStorage.getItem(USERNAME) || "Guest";
    const accessToken = localStorage.getItem(TOKEN_KEY);
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    const isAuthenticated = !!username  && !!accessToken;

    return {
        username,
        accessToken,
        refreshToken,
        isAuthenticated,
    };
};

const initialState: AuthState = loadInitialState();

export const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setAuth: (state, action: PayloadAction<AuthState>) => {
            if (typeof window !== "undefined") {
                localStorage.setItem(TOKEN_KEY, action.payload.accessToken || "");
                localStorage.setItem(REFRESH_TOKEN_KEY, action.payload.refreshToken || "");
                localStorage.setItem(USERNAME, action.payload.username || "");
            }
            
            // Compute authentication flag
            const isAuthenticated =
                !!action.payload.accessToken &&
                !!action.payload.refreshToken &&
                !!action.payload.username 

            return {
                ...action.payload,
                isAuthenticated,
            };
        },

        clearAuth: () => {
            if (typeof window !== "undefined") {
                tokenService.clearTokens()
            }

            return {
                username: null,
                accessToken: null,
                refreshToken: null,
                isAuthenticated: false,
            };
        },
    },
});

export const { setAuth, clearAuth } = authSlice.actions;
export default authSlice.reducer;
