import axios from 'axios';
import { supabase } from './supabaseClient';

const rawApiUrl = import.meta.env.VITE_API_URL || '/api';
const API_BASE_URL =
  rawApiUrl === 'https://flowops-backend.onrender.com/api'
    ? 'https://flowops-backend-a0bl.onrender.com/api'
    : rawApiUrl;

// Keep access token in memory to avoid async storage lookups on every request
let cachedAccessToken: string | null = null;
supabase.auth.getSession().then(({ data: { session } }) => {
  cachedAccessToken = session?.access_token ?? null;
});
supabase.auth.onAuthStateChange((_event, session) => {
  cachedAccessToken = session?.access_token ?? null;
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

// Interceptor to attach Supabase JWT to requests
api.interceptors.request.use(async (config) => {
  try {
    if (cachedAccessToken) {
      config.headers.Authorization = `Bearer ${cachedAccessToken}`;
    } else {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        cachedAccessToken = session.access_token;
        config.headers.Authorization = `Bearer ${session.access_token}`;
      }
    }
  } catch (err) {
    console.error('Error fetching Supabase auth session token', err);
  }
  return config;
}, (error) => Promise.reject(error));

// Centralized error handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    console.error('API Error:', message, error.response?.status);
    return Promise.reject(new Error(message));
  }
);
