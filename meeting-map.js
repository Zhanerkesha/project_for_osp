import { db, auth } from "./firebase-config.js";
import {
    doc, updateDoc, onSnapshot, serverTimestamp, deleteField
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Same translation helper as messages.js
function t(key) {
    return window.EwhaI18n ? window.EwhaI18n.t(key) : key;
}

// Approximate coordinates. key = translation key for the name
const EWHA_CENTER = [37.5620, 126.9468];
const CAMPUS_SPOTS = [
    { key: "chat.spot.mainGate",     lat: 37.5598, lng: 126.9456 },
    { key: "chat.spot.ecc",          lat: 37.5615, lng: 126.9466 },
    { key: "chat.spot.library",      lat: 37.5620, lng: 126.9493 },
    { key: "chat.spot.hakgwan",      lat: 37.5633, lng: 126.9458 },
    { key: "chat.spot.posco",        lat: 37.5637, lng: 126.9466 },
    { key: "chat.spot.studentUnion", lat: 37.5626, lng: 126.9456 },
    { key: "chat.spot.asan",         lat: 37.5662, lng: 126.9483 },
    { key: "chat.spot.dorm",         lat: 37.5649, lng: 126.9493 },
];

const $ = (id) => document.getElementById(id);

let map = null;
let marker = null;
let zoomControl = null;
const spotMarkers = [];     // [{ marker, spot }] so tooltips can be re-translated
let selected = null;        // { lat, lng, spotKey } chosen in the modal
let currentPoint = null;    // meeting point of the open chat
let currentChatId = null;
let unsubscribe = null;
let saveToDb = false;       // true only for listing chats
const localPoints = {};     // direct chats: memory only

// Preset spot -> name in the current language. Custom name -> as typed.
function pointName(point) {
    return point.spotKey ? t(point.spotKey) : point.name;
}

/* ---------- map ---------- */
function initMap() {
    if (map) return;
    map = L.map("campus-map", { zoomControl: false }).setView(EWHA_CENTER, 17);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    CAMPUS_SPOTS.forEach((spot) => {
        const m = L.circleMarker([spot.lat, spot.lng], { radius: 7, color: "#00462A", fillOpacity: 0.8 })
            .addTo(map)
            .bindTooltip(t(spot.key))
            .on("click", () => selectSpot(spot.lat, spot.lng, spot.key));
        spotMarkers.push({ marker: m, spot });
    });

    // free pick: tap anywhere
    map.on("click", (e) => selectSpot(e.latlng.lat, e.latlng.lng, null));

    translateMap();
}

// Everything inside the map that has words
function translateMap() {
    if (!map) return;

    if (zoomControl) zoomControl.remove();
    zoomControl = L.control.zoom({
        zoomInTitle: t("chat.meet.zoomIn"),
        zoomOutTitle: t("chat.meet.zoomOut"),
    }).addTo(map);

    spotMarkers.forEach(({ marker, spot }) => marker.setTooltipContent(t(spot.key)));
    renderChips();

    // a preset spot is selected -> show its name in the new language
    if (selected && selected.spotKey) $("spot-name-input").value = t(selected.spotKey);
}

function renderChips() {
    const list = $("spot-list");
    list.replaceChildren();
    CAMPUS_SPOTS.forEach((spot) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "spot-chip";
        btn.textContent = t(spot.key);
        btn.addEventListener("click", () => {
            selectSpot(spot.lat, spot.lng, spot.key);
            map.setView([spot.lat, spot.lng], 18);
        });
        list.appendChild(btn);
    });
}

function selectSpot(lat, lng, spotKey) {
    if (marker) marker.setLatLng([lat, lng]);
    else marker = L.marker([lat, lng]).addTo(map);
    selected = { lat, lng, spotKey };
    $("spot-name-input").value = spotKey ? t(spotKey) : "";
    $("map-confirm-btn").disabled = false;
    if (!spotKey) $("spot-name-input").focus();
}

/* ---------- modal ---------- */
function openModal() {
    $("map-modal").classList.remove("hidden");
    initMap();
    // Leaflet must re-measure after the modal becomes visible
    setTimeout(() => {
        map.invalidateSize();
        if (currentPoint) {
            selectSpot(currentPoint.lat, currentPoint.lng, currentPoint.spotKey || null);
            if (!currentPoint.spotKey) $("spot-name-input").value = currentPoint.name;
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
    $("mp-name").textContent = pointName(point);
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
        alert(t("chat.meet.saveError"));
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

// click on the dark background (not the white box) -> close
$("map-modal").addEventListener("click", (e) => {
    if (e.target === $("map-modal")) closeModal();
});

// Esc -> close
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("map-modal").classList.contains("hidden")) closeModal();
});

$("mp-remove-btn").addEventListener("click", () => {
    if (confirm(t("chat.meet.confirmRemove"))) removeMeetingPoint();
});

$("map-confirm-btn").addEventListener("click", () => {
    if (!selected) return;
    const typed = $("spot-name-input").value.trim();
    // keep the spot key only if the name wasn't changed -> it can be translated later
    const keepKey = selected.spotKey && typed === t(selected.spotKey);
    const point = {
        name: typed || t("chat.meet.pinned"),
        spotKey: keepKey ? selected.spotKey : null,
        lat: selected.lat,
        lng: selected.lng,
    };
    saveMeetingPoint(point);
    closeModal();
    document.dispatchEvent(new CustomEvent("meetingpoint:set", { detail: { name: pointName(point) } }));
});

/* ---------- language changed (🌐) ---------- */
document.addEventListener("ewha:langchange", () => {
    translateMap();
    renderBar(currentPoint);
});