/**
 * BookSquare — API Client
 *
 * Axios instance with Knox token injection.
 * Token is stored in SecureStore and auto-attached to every request.
 */

import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL } from "../constants";

const TOKEN_KEY = "booksquare_auth_token";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token to every request
apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

// Handle 401 (token expired / idle timeout)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      // Auth context will pick this up and redirect to login
    }
    return Promise.reject(error);
  }
);

/** Save token to SecureStore */
export async function saveToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

/** Get token from SecureStore */
export async function getToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(TOKEN_KEY);
}

/** Remove token from SecureStore */
export async function removeToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export default apiClient;
