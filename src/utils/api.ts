const API_BASE = ""; // Relative routes proxy through Vite in dev and served static in prod

let token = localStorage.getItem("medcloud_token") || "";

export function setToken(newToken: string) {
  token = newToken;
  if (newToken) {
    localStorage.setItem("medcloud_token", newToken);
  } else {
    localStorage.removeItem("medcloud_token");
  }
}

export function getToken() {
  return token;
}

export function isLoggedIn() {
  return !!token;
}

function getHeaders() {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export async function apiGet<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: "GET",
    headers: getHeaders(),
  });
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `GET request to ${endpoint} failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function apiPost<T, R = any>(endpoint: string, body: R): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `POST request to ${endpoint} failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function apiDelete<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `DELETE request to ${endpoint} failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}
