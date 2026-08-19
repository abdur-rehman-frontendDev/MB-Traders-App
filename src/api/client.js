import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

const TOKEN_KEY = 'mb_token';

export async function getToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setToken(token) {
  return AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function clearToken() {
  return AsyncStorage.removeItem(TOKEN_KEY);
}

/**
 * apiRequest('/products', { method: 'POST', body: {...} })
 * - Automatically attaches the saved login token unless auth: false is passed.
 * - Throws an Error with a readable message on any non-2xx response, so
 *   callers can just try/catch and show err.message.
 */
export async function apiRequest(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };

  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new Error(
      'Could not reach the server. Check your internet connection and that API_BASE_URL in src/config.js is correct.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch (parseErr) {
    // Some responses (like a plain 204) may have no body — that's fine.
  }

  if (!response.ok) {
    const message = (data && data.error) || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}
