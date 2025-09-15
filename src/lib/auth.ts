// Authentication utilities
import axios from 'axios';

export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  message?: string;
  token: string;
}

export interface RegisterResponse {
  user: User;
  message: string;
}

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8080';
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT || '10000');

// Cache for auth state to prevent multiple API calls
let authCache: { user: User | null; timestamp: number } | null = null;
const CACHE_DURATION = 10000; // 10 seconds cache

// Configure axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ====== TOKEN STORAGE (LocalStorage) ======
const TOKEN_KEY = "auth_token";

function getTokenFromStorage(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

function setTokenToStorage(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
}

function clearTokenFromStorage(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
}

// ====== AXIOS INTERCEPTORS ======
apiClient.interceptors.request.use(
  (config) => {
    const token = getTokenFromStorage();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    } else if (error.message) {
      throw new Error(error.message);
    } else {
      throw new Error('Network error occurred');
    }
  }
);

// ====== API CALL WRAPPER ======
async function apiCall<T>(endpoint: string, options: any = {}): Promise<T> {
  const response = await apiClient.request<T>({ url: endpoint, ...options });
  return response.data;
}

// ====== AUTH FUNCTIONS ======
export async function loginUserAPI(email: string, password: string): Promise<LoginResponse> {
  const response = await apiCall<LoginResponse>('/api/auth/login', {
    method: 'POST',
    data: { email, password },
  });

  // simpan token di localStorage
  setTokenToStorage(response.token);

  // clear cache supaya getCurrentUser fetch ulang
  authCache = null;

  return response;
}

export async function registerUserAPI(userData: RegisterRequest): Promise<RegisterResponse> {
  return apiCall<RegisterResponse>('/api/auth/register', {
    method: 'POST',
    data: userData,
  });
}

export async function logoutUserAPI(): Promise<void> {
  try {
    await apiCall<void>('/api/auth/logout', { method: 'POST' });
  } catch (e) {
    console.warn("Logout API failed, clearing token anyway");
  }
  clearTokenFromStorage();
  authCache = null;
}

export async function getCurrentUser(): Promise<User | null> {
  if (typeof window === 'undefined') return null;

  if (authCache && Date.now() - authCache.timestamp < CACHE_DURATION) {
    return authCache.user;
  }

  try {
    const response = await apiCall<{ data: User }>('/api/auth/profile');
    const userData = response.data;
    authCache = { user: userData, timestamp: Date.now() };
    return userData;
  } catch {
    authCache = { user: null, timestamp: Date.now() };
    return null;
  }
}

export async function isAuthenticated(): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  if (authCache && Date.now() - authCache.timestamp < CACHE_DURATION) {
    return !!authCache.user;
  }

  const user = await getCurrentUser();
  return !!user;
}

export async function logoutUser(): Promise<void> {
  if (typeof window === 'undefined') return;
  await logoutUserAPI();
  window.location.href = '/login';
}

// ====== REDIRECT HELPERS ======
export async function redirectToLoginIfNotAuthenticated(): Promise<void> {
  if (!(await isAuthenticated())) {
    window.location.href = '/login';
  }
}

export async function redirectToDashboardIfAuthenticated(): Promise<void> {
  if (await isAuthenticated()) {
    window.location.href = '/';
  }
}

export async function getAuthState(): Promise<AuthState> {
  try {
    const user = await getCurrentUser();
    return { isAuthenticated: !!user, user };
  } catch {
    return { isAuthenticated: false, user: null };
  }
}

export function clearAuthCache(): void {
  authCache = null;
}

export function getCurrentToken(): string | null {
  return getTokenFromStorage();
}

// export axios instance
export { apiClient };
