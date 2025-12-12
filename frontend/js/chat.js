import { apiGet, apiPost, getToken } from "./api.js";

const friendsEl = document.getElementById("friends");
const friendNameEl = document.getElementById("friendName");
const addFriendBtn = document.getElementById("addFriendBtn");
const messagesEl = document.getElementById("messages");
const msgEl = document.getElementById("msg");
const sendBtn = document.getElementById("sendBtn");
const chatWithEl = document.getElementById("chatWith");
const callLinkEl = document.getElementById("callLink");

let currentFriend = null;
let ws = null;

async function loadFriends() {
  const friends = await apiGet("/api/friends/");
  friendsEl.innerHTML = "";
  friends.forEach(f => {
    const li = document.createElement("li");
    li.className = "flex items-center justify-between bg-gray-700 rounded p-2";
    li.innerHTML = `<span>${f.display_name} (@${f.username})</span>
                    <button class="px-2 py-1 bg-green-600 rounded">Открыть</button>`;
    li.querySelector("button").onclick = () => openChat(f);
    friendsEl.appendChild(li);
  });
}

async function addFriend() {
  const friend_username = friendNameEl.value.trim();
  if (!friend_username) return;
  await apiPost("/api/friends/add", { friend_username });
  friendNameEl.value = "";
  await loadFriends();
}

function openChat(friend) {
  currentFriend = friend;
  chatWithEl.textContent = `Чат с ${friend.display_name}`;
  callLinkEl.href = `/call.html?room=${roomIdFor(friend.id)}`;
  messagesEl.innerHTML = "";
  openWS(friend.id);
}

function roomIdFor(friendId) {
  return `room-${friendId}`;
}

function openWS(otherId) {
  if (ws) ws.close();
  const t = getToken();
  const url = `${location.origin.replace(/^http/, "ws")}/ws/chat/${otherId}?token=${t}`;
  ws = new WebSocket(url);

  ws.onmessage = (ev) => {
    const data = JSON.parse(ev.data);
    const div = document.createElement("div");
    div.className = "mb-2";
    const who = data.sender_id === currentFriend.id ? "Друг" : "Вы";
    div.innerHTML = `<span class="text-gray-300">${who}:</span> ${data.content}`;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };
}

sendBtn.onclick = () => {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  const text = msgEl.value.trim();
  if (!text) return;
  ws.send(text);
  msgEl.value = "";
};

addFriendBtn.onclick = addFriend;
loadFriends();
