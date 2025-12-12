import { API_BASE_URL } from "/config.js";

function getToken() {
  return localStorage.getItem("token");
}

function authHeaders(json = true) {
  const headers = {};
  if (json) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

export async function apiGet(path) {
  const res = await fetch(`${API_BASE_URL}${path}`, { headers: authHeaders(false) });
  return handle(res);
}

export async function apiPost(path, body) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: authHeaders(true),
    body: JSON.stringify(body),
  });
  return handle(res);
}

export async function apiDelete(path) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "DELETE",
    headers: authHeaders(false),
  });
  return handle(res);
}

async function handle(res) {
  const text = await res.text();
  try {
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error(data?.detail || `HTTP ${res.status}`);
    return data;
  } catch (e) {
    if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
    return null;
  }
}

export function requireAuth() {
  const token = getToken();
  if (!token) {
    alert("Нужен вход. Перенаправляю на страницу входа.");
    window.location.href = "/pages/login.html";
    throw new Error("Unauthorized");
  }
  return token;
}
