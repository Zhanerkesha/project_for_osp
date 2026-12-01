import { db, auth } from "./firebase-config.js";
import {
    doc, updateDoc, onSnapshot, serverTimestamp, deleteField
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Approximate coordinates
const EWHA_CENTER = [37.5620, 126.9468];
const CAMPUS_SPOTS = [
    { name: "Main Gate (정문)", lat: 37.5598, lng: 126.9456 },
    { name: "ECC", lat: 37.5615, lng: 126.9466 },
    { name: "Central Library (중앙도서관)", lat: 37.5620, lng: 126.9493 },
    { name: "Hakguan (학관)", lat: 37.5633, lng: 126.9458 },
    { name: "Posko (포스코관)", lat: 37.5637, lng: 126.9466 },
    { name: "Student Union (학생문화관)", lat: 37.5626, lng: 126.9456 },
    { name: "Asan Engineering (아산공학관)", lat: 37.5662, lng: 126.9483 },
    { name: "E-house, Hanwoori (이하우스, 한우리)", lat: 37.5649, lng: 126.9493 },

];

const $ = (id) => document.getElementById(id);

let map = null;
let marker = null;
let selected = null;        // { lat, lng } chosen in the modal
let currentPoint = null;    // meeting point saved for the open chat
let currentChatId = null;
let unsubscribe = null;
let saveToDb = false;        // true only for listing chats
const localPoints = {};      // { conversationId: point } for direct chats (memory only)

/* ---------- map ---------- */
function initMap() {
    if (map) return;
    map = L.map("campus-map").setView(EWHA_CENTER, 17);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    // preset spots as small green dots
    CAMPUS_SPOTS.forEach((s) => {
        L.circleMarker([s.lat, s.lng], { radius: 7, color: "#00462A", fillOpacity: 0.8 })
            .addTo(map)
            .bindTooltip(s.name)
            .on("click", () => selectSpot(s.lat, s.lng, s.name));
    });

    // free pick: tap anywhere
    map.on("click", (e) => selectSpot(e.latlng.lat, e.latlng.lng, ""));

    // chips above the map
    CAMPUS_SPOTS.forEach((s) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = s.name;
        btn.onclick = () => { selectSpot(s.lat, s.lng, s.name); map.setView([s.lat, s.lng], 18); };
        $("spot-list").appendChild(btn);
    });
}

function selectSpot(lat, lng, name) {
    if (marker) marker.setLatLng([lat, lng]);
    else marker = L.marker([lat, lng]).addTo(map);
    selected = { lat, lng };
    $("spot-name-input").value = name;
    $("map-confirm-btn").disabled = false;
    if (!name) $("spot-name-input").focus();
}

/* ---------- modal ---------- */
function openModal() {
    $("map-modal").classList.remove("hidden");
    initMap();
    // Leaflet must re-measure after the modal becomes visible
    setTimeout(() => {
        map.invalidateSize();
        if (currentPoint) {
            selectSpot(currentPoint.lat, currentPoint.lng, currentPoint.name);
            map.setView([currentPoint.lat, currentPoint.lng], 18);
        }
    }, 50);
}

function closeModal() {
    $("map-modal").classList.add("hidden");
}

/* ---------- pinned bar ---------- */
function renderBar(point) {
    currentPoint = point;
    if (!point) { $("meeting-point-bar").classList.add("hidden"); return; }
    $("mp-name").textContent = point.name;     // textContent = safe from HTML injection
    $("meeting-point-bar").classList.remove("hidden");
}

/* ---------- Firestore ---------- */
async function saveMeetingPoint(point) {
  localPoints[currentChatId] = point;
  renderBar(point);
  if (!saveToDb) return;               // direct chat: memory only
  try {
    await updateDoc(doc(db, "chats", currentChatId), {
      meetingPoint: {
        ...point,
        setBy: auth.currentUser ? auth.currentUser.uid : null,
        setAt: serverTimestamp(),
      },
    });
  } catch (err) {
    console.error("Could not save meeting point:", err);
    alert("Couldn't save the meeting point. Please try again.");
  }
}

async function removeMeetingPoint() {
  delete localPoints[currentChatId];
  renderBar(null);
  if (!saveToDb) return;
  await updateDoc(doc(db, "chats", currentChatId), { meetingPoint: deleteField() });
}

// chatId = conversation id, useDb = true for listing chats
export function watchMeetingPoint(chatId, useDb) {
  currentChatId = chatId;
  saveToDb = useDb;
  if (unsubscribe) { unsubscribe(); unsubscribe = null; }
  renderBar(localPoints[chatId] || null);
  if (!useDb) return;
  unsubscribe = onSnapshot(doc(db, "chats", chatId), (snap) => {
    renderBar(snap.exists() ? snap.data().meetingPoint ?? null : null);
  });
}

/* ---------- buttons ---------- */
$("pick-place-btn").addEventListener("click", openModal);
$("mp-view-btn").addEventListener("click", openModal);
$("map-close-btn").addEventListener("click", closeModal);
$("map-cancel-btn").addEventListener("click", closeModal);
$("mp-remove-btn").addEventListener("click", () => {
    if (confirm("Remove the meeting point?")) removeMeetingPoint();
});

$("map-confirm-btn").addEventListener("click", () => {
    if (!selected) return;
    const name = $("spot-name-input").value.trim() || "Pinned location";
    saveMeetingPoint({ name, lat: selected.lat, lng: selected.lng });
    closeModal();
    // let the chat page react (e.g., add a sample bubble)
    document.dispatchEvent(new CustomEvent("meetingpoint:set", { detail: { name } }));
});