import { apiGet, apiPost } from "./api.js";

const localVideo = document.getElementById("local");
const remoteVideo = document.getElementById("remote");
const roomInput = document.getElementById("roomId");
const callModeSelect = document.getElementById("callMode");
const startBtn = document.getElementById("startCall");
const joinBtn = document.getElementById("joinCall");

const urlParams = new URLSearchParams(location.search);
roomInput.value = urlParams.get("room") || "";

let pc;
let localStream;

const STUN_URL = "stun:stun.l.google.com:19302";

function makePC() {
  console.log("Создаём RTCPeerConnection...");
  pc = new RTCPeerConnection({ iceServers: [{ urls: STUN_URL }] });

  pc.ontrack = (ev) => {
    console.log("Получен удалённый медиапоток:", ev.streams);
    if (ev.streams && ev.streams[0]) {
      remoteVideo.srcObject = ev.streams[0];
    }
  };

  pc.onicecandidate = async (ev) => {
    if (ev.candidate) {
      console.log("Отправляем ICE-кандидата:", ev.candidate);
      try {
        await apiPost(`/api/signaling/candidate/${roomInput.value}`, ev.candidate);
      } catch (err) {
        console.error("Ошибка отправки ICE-кандидата:", err);
      }
    }
  };
}

async function setupLocal() {
  const mode = callModeSelect.value;
  console.log("Выбран режим:", mode);

  let constraints;
  if (mode === "video") {
    constraints = { audio: true, video: true };
  } else {
    constraints = { audio: true, video: false };
  }

  console.log("Запрашиваем доступ к устройствам:", constraints);
  try {
    localStream = await navigator.mediaDevices.getUserMedia(constraints);
    console.log("Получен локальный медиапоток:", localStream);

    if (mode === "video") {
      localVideo.srcObject = localStream;
    } else {
      // Для голосового чата видео не показываем
      localVideo.srcObject = null;
    }

    localStream.getTracks().forEach(t => {
      console.log("Добавляем трек:", t.kind);
      pc.addTrack(t, localStream);
    });
  } catch (err) {
    console.error("Ошибка доступа к устройствам:", err);
    alert("Не удалось получить доступ к камере/микрофону. Проверьте настройки браузера и Windows.");
  }
}

startBtn.onclick = async () => {
  console.log("Кнопка 'Начать звонок' нажата");
  if (!roomInput.value) return alert("Введите ID комнаты");
  makePC();
  await setupLocal();
  const offer = await pc.createOffer();
  console.log("Создан оффер:", offer);
  await pc.setLocalDescription(offer);
  try {
    await apiPost(`/api/signaling/offer/${roomInput.value}`, offer);
    console.log("Оффер отправлен на сервер");
    pollRoomAnswers();
  } catch (err) {
    console.error("Ошибка отправки оффера:", err);
    alert("Не удалось отправить оффер");
  }
};

joinBtn.onclick = async () => {
  console.log("Кнопка 'Присоединиться' нажата");
  if (!roomInput.value) return alert("Введите ID комнаты");
  makePC();
  await setupLocal();
  try {
    const room = await apiGet(`/api/signaling/room/${roomInput.value}`);
    console.log("Получены данные комнаты:", room);
    const latestOffer = room.offers?.at(-1);
    if (!latestOffer) return alert("Нет оффера, дождитесь старта");
    await pc.setRemoteDescription(latestOffer.sdp);
    console.log("Установлен удалённый оффер");
    const answer = await pc.createAnswer();
    console.log("Создан ответ:", answer);
    await pc.setLocalDescription(answer);
    await apiPost(`/api/signaling/answer/${roomInput.value}`, answer);
    console.log("Ответ отправлен на сервер");
    pollRoomCandidatesAndOffers();
  } catch (err) {
    console.error("Ошибка при подключении к комнате:", err);
    alert("Не удалось подключиться к комнате");
  }
};

async function pollRoomAnswers() {
  const poll = async () => {
    try {
      const room = await apiGet(`/api/signaling/room/${roomInput.value}`);
      console.log("Опрос комнаты (answers):", room);
      const latestAnswer = room.answers?.at(-1);
      if (latestAnswer && !pc.remoteDescription) {
        await pc.setRemoteDescription(latestAnswer.sdp);
        console.log("Установлен удалённый answer");
      }
      for (const c of room.candidates || []) {
        try {
          await pc.addIceCandidate(c.candidate);
          console.log("Добавлен ICE-кандидат:", c);
        } catch (err) {
          console.error("Ошибка добавления ICE-кандидата:", err);
        }
      }
    } catch (err) {
      console.error("Ошибка при опросе ответов:", err);
    }
    setTimeout(poll, 1500);
  };
  poll();
}

async function pollRoomCandidatesAndOffers() {
  const poll = async () => {
    try {
      const room = await apiGet(`/api/signaling/room/${roomInput.value}`);
      console.log("Опрос комнаты (candidates/offers):", room);
      for (const c of room.candidates || []) {
        try {
          await pc.addIceCandidate(c.candidate);
          console.log("Добавлен ICE-кандидат:", c);
        } catch (err) {
          console.error("Ошибка добавления ICE-кандидата:", err);
        }
      }
    } catch (err) {
      console.error("Ошибка при опросе кандидатов:", err);
    }
    setTimeout(poll, 1500);
  };
  poll();
}
