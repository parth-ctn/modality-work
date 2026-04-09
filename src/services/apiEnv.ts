// === Environment Configurations ===
export const APP_ENVIRONMENT = import.meta.env.VITE_APP_ENVIRONMENT || "development";
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
export const CMS_PAYMENT_API_BASE_URL = import.meta.env.VITE_CMS_PAYMENT_API_BASE_URL || "";
export const CMS_API_BASE_URL = import.meta.env.VITE_CMS_API_BASE_URL || "";
export const SCRAPPER_API_BASE_URL = import.meta.env.VITE_SCRAPPER_API_BASE_URL || "";
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export const AUTH_API_KEY = import.meta.env.VITE_AUTH_API_KEY || "";
export const API_FINGERPRINT_URL = import.meta.env.VITE_API_FINGERPRINT_URL || "";
export const API_VERIFY_IP_URL = import.meta.env.VITE_API_VERIFY_IP_URL || "";
export const SOCKET_BASE_URL = import.meta.env.VITE_SOCKET_BASE_URL || "";
export const SCRAPPER_URL = import.meta.env.VITE_SCRAPPER_URL || "";
export const BASE_URL = "/modality/";

export const SCAN_URL = import.meta.env.VITE_SCAN_URL || "";
export const DOCSITY_URL = import.meta.env.VITE_DOCSITY_URL || "";
export const MODALITY_URL = import.meta.env.VITE_MODALITY_URL || "";
export const TOOL_URL_LOGIN = import.meta.env.VITE_TOOL_URL_LOGIN || ""
export const TOOL_URL_LOGOUT = import.meta.env.VITE_TOOL_URL_LOGOUT || "";
export const FILE_MANAGER_URL = import.meta.env.VITE_FILE_MANAGER_URL || "";
export const PRICING_PAGE_URL = import.meta.env.VITE_PRICING_PAGE_URL || "";
export const BLOG_PAGE_URL = import.meta.env.VITE_BLOG_PAGE_URL || "";
export const BILLING_URL = import.meta.env.VITE_BILLING_URL || "";
export const LOGIN_URL = import.meta.env.VITE_LOGIN_URL || "";
export const fetchMetaInfo = import.meta.env.VITE_FETCH_META_INFO_URL || "";

// === LocalStorage Keys for Authentication ===
export const TOKEN_KEY = "access-token";
export const REFRESH_TOKEN_KEY = "refresh-token";
export const USERNAME = "user-username";
export const USER_UUID = "user-uuid";
export const GET_FAV_ICON = "https://www.google.com/s2/favicons?domain=";

// Allow To Set Token Manually
export const ALLOW_TOKEN_SET_MANUALLY = false;