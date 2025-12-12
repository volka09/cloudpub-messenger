import { apiPost } from "/utils/api.js";

const form = document.getElementById("loginForm");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  if (!username || !password) {
    alert("Введите логин и пароль!");
    return;
  }

  try {
    const data = await apiPost("/api/users/login", {
      username,
      password
    });

    localStorage.setItem("token", data.access_token);
    alert("Вход успешен!");
    window.location.href = "/pages/chat.html";
  } catch (err) {
    alert(`Ошибка входа: ${err.message}`);
  }
});
