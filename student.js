// Ewha Market - public student profile (student.html?id=<uid>)
// Owner: Safiyya
//
// Shows one student's public profile (photo, nickname, major, student type) and their listings.
// Reads ONLY:  publicProfiles/{uid}  (safe fields, written at sign-up / in Settings)
//              listings where ownerId == uid
// Never reads the private users/{uid} document (student ID, email).
// Open student.html?id=demo for a built-in sample profile (handy for the demo).

import { auth, db } from "./firebase-config.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = (id) => document.getElementById(id);
const t = (key, params) =>
  window.EwhaI18n ? window.EwhaI18n.t(key, params) : key;
const lang = () => (window.EwhaI18n ? window.EwhaI18n.currentLang() : "en");

const uid = new URLSearchParams(window.location.search).get("id") || "";
const IS_DEMO = uid === "demo";
const DONE_STATUSES = ["sold", "rented", "done", "completed"];

const state = {
  profile: null,
  listings: [], // all of the student's listings
  filter: "all",
  viewer: null,
};

/* ---------- demo data ---------- */

const DEMO_PROFILE = {
  nickname: "Minji",
  major: "Economics",
  studentType: "degree",
  photoURL: "",
  createdAt: new Date(2026, 8, 1).getTime(),
};

const DEMO_LISTINGS = [
  { listingId: "demo-1", title: "Calculus 9th Edition Textbook", listingType: "buy", category: "textbooks", price: 12000, priceUnit: "once", imageUrl: "images/calculus-book.jpeg", status: "active" },
  { listingId: "demo-2", title: "Scientific Calculator (Casio fx-991)", listingType: "rent", category: "calculators", price: 1500, priceUnit: "per_day", imageUrl: "images/calculator.jpeg", status: "active" },
  { listingId: "demo-3", title: "Desk Lamp, warm light", listingType: "buy", category: "dorm_essentials", price: 8000, priceUnit: "once", imageUrl: "images/desk-lamp.jpeg", status: "active" },
  { listingId: "demo-4", title: "Python Tutoring for Beginners", listingType: "service", category: "tutoring", price: 15000, priceUnit: "per_hour", imageUrl: "images/python-tutoring.jpeg", status: "active" },
  { listingId: "demo-5", title: "Linear Algebra Lecture Notes", listingType: "buy", category: "study_notes", price: 0, isFree: true, priceUnit: "once", imageUrl: "images/linear-algebra.jpg", status: "active" },
  { listingId: "demo-6", title: "Pleated Skirt (size S)", listingType: "buy", category: "clothing", price: 9000, priceUnit: "once", imageUrl: "images/skirt-pleated.jpeg", status: "sold" },
  { listingId: "demo-7", title: "Camera Tripod", listingType: "rent", category: "cameras", price: 3000, priceUnit: "per_day", imageUrl: "images/tripod.jpeg", status: "rented" },
];

/* ---------- helpers ---------- */

function formatText(value) {
  if (!value) return "";
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatPrice(listing) {
  if (listing.isFree || listing.priceUnit === "free" || Number(listing.price) === 0) {
    return t("student.price.free");
  }
  const amount = "₩" + Number(listing.price || 0).toLocaleString("ko-KR");
  const units = {
    per_day: "student.price.perDay",
    per_week: "student.price.perWeek",
    per_hour: "student.price.perHour",
  };
  if (units[listing.priceUnit]) return amount + " " + t(units[listing.priceUnit]);
  if (listing.listingType === "service" && listing.priceUnit === "once") {
    return amount + " " + t("student.price.perSession");
  }
  return amount;
}

function toMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value === "number") return value;
  return 0;
}

function isActive(listing) {
  return !listing.status || listing.status === "active";
}

function show(id) {
  ["studentLoading", "studentMissing", "studentContent"].forEach((name) => {
    $(name).hidden = name !== id;
  });
}

