import { WS_BASE_URL } from "/config.js";
import { requireAuth } from "/utils/api.js";

export function connectChat(friendId) {
  const token = requireAuth();
  const url = `${WS_BASE_URL}/ws/chat/${encodeURIComponent(friendId)}?token=${encodeURIComponent(token)}`;
  return new WebSocket(url);
}
