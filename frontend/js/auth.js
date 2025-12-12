import { apiPost, setToken } from "./api.js";

const statusEl = document.getElementById("status");

document.getElementById("register").onclick = async () => {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const displayName = document.getElementById("displayName").value.trim() || username;
  try {
    await apiPost("/api/users/register", { username, password, display_name: displayName });
    statusEl.textContent = "Регистрация успешна. Теперь войдите.";
  } catch (e) {
    statusEl.textContent = `Ошибка: ${e.message}`;
  }
};

document.getElementById("login").onclick = async () => {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const displayName = document.getElementById("displayName").value.trim() || username;
  try {
    const data = await apiPost("/api/users/login", { username, password, display_name: displayName });
    setToken(data.access_token);
    statusEl.textContent = "Вход выполнен. Переход в чат...";
    setTimeout(() => location.href = "/chat.html", 700);
  } catch (e) {
    statusEl.textContent = `Ошибка: ${e.message}`;
  }
};
