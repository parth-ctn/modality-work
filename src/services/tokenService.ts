"use client";

import { LOGIN_URL, REFRESH_TOKEN_KEY, TOKEN_KEY } from "./apiEnv";


const setCookie = (name: string, value: string, days = 7) => {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
};

const deleteCookie = (name: string) => {
  document.cookie = `${name}=; Max-Age=0; path=/`;
};

const tokenService = {
  // Get the access token from localStorage
  getToken: (): string | null => {
    const token = localStorage.getItem(TOKEN_KEY);
    return token ? token : null;
  },

  // Set the access token in localStorage
  setToken: (token: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
    setCookie(TOKEN_KEY, token);
  },

  // Get the refresh token from localStorage
  getRefreshToken: (): string | null => {
    const token = localStorage.getItem(REFRESH_TOKEN_KEY);
    return token ? token : null;
  },

  // Set the refresh token in localStorage
  setRefreshToken: (token: string): void => {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
    setCookie(REFRESH_TOKEN_KEY, token);
  },

  // Clear both tokens from localStorage and redirect to sign-in page
  clearTokens: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    deleteCookie(TOKEN_KEY);
    deleteCookie(REFRESH_TOKEN_KEY);
    window.location.href = LOGIN_URL
  },
};

export default tokenService;