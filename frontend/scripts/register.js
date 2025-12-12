import { apiPost } from "/utils/api.js";

const form = document.getElementById("registerForm");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const display_name = document.getElementById("display_name").value.trim();
  const password = document.getElementById("password").value;

  if (!username || !display_name || !password) {
    alert("Заполните все поля!");
    return;
  }

  try {
    await apiPost("/api/users/register", {
      username,
      password,
      display_name
    });
    alert("Регистрация успешна!");
    window.location.href = "/pages/login.html";
  } catch (err) {
    alert(`Ошибка регистрации: ${err.message}`);
  }
});