function toast(key) {
  const el = document.createElement("div");
  el.className = "student-toast";
  el.setAttribute("role", "status");
  el.textContent = t(key);
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/* ---------- rendering ---------- */

function renderHero() {
  const p = state.profile;
  const name = p.nickname || "Student";

  $("stuName").textContent = name;
  $("stuMajor").textContent = p.major || "";
  document.title = name + " - Ewha Market";

  const avatar = $("stuAvatar");
  avatar.textContent = "";
  if (p.photoURL) {
    const image = document.createElement("img");
    image.src = p.photoURL;
    image.alt = "";
    image.addEventListener("error", () => {
      avatar.textContent = name.charAt(0).toUpperCase();
    });
    avatar.appendChild(image);
  } else {
    avatar.textContent = name.charAt(0).toUpperCase();
  }

  const typeTag = $("stuType");
  if (p.studentType) {
    typeTag.textContent = t("student.type." + p.studentType);
    typeTag.hidden = false;
  } else {
    typeTag.hidden = true;
  }

  const sinceTag = $("stuSince");
  const created = toMillis(p.createdAt);
  if (created) {
    const date = new Date(created).toLocaleDateString(
      lang() === "ko" ? "ko-KR" : "en-US",
      { year: "numeric", month: "long" },
    );
    sinceTag.textContent = t("student.since", { date });
    sinceTag.hidden = false;
  } else {
    sinceTag.hidden = true;
  }
}

function renderStats() {
  const active = state.listings.filter(isActive);
  const done = state.listings.filter((l) => DONE_STATUSES.includes(l.status));

  $("stuStatActive").textContent = active.length;
  $("stuStatDone").textContent = done.length;
  $("stuStatTotal").textContent = state.listings.length;

  $("cntAll").textContent = active.length;
  ["buy", "rent", "service"].forEach((type) => {
    $("cnt" + type.charAt(0).toUpperCase() + type.slice(1)).textContent =
      active.filter((l) => l.listingType === type).length;
  });
  $("cntDone").textContent = done.length;
}

function isDone(listing) {
  return DONE_STATUSES.includes(listing.status);
}

// "Sold" / "Rented" / "Done" label for a finished deal
function doneLabel(listing) {
  if (listing.listingType === "rent") return t("student.doneLabel.rent");
  if (listing.listingType === "service") return t("student.doneLabel.service");
  return t("student.doneLabel.buy");
}

// Badge colour + label, same as the "Featured Listings" cards on categories.html
function badgeFor(listing) {
  const notes = ["study_notes", "notes", "lecture_notes", "past_papers", "study_guides"];
  if (notes.includes(listing.category)) return { cls: "badge-notes", key: "student.chip.notes" };
  if (listing.listingType === "rent") return { cls: "badge-rent", key: "student.chip.rent" };
  if (listing.listingType === "service") return { cls: "badge-service", key: "student.chip.service" };
  if (listing.listingType === "buy") return { cls: "badge-buy", key: "student.chip.buy" };
  return null;
}

// Same layout as categories.html: image (fixed height) + badge, price, title, meta line
function createCard(listing) {
  const card = document.createElement("a");
  card.className = "student-card";
  card.href = IS_DEMO
    ? "item-detail.html"
    : "item-detail.html?id=" + encodeURIComponent(listing.listingId);

  const imageBox = document.createElement("div");
  imageBox.className = "student-card-image";

  const image = document.createElement("img");
  image.src = listing.imageUrl || "images/ewha.jpg";
  image.alt = listing.title || "";
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.src = "images/ewha.jpg";
  }, { once: true });
  imageBox.appendChild(image);

  const badge = badgeFor(listing);
  if (badge) {
    const chip = document.createElement("span");
    chip.className = "student-card-type item-badge " + badge.cls;
    chip.textContent = t(badge.key);
    imageBox.appendChild(chip);
  }

  const body = document.createElement("div");
  body.className = "student-card-body";

  const price = document.createElement("div");
  price.className = "student-card-price";
  price.textContent = formatPrice(listing);

  const title = document.createElement("h3");
  title.textContent = listing.title || "Untitled listing";

  const meta = document.createElement("div");
  meta.className = "student-card-meta";
  meta.textContent = [formatText(listing.category), formatText(listing.condition)]
    .filter(Boolean)
    .join(" • ");

  // Finished deals stay visible (they build trust) but look faded, with a "Sold" stamp
  if (isDone(listing)) {
    card.classList.add("is-done");
    const stamp = document.createElement("span");
    stamp.className = "student-card-done";
    stamp.textContent = doneLabel(listing);
    imageBox.appendChild(stamp);
  }

  body.append(price, title, meta);
  card.append(imageBox, body);
  return card;
}

// Change an element's translation key and text together, so a later language switch keeps it right
function setI18n(el, key) {
  el.setAttribute("data-i18n", key);
  el.textContent = t(key);
}

function renderListings() {
  const grid = $("stuGrid");
  grid.textContent = "";

  const showDone = state.filter === "done";
  const shown = state.listings
    .filter(showDone ? isDone : isActive)
    .filter((l) => showDone || state.filter === "all" || l.listingType === state.filter)
    .sort((a, b) => toMillis(b.updatedAt || b.createdAt) - toMillis(a.updatedAt || a.createdAt));

  // Heading and empty message follow the tab: "Active listings" or "Completed deals"
  setI18n($("stuListingsTitle"), showDone ? "student.listingsDone" : "student.listings");
  setI18n($("stuEmpty").querySelector("p"), showDone ? "student.emptyDone" : "student.empty");

  shown.forEach((listing) => grid.appendChild(createCard(listing)));
  $("stuEmpty").hidden = shown.length > 0;
  grid.hidden = shown.length === 0;
}

