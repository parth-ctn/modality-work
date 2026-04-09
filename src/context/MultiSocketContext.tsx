import { store } from "../store/store";

import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    type ReactNode,
} from "react";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { selectFingerprint } from "../store/selectors/selectFingerprint";
import { API_BASE_URL, SOCKET_BASE_URL, SCRAPPER_API_BASE_URL, TOKEN_KEY } from "../services/apiEnv";
import { eventStrem, tokenRefresh } from "../services/apiEndPoint";
import {
    initSession,
    updateConnectionStatus,
    addMessageToSession,
    updateStreamBuffer,
    clearStreamBuffer,
    updateSessionStatus,
    incrementReconnectAttempts,
    closeSession,
    type SocketMessage,
} from "../store/slices/multiSocketSlice";
import { addMessage, selectChatSession } from "../store/slices/chatSessionSlice";
import { setCredits } from "../store/slices/creditsSlice";
import tokenService from "../services/tokenService";
import axios from "axios";
import { formatDateTime } from "../services/formatDate";
import { useLatestCredits } from "../hooks/useLatestCredits";

interface MultiSocketContextType {
    connectSocket: (chatId: string) => void;
    disconnectSocket: (chatId: string) => void;
    sendSocketMessage: (chatId: string, payload: any) => void;
}

const MultiSocketContext = createContext<MultiSocketContextType | undefined>(undefined);

/* ==========================================================
   🔥 ANTI-THROTTLE DELAY UTILITIES (SAFARI SAFE)
   ========================================================== */
const microtask = () =>
    new Promise((resolve) => {
        const channel = new MessageChannel();
        channel.port1.onmessage = () => resolve(true);
        channel.port2.postMessage(true);
    });

const idleDelay = (ms: number) =>
    "requestIdleCallback" in window
        ? new Promise((resolve) => {
            const start = performance.now();
            const tick = () => {
                if (performance.now() - start >= ms) return resolve(true);
                (window as any).requestIdleCallback(tick);
            };
            (window as any).requestIdleCallback(tick);
        })
        : new Promise((resolve) => setTimeout(resolve, ms)); // 🧭 SAFARI FIX

