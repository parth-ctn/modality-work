import axios, {
    AxiosError,
    type AxiosInstance,
    type AxiosRequestConfig,
    type AxiosRequestHeaders,
    type AxiosResponse,
    type InternalAxiosRequestConfig,
} from "axios";
import { toast } from "react-toastify";
import { tokenRefresh } from "./apiEndPoint";
import { API_BASE_URL, CMS_PAYMENT_API_BASE_URL, SCRAPPER_API_BASE_URL } from "./apiEnv"; // Add SCRAPPER_API_BASE_URL
import tokenService from "./tokenService";

// === Types ===
interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    status?: number;
    message?: string;
}

interface FailedRequest {
    resolve: (value?: unknown) => void;
    reject: (reason?: any) => void;
}

// === Refresh logic ===
let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) prom.reject(error);
        else prom.resolve(token);
    });
    failedQueue = [];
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

// === Error handler ===
const recentToasts: Record<string, number> = {};
const TOAST_DEBOUNCE_TIME = 3000;

const handleGlobalErrors = (error: AxiosError): ApiResponse => {
    let errorMessage = "An unexpected error occurred";
    const status = error.response?.status ?? null;
    const data: any = error.response?.data;

    // === Utility: Field name formatter ===
    const formatFieldName = (field: string) =>
        field.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

    // === Handle response errors ===
    if (error.response) {
        switch (status) {
            case 400:
                if (data?.detail || data?.Error || data?.error || data?.message) {
                    errorMessage = data.detail || data.Error || data.error || data.message;
                } else if (typeof data === "object" && data !== null) {
                    const messages: string[] = [];
                    Object.entries(data).forEach(([field, msgs]) => {
                        if (Array.isArray(msgs)) {
                            msgs.forEach((msg) => {
                                messages.push(`${formatFieldName(field)}: ${msg}`);
                            });
                        } else {
                            messages.push(`${formatFieldName(field)}: ${msgs}`);
                        }
                    });
                    errorMessage = messages.join("\n\n");
                } else {
                    errorMessage = "Bad request.";
                }
                break;

            case 401:
                errorMessage = data?.detail || data?.message || "Authentication required.";
                break;

            case 402:
                errorMessage = data?.detail || data?.message || "Authentication required.";
                break;

            case 403:
                errorMessage = data?.detail || data?.message || "Permission denied.";
                break;

            case 404:
                errorMessage = data?.detail || data?.message || "Resource not found.";
                break;

            case 429:
                const retryAfterMatch = data?.detail?.match(/(\d+)\s*seconds/);
                const waitTime = retryAfterMatch ? retryAfterMatch[1] : null;
                errorMessage = waitTime
                    ? `Too many requests. Retry after ${waitTime}s.`
                    : "Too many requests. Please try again later.";
                break;

            case 500:
                errorMessage = data?.detail || data?.message || "Internal server error.";
                break;

            case 502:
                errorMessage = "Bad Gateway. Please try again later.";
                break;

            case 503:
                errorMessage = data?.message || "Service Unavailable. Please try again shortly.";
                break;

            case 504:
                errorMessage = "Gateway Timeout. The server is taking too long to respond.";
                break;

            default:
                errorMessage = data?.detail || data?.message || `Unexpected error: ${status}`;
        }
    }

    // === Network/Timeout Errors ===
    else if (error.request) {
        if (error.code === "ECONNABORTED" && error.message.includes("timeout")) {
            errorMessage = "Request timed out. Please try again.";
        } else {
            errorMessage = "Network error. Please check your connection.";
        }
    }

    // === Setup/Other Errors ===
    else {
        errorMessage = error.message || "Request setup error.";
    }

    // === Toast Notification (with Debounce) ===
    if (toast) {
        const toastKey = `${errorMessage}-${status}`;
        if (
            !recentToasts[toastKey] ||
            Date.now() - recentToasts[toastKey] > TOAST_DEBOUNCE_TIME
        ) {
            toast.error(errorMessage);
            recentToasts[toastKey] = Date.now();
        }
    }

    return {
        success: false,
        message: errorMessage,
        data: error.response?.data,
        status: error.status
    };
};


// === API Factory ===
const createApiService = (
    baseURL: string = `${API_BASE_URL}/`,
    withAuth: boolean = true
): AxiosInstance => {
    const apiService = axios.create({
        baseURL,
        headers: { "Content-Type": "application/json" },
        timeout: 30000,
    });

    // Attach auth token if needed
    if (withAuth) {
        apiService.interceptors.request.use(
            (config: InternalAxiosRequestConfig) => {
                const token = tokenService.getToken();
                if (token) {
                    config.headers = config.headers || {} as AxiosRequestHeaders;
                    config.headers.Authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error: any) => Promise.reject(handleGlobalErrors(error))
        );
    }

    // Global error handling for all instances (auth and non-auth)
    apiService.interceptors.response.use(
        (response: AxiosResponse) => response,
        async (error: AxiosError) => {
            const originalRequest: any = error.config;

            if (withAuth && error.response?.status === 401 && !originalRequest._retry) {
                if (isRefreshing) {
                    return new Promise((resolve, reject) => {
                        failedQueue.push({ resolve, reject });
                    })
                        .then((token) => {
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                            return apiService(originalRequest);
                        })
                        .catch((err) => Promise.reject(handleGlobalErrors(err)));
                }

                originalRequest._retry = true;
                isRefreshing = true;

                try {
                    const newToken = await refreshAccessToken();
                    processQueue(null, newToken);
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    return await apiService(originalRequest);
                } catch (refreshError: any) {
                    setTimeout(() => {
                        processQueue(refreshError, null);
                        tokenService.clearTokens();
                    }, 1000);

                    return Promise.reject(handleGlobalErrors(refreshError));
                } finally {
                    isRefreshing = false;
                }
            }

            return Promise.reject(handleGlobalErrors(error));
        }
    );

    return apiService;
};


// === Main API instance ===
const defaultApiService = createApiService();

// === CMS API instance ===
const CMSApiService = createApiService(`${CMS_PAYMENT_API_BASE_URL}/`);

// === Wrapper ===
const wrapService = (instance: AxiosInstance) => ({
    get: <T = any>(endpoint: string, params = {}) =>
        instance.get<any, ApiResponse<T>>(endpoint, { params }),
    post: <T = any>(endpoint: string, data = {}, config: AxiosRequestConfig = {}) =>
        instance.post<any, ApiResponse<T>>(endpoint, data, config),
    put: <T = any>(endpoint: string, data = {}) =>
        instance.put<any, ApiResponse<T>>(endpoint, data),
    delete: <T = any>(endpoint: string, params = {}) =>
        instance.delete<any, ApiResponse<T>>(endpoint, { params }),
    patch: <T = any>(endpoint: string, data = {}) =>
        instance.patch<any, ApiResponse<T>>(endpoint, data),
});

// === Exports ===
const api = wrapService(defaultApiService);
const CMSApi = wrapService(CMSApiService);

export { createApiService, CMSApi };
export default api;