function renderActions() {
  const isSelf = Boolean(state.viewer && state.viewer.uid === uid);
  const firstActive = state.listings.filter(isActive)[0];

  $("stuEdit").hidden = !isSelf;
  $("stuReport").hidden = isSelf;

  const message = $("stuMessage");
  if (isSelf) {
    message.hidden = true;
  } else if (IS_DEMO) {
    message.hidden = false;
    message.href = "messages.html";
  } else if (firstActive) {
    message.hidden = false;
    message.href = "messages.html?listingId=" + encodeURIComponent(firstActive.listingId);
  } else {
    message.hidden = true;
  }
}

function renderAll() {
  if (!state.profile) return;
  renderHero();
  renderStats();
  renderListings();
  renderActions();
}

/* ---------- tabs ---------- */

$("stuTabs").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  state.filter = button.dataset.filter;
  $("stuTabs").querySelectorAll("button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b === button));
  });
  renderListings();
});

/* ---------- report ---------- */

const dialog = $("reportDialog");
const reasonInput = $("reportReason");
const noteInput = $("reportNote");
const reportError = $("reportError");
const submitBtn = $("reportSubmit");

function resetReport() {
  reasonInput.value = "";
  noteInput.value = "";
  $("reportCount").textContent = "0/300";
  reportError.hidden = true;
  submitBtn.disabled = false;
  submitBtn.textContent = t("student.send");
}

$("stuReport").addEventListener("click", () => {
  if (!state.viewer && !IS_DEMO) {
    window.location.href =
      "login.html?next=" + encodeURIComponent("student.html?id=" + uid);
    return;
  }
  resetReport();
  if (typeof dialog.showModal === "function") dialog.showModal();
});

$("reportCancel").addEventListener("click", () => dialog.close());

noteInput.addEventListener("input", () => {
  $("reportCount").textContent = noteInput.value.length + "/300";
});

reasonInput.addEventListener("change", () => {
  reportError.hidden = true;
});

$("reportForm").addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!reasonInput.value) {
    reportError.textContent = t("student.reportErrorReason");
    reportError.hidden = false;
    reasonInput.focus();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = t("student.sending");

  try {
    if (!IS_DEMO) {
      await addDoc(collection(db, "reports"), {
        reportedUid: uid,
        reporterUid: state.viewer.uid,
        reason: reasonInput.value,
        note: noteInput.value.trim().slice(0, 300),
        createdAt: serverTimestamp(),
      });
    }
    dialog.close();
    toast("student.reportSent");
  } catch (error) {
    console.error("[student] report failed:", error);
    reportError.textContent = t("student.reportErrorSend");
    reportError.hidden = false;
    submitBtn.disabled = false;
    submitBtn.textContent = t("student.send");
  }
});

/* ---------- load ---------- */

async function load() {
  if (!uid) {
    show("studentMissing");
    return;
  }

  if (IS_DEMO) {
    state.profile = DEMO_PROFILE;
    state.listings = DEMO_LISTINGS.map((l, i) =>
      Object.assign({}, l, { createdAt: Date.now() - i * 86400000 }),
    );
    show("studentContent");
    renderAll();
    return;
  }

  const [profileResult, listingsResult] = await Promise.allSettled([
    getDoc(doc(db, "publicProfiles", uid)),
    getDocs(query(collection(db, "listings"), where("ownerId", "==", uid))),
  ]);

  let profile = null;
  if (profileResult.status === "fulfilled" && profileResult.value.exists()) {
    profile = profileResult.value.data();
  } else if (profileResult.status === "rejected") {
    console.warn("[student] could not read public profile:", profileResult.reason);
  }

  let listings = [];
  if (listingsResult.status === "fulfilled") {
    listings = listingsResult.value.docs.map((snapshot) =>
      Object.assign({}, snapshot.data(), { listingId: snapshot.id }),
    );
  } else {
    console.warn("[student] could not read listings:", listingsResult.reason);
  }

  // Older accounts have no public profile yet: fall back to the name on their listings
  if (!profile && listings.length) {
    profile = { nickname: listings[0].ownerNickname || "Student" };
  }

  if (!profile) {
    show("studentMissing");
    return;
  }

  state.profile = profile;
  state.listings = listings.map((l) =>
    Object.assign({}, l, { createdAt: toMillis(l.createdAt) }),
  );
  show("studentContent");
  renderAll();
}

onAuthStateChanged(auth, (user) => {
  state.viewer = user;
  renderActions();
});

document.addEventListener("ewha:langchange", () => {
  renderAll();
  submitBtn.textContent = t("student.send");
});

load().catch((error) => {
  console.error("[student] load failed:", error);
  show("studentMissing");
});
