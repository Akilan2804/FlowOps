import axios, { AxiosRequestConfig } from 'axios';
import { supabase } from './supabaseClient';

const rawApiUrl = import.meta.env.VITE_API_URL || '/api';
const API_BASE_URL =
  rawApiUrl === 'https://flowops-backend.onrender.com/api'
    ? 'https://flowops-backend-a0bl.onrender.com/api'
    : rawApiUrl;

// Keep access token in memory and validate expiry before reuse
let cachedAccessToken: string | null = null;
let cachedTokenExp = 0;

const updateCachedToken = (token: string | null) => {
  cachedAccessToken = token;
  cachedTokenExp = 0;
  if (!token) return;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (typeof payload.exp === 'number') {
      cachedTokenExp = payload.exp * 1000;
    }
  } catch {
    // ignore malformed token
  }
};

supabase.auth.getSession().then(({ data: { session } }) => {
  updateCachedToken(session?.access_token ?? null);
});
supabase.auth.onAuthStateChange((_event, session) => {
  updateCachedToken(session?.access_token ?? null);
});

let backendWarmed = false;
export const warmBackend = () => {
  if (backendWarmed) return;
  backendWarmed = true;
  fetch(`${API_BASE_URL}/auth/health`, { method: 'GET' }).catch(() => {
    backendWarmed = false;
  });
};

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 65000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach valid (non-expired) Supabase JWT to requests
api.interceptors.request.use(async (config) => {
  try {
    const isNearExpiry = !cachedTokenExp || Date.now() >= cachedTokenExp - 60_000;
    if (cachedAccessToken && !isNearExpiry) {
      config.headers.Authorization = `Bearer ${cachedAccessToken}`;
    } else {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        updateCachedToken(session.access_token);
        config.headers.Authorization = `Bearer ${session.access_token}`;
      }
    }
  } catch (err) {
    console.error('Error fetching Supabase auth session token', err);
  }
  return config;
}, (error) => Promise.reject(error));

// Centralized response handler: auto-refresh on 401 and retry once on cold-start 502/503/504/network error
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as (AxiosRequestConfig & { _retryAuth?: boolean; _retryNet?: boolean }) | undefined;
    const status = error.response?.status;

    if (originalRequest && status === 401 && !originalRequest._retryAuth) {
      originalRequest._retryAuth = true;
      try {
        const { data: { session } } = await supabase.auth.refreshSession();
        if (session?.access_token) {
          updateCachedToken(session.access_token);
          originalRequest.headers = {
            ...(originalRequest.headers || {}),
            Authorization: `Bearer ${session.access_token}`,
          };
          return api(originalRequest);
        }
      } catch {
        // fall through to error
      }
    }

    if (
      originalRequest &&
      !originalRequest._retryNet &&
      (!error.response || status === 502 || status === 503 || status === 504)
    ) {
      originalRequest._retryNet = true;
      return api(originalRequest);
    }

    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    console.error('API Error:', message, status);
    return Promise.reject(new Error(message));
  }
);
