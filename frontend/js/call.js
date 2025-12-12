import { apiGet, apiPost } from "./api.js";

const localVideo = document.getElementById("local");
const remoteVideo = document.getElementById("remote");
const roomInput = document.getElementById("roomId");
const startBtn = document.getElementById("startCall");
const joinBtn = document.getElementById("joinCall");

const urlParams = new URLSearchParams(location.search);
roomInput.value = urlParams.get("room") || "";

let pc;
let localStream;

const STUN_URL = "stun:stun.l.google.com:19302";

function makePC() {
  pc = new RTCPeerConnection({ iceServers: [{ urls: STUN_URL }] });
  pc.ontrack = (ev) => { remoteVideo.srcObject = ev.streams[0]; };
  pc.onicecandidate = async (ev) => {
    if (ev.candidate) {
      await apiPost(`/api/signaling/candidate/${roomInput.value}`, ev.candidate);
    }
  };
}

async function setupLocal() {
  localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
  localVideo.srcObject = localStream;
  localStream.getTracks().forEach(t => pc.addTrack(t, localStream));
}

startBtn.onclick = async () => {
  if (!roomInput.value) return alert("Введите ID комнаты");
  makePC();
  await setupLocal();
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  await apiPost(`/api/signaling/offer/${roomInput.value}`, offer);
  pollRoomAnswers();
};

joinBtn.onclick = async () => {
  if (!roomInput.value) return alert("Введите ID комнаты");
  makePC();
  await setupLocal();
  const room = await apiGet(`/api/signaling/room/${roomInput.value}`);
  const latestOffer = room.offers.at(-1);
  if (!latestOffer) return alert("Нет оффера, дождитесь старта");
  await pc.setRemoteDescription(latestOffer.sdp);
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  await apiPost(`/api/signaling/answer/${roomInput.value}`, answer);
  pollRoomCandidatesAndOffers();
};

async function pollRoomAnswers() {
  const poll = async () => {
    const room = await apiGet(`/api/signaling/room/${roomInput.value}`);
    const latestAnswer = room.answers.at(-1);
    if (latestAnswer && !pc.remoteDescription) {
      await pc.setRemoteDescription(latestAnswer.sdp);
    }
    for (const c of room.candidates) {
      try { await pc.addIceCandidate(c.candidate); } catch {}
    }
    setTimeout(poll, 1500);
  };
  poll();
}

async function pollRoomCandidatesAndOffers() {
  const poll = async () => {
    const room = await apiGet(`/api/signaling/room/${roomInput.value}`);
    for (const c of room.candidates) {
      try { await pc.addIceCandidate(c.candidate); } catch {}
    }
    setTimeout(poll, 1500);
  };
  poll();
}
