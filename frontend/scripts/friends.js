import { apiGet, apiPost, requireAuth } from "/utils/api.js";

async function loadFriends() {
  requireAuth();
  try {
    const data = await apiGet("/api/friends/list");
    const box = document.getElementById("friendsList");
    box.innerHTML = "";
    (data || []).forEach((f) => {
      const div = document.createElement("div");
      div.className = "list-item";
      div.innerHTML = `
        <span>${f.friend_username || f.friend_user_id}</span>
        <div class="row">
          <a class="primary" href="/pages/chat.html?peer=${encodeURIComponent(f.friend_user_id)}">Чат</a>
        </div>
      `;
      box.appendChild(div);
    });
  } catch (err) {
    alert(`Ошибка загрузки друзей: ${err.message}`);
  }
}

document.getElementById("addFriendBtn").addEventListener("click", async () => {
  requireAuth();
  const username = document.getElementById("friendUsername").value.trim();
  if (!username) return;
  try {
    await apiPost("/api/friends/add", { friend_username: username });
    alert("Запрос на дружбу отправлен/добавлен.");
    loadFriends();
  } catch (err) {
    alert(`Ошибка: ${err.message}`);
  }
});

loadFriends();
