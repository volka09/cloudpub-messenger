import { connectChat } from "/utils/ws.js";
import { requireAuth } from "/utils/api.js";

let ws = null;
const messages = document.getElementById("messages");
const msgInput = document.getElementById("msgInput");

function addMsg(text, cls = "sys") {
  const div = document.createElement("div");
  div.className = `msg ${cls}`;
  div.textContent = text;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

document.getElementById("connectBtn").addEventListener("click", () => {
  requireAuth();
  const peer = new URLSearchParams(window.location.search).get("peer")
    || document.getElementById("peerId").value.trim();
  if (!peer) return alert("Укажи ID собеседника");

  try {
    ws?.close();
    ws = connectChat(peer);

    ws.addEventListener("open", () => addMsg(`Подключено к чату с ${peer}`, "sys"));
    ws.addEventListener("message", (e) => {
      let payload;
      try { payload = JSON.parse(e.data); } catch { payload = e.data; }
      const text = typeof payload === "object"
        ? `${payload.sender_id ?? "?"}: ${payload.content ?? ""}`
        : `${payload}`;
      addMsg(text, "other");
    });
    ws.addEventListener("close", () => addMsg("Соединение закрыто", "sys"));
    ws.addEventListener("error", () => addMsg("Ошибка WS", "sys"));
  } catch (err) {
    alert(`WS ошибка: ${err.message}`);
  }
});

document.getElementById("sendBtn").addEventListener("click", () => {
  const text = msgInput.value;
  if (!text) return;
  if (!ws || ws.readyState !== WebSocket.OPEN) return alert("Нет активного подключения");
  ws.send(text);
  addMsg(text, "me");
  msgInput.value = "";
});
