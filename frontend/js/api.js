export const API_BASE = "";
let token = localStorage.getItem("token") || "";

export function setToken(t) { token = t; localStorage.setItem("token", t); }
export function getToken() { return token; }

export async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? {"Authorization": `Bearer ${token}`} : {})
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: token ? {"Authorization": `Bearer ${token}`} : {}
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