const rafDelay = (ms: number) =>
    new Promise((resolve) => {
        const start = performance.now();
        const loop = () => {
            if (performance.now() - start >= ms) return resolve(true);
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    });

const hybridDelay = async (ms: number, isStream: boolean) =>
    isStream ? microtask() : idleDelay(ms).catch(() => rafDelay(ms));

/* ==========================================================
   🔥 MULTI-SOCKET PROVIDER
   ========================================================== */
export const MultiSocketProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const dispatch = useDispatch();
    const token = localStorage.getItem(TOKEN_KEY);
    const { visitorId } = useSelector(selectFingerprint);
    const getLatestCredit = useLatestCredits();

    // ── Core socket map ──────────────────────────────────────
    const socketsRef = useRef<Record<string, WebSocket>>({});
    const messageQueuesRef = useRef<Record<string, SocketMessage[]>>({});
    const processingFlagsRef = useRef<Record<string, boolean>>({});

    // ── Reconnect control ────────────────────────────────────
    const reconnectTimeoutsRef = useRef<Record<string, any>>({});
    const reconnectAttemptsRef = useRef<Record<string, number>>({});

    // ── Stop / success flags for queue processor ─────────────
    const processStopFlagRef = useRef<Record<string, boolean>>({});     // false = Stopped signal received
    const processSuccessFlagRef = useRef<Record<string, boolean>>({});  // true  = Success received, flush done

    // ── Lifecycle guards ─────────────────────────────────────
    /**
     * Set to `true` before calling socket.close() intentionally (manual disconnect,
     * idle-disconnect, No Credit). The onclose handler checks this flag to decide
     * whether to schedule a reconnect.
     */
    const intentionalCloseRef = useRef<Record<string, boolean>>({});

    /**
     * Per-session idle-disconnect timers. Started on Success, cancelled when a new
     * message is sent so a fast follow-up question doesn't close the socket.
     */
    const idleDisconnectTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

    /**
     * When sendSocketMessage is called while the socket is still CONNECTING,
     * we store the payload here and flush it the moment onopen fires.
     * This prevents the "WebSocket not connected" error during the connect race.
     */
    const pendingMessagesRef = useRef<Record<string, any>>({});

    /* ==========================================================
       📨 MESSAGE QUEUE PROCESSOR
       ========================================================== */
    const processMessageQueue = async (chatId: string) => {
        const queue = messageQueuesRef.current[chatId];
        if (!queue || queue.length === 0 || processingFlagsRef.current[chatId]) return;

        processingFlagsRef.current[chatId] = true;

        try {
            // processStopFlagRef is set to false when a "Stopped" message arrives.
            // processSuccessFlagRef is set to true when "Success" is handled directly.
            // Either condition exits the loop.
            while (
                queue.length > 0 &&
                processStopFlagRef.current[chatId] !== false &&
                !processSuccessFlagRef.current[chatId]
            ) {
                const message = queue.shift()!;
                const isStream = message.status === "Stream" || message.status === "Stream_Start";

                if (isStream) {
                    dispatch(updateStreamBuffer({ chatId, content: message.message || "" }));
                } else {
                    dispatch(addMessageToSession({ chatId, message }));
                }

                dispatch(
                    updateSessionStatus({
                        chatId,
                        status: message.status || "",
                        statusMessage: message.message || "",
                    })
                );

                await hybridDelay(isStream ? 0 : 10, isStream);
            }

            // If we exited because of a Stopped signal, clear any partial buffer
            if (processStopFlagRef.current[chatId] === false) {
                dispatch(clearStreamBuffer(chatId));
                dispatch(
                    updateSessionStatus({
                        chatId,
                        status: "Stopped",
                        statusMessage: "",
                    })
                );
            }

        } finally {
            processingFlagsRef.current[chatId] = false; // 🧭 SAFARI SAFETY
        }
    };

    const enqueueMessage = (chatId: string, message: SocketMessage) => {
        messageQueuesRef.current[chatId] ||= [];
        messageQueuesRef.current[chatId].push(message);
        processMessageQueue(chatId);
    };

    const mergeFinalMessage = (
        messageList: any[],
        finalMessage: any
    ) => {
        const isProperMessage =
            finalMessage?.session_history_uuid != null ||
            finalMessage?.question != null ||
            finalMessage?.md_response != null;

        const filtered = messageList
            .filter(m => m?.isTemporary !== true)
            .filter(m =>
                finalMessage?.session_history_uuid == null ||
                m?.session_history_uuid !== finalMessage?.session_history_uuid
            );

        return isProperMessage ? [...filtered, finalMessage] : filtered;
    };

    const refreshAccessToken = async (): Promise<string> => {
        const refreshToken = tokenService.getRefreshToken();
        if (!refreshToken) throw new Error("No refresh token available");

        try {
            const response = await axios.post<{ access: string }>(
                `${SCRAPPER_API_BASE_URL}/${tokenRefresh}`,
                { refresh: refreshToken }
            );
            const { access } = response.data;
            tokenService.setToken(access);
            return access;
        } catch (error) {
            tokenService.clearTokens();
            throw error;
        }
    };

    /* ==========================================================
       🧹 INTERNAL CLEANUP  (does NOT dispatch — used by onclose)
       ========================================================== */
    const cleanupRefs = (chatId: string) => {
        delete socketsRef.current[chatId];
        delete messageQueuesRef.current[chatId];
        delete processingFlagsRef.current[chatId];
    };

    /* ==========================================================
       🔌 CONNECT SOCKET
       ========================================================== */
    const connectSocket = useCallback((chatId: string) => {
        if (!visitorId || !chatId) return;

        // Already have an open / connecting socket — skip
        const existing = socketsRef.current[chatId];
        if (
            existing &&
            (existing.readyState === WebSocket.OPEN ||
                existing.readyState === WebSocket.CONNECTING)
        ) {
            return;
        }

        dispatch(initSession({ chatId }));

        // Make sure intentional flag is clear before opening
        delete intentionalCloseRef.current[chatId];

        const url = `${SOCKET_BASE_URL}/modality/chat/${chatId}/?token=${token || ""}&visitor_id=${visitorId}`;
        const socket = new WebSocket(url);

        socketsRef.current[chatId] = socket;
        messageQueuesRef.current[chatId] = [];
        processingFlagsRef.current[chatId] = false;

        // ✅ FIX: initialize to true so the queue processor can run immediately
        processStopFlagRef.current[chatId] = true;

        /* ── onopen ─────────────────────────────────────────── */
        socket.onopen = () => {
            dispatch(
                updateConnectionStatus({
                    chatId,
                    isConnected: true,
                    connectionStatus: "connected",
                })
            );
            toast.dismiss();

            // Reset backoff counter on successful connect
            reconnectAttemptsRef.current[chatId] = 0;

            if (reconnectTimeoutsRef.current[chatId]) {
                clearTimeout(reconnectTimeoutsRef.current[chatId]);
                delete reconnectTimeoutsRef.current[chatId];
            }

            // ✅ FIX: flush any message that was queued while the socket was CONNECTING
            const pending = pendingMessagesRef.current[chatId];
            if (pending !== undefined) {
                delete pendingMessagesRef.current[chatId];
                processSuccessFlagRef.current[chatId] = false;
                processStopFlagRef.current[chatId] = true;
                messageQueuesRef.current[chatId] = [];
                socket.send(JSON.stringify(pending));
            }
        };

        /* ── onmessage ──────────────────────────────────────── */
        socket.onmessage = (event) => {
            if (!event.data) return; // 🧭 SAFARI FIX

            try {
                let parsedData: any;
                try {
                    parsedData = JSON.parse(event.data);
                } catch {
                    if (typeof event.data === "string" && event.data.trim()) {
                        parsedData = { status: "Stream", message: event.data, content: event.data };
                    } else {
                        return;
                    }
                }

                const data: SocketMessage | any = {
                    ...parsedData,
                    status: parsedData.status || parsedData.type || parsedData.event || "",
                    message: parsedData.message || parsedData.content || parsedData.text || "",
                };

                // Normalize statuses to match Redux handlers
                const statusStr = data.status || "";
                if (statusStr.toLowerCase() === "stream") data.status = "Stream";
                if (statusStr.toLowerCase() === "stream_start") data.status = "Stream_Start";
                if (statusStr.toLowerCase() === "error") data.status = "Error";
                if (statusStr.toLowerCase() === "success" || statusStr.toLowerCase() === "done") data.status = "Success";
                if (statusStr.toLowerCase() === "stopped") data.status = "Stopped";
                if (statusStr.toLowerCase() === "unauthorized") data.status = "Unauthorized";
                if (statusStr.toLowerCase() === "no credit") data.status = "No Credit";
                if (statusStr.toLowerCase() === "info" || statusStr.toLowerCase() === "update") {
                    data.status = "Info";
                    if (
                        data.message === "Modality websocket connected!" ||
                        data.message === "Completed message processing."
                    ) {
                        data.status = "Connected";
                    }
                }

                // ── Unauthorized: refresh token ───────────────────────
                if (data.status === "Unauthorized") {
                    refreshAccessToken();
                }

                // ── Stopped: abort queue processing ──────────────────
                if (data.status === "Stopped") {
                    // Setting to false is the signal for processMessageQueue to exit
                    processStopFlagRef.current[chatId] = false;
                    messageQueuesRef.current[chatId] = [];
                    processingFlagsRef.current[chatId] = false;
                }

                // ── No Credit: close intentionally (no reconnect) ─────
                if (data.status === "No Credit") {
                    dispatch(setCredits({ modality_credits: 0 }));
                    disconnectSocket(chatId);
                    return;
                }

                // ── Success: flush final message, then idle-disconnect ─
                if (data.status === "Success" && data?.message?.question) {
                    processSuccessFlagRef.current[chatId] = true;
                    messageQueuesRef.current[chatId] = [];
                    processingFlagsRef.current[chatId] = false;
                    getLatestCredit(visitorId);

                    const state = store.getState();
                    const { messageList, chatSessionUUID } = selectChatSession(state);
                    const currentStreamBuffer = state.multiSocket.sessions[chatId]?.streamBuffer || "";

                    let finalMsgObj: any = data;
                    if (data.message && typeof data.message === "object") {
                        finalMsgObj = { ...(data.message as object) };
                        if (finalMsgObj.query_uuid && !finalMsgObj.session_history_uuid) {
                            finalMsgObj.session_history_uuid = finalMsgObj.query_uuid;
                        }
                        if (finalMsgObj.created_at) {
                            finalMsgObj.created_at = formatDateTime(finalMsgObj.created_at);
                        }
                    }

                    // Fallback: if backend success payload lacks md_response, use stream buffer
                    if (!finalMsgObj.md_response && currentStreamBuffer) {
                        finalMsgObj = { ...finalMsgObj, md_response: currentStreamBuffer };
                    }

                    // ✅ FIX: only merge into the chat history that owns this chatId
                    if (chatSessionUUID === chatId) {
                        const updatedMessages = mergeFinalMessage(messageList, finalMsgObj);
                        dispatch(addMessage(updatedMessages));
                    }

                    dispatch(addMessageToSession({ chatId, message: data }));
                    dispatch(clearStreamBuffer(chatId));
                    dispatch(
                        updateSessionStatus({
                            chatId,
                            status: data.status,
                            statusMessage: data.message || "",
                        })
                    );

                    // ✅ NEW: schedule idle-disconnect after 2 seconds of no new activity
                    if (idleDisconnectTimersRef.current[chatId]) {
                        clearTimeout(idleDisconnectTimersRef.current[chatId]);
                    }
                    idleDisconnectTimersRef.current[chatId] = setTimeout(() => {
                        delete idleDisconnectTimersRef.current[chatId];
                        disconnectSocket(chatId);
                    }, 2000);

                    // Don't also enqueue a Success message through the normal path
                    return;
                }

                // Keep stop flag as "running" for normal messages
                if (processStopFlagRef.current[chatId] !== false) {
                    processStopFlagRef.current[chatId] = true;
                }

                enqueueMessage(chatId, data);
            } catch {
                console.warn("⚠️ Non-JSON WebSocket chunk (Safari safe):", event.data);
            }
        };

        /* ── onerror ────────────────────────────────────────── */
        // Just close the socket cleanly. All cleanup/reconnect logic lives in onclose.
        socket.onerror = (err) => {
            console.warn(`[Socket:${chatId}] error`, err);
            if (
                socket.readyState === WebSocket.OPEN ||
                socket.readyState === WebSocket.CONNECTING
            ) {
                socket.close(); // triggers onclose → scheduleReconnect
            }
        };

        /* ── onclose ────────────────────────────────────────── */
        socket.onclose = () => {
            // Remove refs regardless of reason
            cleanupRefs(chatId);

            if (intentionalCloseRef.current[chatId]) {
                // Intentional close (manual disconnect or idle-disconnect)
                delete intentionalCloseRef.current[chatId];
                dispatch(
                    updateConnectionStatus({
                        chatId,
                        isConnected: false,
                        connectionStatus: "disconnected",
                    })
                );
            } else {
                // Unexpected close — schedule reconnect with exponential backoff
                dispatch(
                    updateConnectionStatus({
                        chatId,
                        isConnected: false,
                        connectionStatus: "reconnecting",
                    })
                );
                scheduleReconnect(chatId);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dispatch, visitorId, token]);

    /* ==========================================================
       🔁 RECONNECT LOGIC
       ========================================================== */
    const scheduleReconnect = useCallback((chatId: string) => {
        if (reconnectTimeoutsRef.current[chatId]) return; // already scheduled

        const attempts = reconnectAttemptsRef.current[chatId] || 0;
        reconnectAttemptsRef.current[chatId] = attempts + 1;

        const delay = Math.min(1000 * 2 ** attempts, 15000);

        reconnectTimeoutsRef.current[chatId] = setTimeout(() => {
            dispatch(incrementReconnectAttempts(chatId));
            delete reconnectTimeoutsRef.current[chatId];
            connectSocket(chatId);
        }, delay);
    }, [dispatch, connectSocket]);

    /* ==========================================================
       🔌 DISCONNECT SOCKET
       ========================================================== */
    const disconnectSocket = useCallback((chatId: string) => {
        // Cancel any pending idle-disconnect timer
        if (idleDisconnectTimersRef.current[chatId]) {
            clearTimeout(idleDisconnectTimersRef.current[chatId]);
            delete idleDisconnectTimersRef.current[chatId];
        }

        // Cancel any pending reconnect
        if (reconnectTimeoutsRef.current[chatId]) {
            clearTimeout(reconnectTimeoutsRef.current[chatId]);
            delete reconnectTimeoutsRef.current[chatId];
        }

        // Reset exponential backoff counter
        reconnectAttemptsRef.current[chatId] = 0;

        const source = socketsRef.current[chatId];
        if (source) {
            // Mark as intentional so onclose skips reconnect
            intentionalCloseRef.current[chatId] = true;
            source.close();
            // onclose will call cleanupRefs and dispatch updateConnectionStatus
        } else {
            // No live socket — just update Redux state
            dispatch(closeSession({ chatId, wasIdleDisconnected: false }));
        }
    }, [dispatch]);

    /* ==========================================================
       📤 SEND SOCKET MESSAGE
       ========================================================== */
    const sendSocketMessage = useCallback((chatId: string, payload: any) => {
        // Cancel the idle-disconnect timer — user is sending a new message
        if (idleDisconnectTimersRef.current[chatId]) {
            clearTimeout(idleDisconnectTimersRef.current[chatId]);
            delete idleDisconnectTimersRef.current[chatId];
        }

        const socket = socketsRef.current[chatId];

        if (socket && socket.readyState === WebSocket.OPEN) {
            // Socket is ready — send immediately
            processSuccessFlagRef.current[chatId] = false;
            processStopFlagRef.current[chatId] = true;
            messageQueuesRef.current[chatId] = [];
            socket.send(JSON.stringify(payload));
        } else if (socket && socket.readyState === WebSocket.CONNECTING) {
            // ✅ FIX: socket is still handshaking — queue the payload.
            // onopen will flush it as soon as the connection is established.
            pendingMessagesRef.current[chatId] = payload;
        } else {
            // No socket at all — try to reconnect and queue the payload.
            // The user navigated back to a session whose socket was closed.
            pendingMessagesRef.current[chatId] = payload;
            connectSocket(chatId);
        }
    }, [connectSocket]);

    /* ==========================================================
       🧹 PROVIDER CLEANUP ON UNMOUNT
       ========================================================== */
    useEffect(() => {
        return () => {
            // Cancel all idle timers first to prevent them firing after unmount
            Object.keys(idleDisconnectTimersRef.current).forEach((chatId) => {
                clearTimeout(idleDisconnectTimersRef.current[chatId]);
            });
            Object.keys(socketsRef.current).forEach(disconnectSocket);
        };
    }, [disconnectSocket]);

    return (
        <MultiSocketContext.Provider value={{ connectSocket, disconnectSocket, sendSocketMessage }}>
            {children}
        </MultiSocketContext.Provider>
    );
};

export const useMultiSocket = () => {
    const context = useContext(MultiSocketContext);
    if (!context) throw new Error("useMultiSocket must be used within MultiSocketProvider");
    return context;
};
