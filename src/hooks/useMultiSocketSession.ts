import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMultiSocket } from "../context/MultiSocketContext";
import { selectSessionById, setActiveSession } from "../store/slices/multiSocketSlice";
import type { RootState } from "../store/store";
import { selectCredits } from "../store/slices/creditsSlice";

/**
 * Custom hook to manage a specific WebSocket session.
 *
 * Lifecycle behaviour:
 *  - `autoConnect: true`  → connects when the component mounts (if not already connected).
 *  - Idle-disconnected sessions (disconnected by the 2-second idle timer after Success) are
 *    silently reconnected when the user returns to that session.
 *  - Manually-disconnected sessions (e.g. No Credit) are NOT auto-reconnected.
 */
export const useMultiSocketSession = (
    chatId: string,
    options?: {
        autoConnect?: boolean; // Auto-connect when component mounts (default: true)
        setAsActive?: boolean; // Set this session as active in Redux (default: true)
    }
) => {
    const dispatch = useDispatch();
    const { connectSocket, disconnectSocket, sendSocketMessage } = useMultiSocket();
    const { modality_credits } = useSelector(selectCredits);
    const { autoConnect = true, setAsActive = true } = options || {};

    // Per-session state from Redux
    const session = useSelector((state: RootState) => selectSessionById(chatId)(state));

    // ── Auto-connect / idle-reconnect ──────────────────────────────────────────
    useEffect(() => {
        if (!autoConnect || !chatId || modality_credits <= 0) return;

        const isConnected = session?.isConnected ?? false;
        const connectionStatus = session?.connectionStatus ?? "disconnected";

        const shouldConnect =
            // No session yet in Redux — brand new chat
            !session ||
            // Session exists but is disconnected for any reason
            // (idle-timer, sidebar cleanup, or normal nav away)
            // connectSocket is guarded internally: if a socket is already
            // OPEN or CONNECTING it returns immediately, so this is safe.
            (!isConnected && connectionStatus === "disconnected");

        if (shouldConnect) {
            connectSocket(chatId);
        }
    }, [
        chatId,
        autoConnect,
        modality_credits,
        // Only re-run when the connection fields we care about actually change
        session?.isConnected,
        session?.connectionStatus,
        connectSocket,
    ]);

    // ── Set as active session ─────────────────────────────────────────────────
    useEffect(() => {
        if (setAsActive && chatId) {
            dispatch(setActiveSession(chatId));
        }
    }, [chatId, setAsActive, dispatch]);

    // ── Memoized session data ─────────────────────────────────────────────────
    const sessionData = useMemo(() => {
        if (!session) {
            return {
                isConnected: false,
                connectionStatus: "disconnected" as const,
                messages: [],
                streamBuffer: "",
                currentStatus: "",
                currentStatusMessage: "",
                lastUpdate: 0,
                isOngoing: false,
                showInstantLoader: false,
                wasIdleDisconnected: false,
            };
        }

        return {
            isConnected: session.isConnected,
            connectionStatus: session.connectionStatus,
            messages: session.messages,
            streamBuffer: session.streamBuffer,
            currentStatus: session.currentStatus,
            currentStatusMessage: session.currentStatusMessage,
            lastUpdate: session.lastUpdate,
            isOngoing: session.isOngoing,
            showInstantLoader: session.showInstantLoader,
            wasIdleDisconnected: session.wasIdleDisconnected,
        };
    }, [session]);

    // ── Imperative helpers ────────────────────────────────────────────────────
    const connect = () => connectSocket(chatId);
    const disconnect = () => disconnectSocket(chatId);

    return {
        ...sessionData,
        connect,
        disconnect,
        sendSocketMessage,
        chatId,
    };
};
