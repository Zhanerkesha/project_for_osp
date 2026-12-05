// Ewha Market - Settings page (settings.html, opened from the Settings button on profile.html)
// Owner: Safiyya
//
// Needs (in this order in settings.html): listings-i18n.js, settings-i18n.js, ewha-majors.js, lang-toggle.js.
// Reads/writes ONLY the signed-in student's own users/{uid} document.

import { auth, db } from "./firebase-config.js";
import { uploadImage } from "./cloudinary.js";
import { actionCodeSettings } from "./auth-common.js";

import {
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  sendEmailVerification,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = (id) => document.getElementById(id);
const t = (key, params) =>
  window.EwhaI18n ? window.EwhaI18n.t(key, params) : key;

const PREFS_KEY = "ewhaSettings";
const RESET_COOLDOWN = 60;

const grid = $("settingsGrid");
if (!grid) throw new Error("settings.js: settings section not found");

const loggedOut = $("settingsLoggedOut");

let currentUser = null;
let profile = {}; // users/{uid} data
let idVisible = false;
let cooldownLeft = 0;
let cooldownTimer = null;

/* ---------- small helpers ---------- */

// One status line per card. The message KEY is remembered so it can be
// re-translated when the language changes.
const statuses = new Map();

function setStatus(el, key, kind, params) {
  if (!key) {
    statuses.delete(el);
    el.textContent = "";
    el.removeAttribute("data-kind");
    return;
  }
  statuses.set(el, { key, kind, params });
  el.textContent = t(key, params);
  if (kind) el.dataset.kind = kind;
  else el.removeAttribute("data-kind");
}

function renderStatuses() {
  statuses.forEach((s, el) => {
    el.textContent = t(s.key, s.params);
  });
}

function setError(input, errorEl, key) {
  if (key) {
    errorEl.textContent = t(key);
    errorEl.dataset.key = key;
    errorEl.hidden = false;
    input.setAttribute("aria-invalid", "true");
  } else {
    errorEl.hidden = true;
    errorEl.textContent = "";
    delete errorEl.dataset.key;
    input.removeAttribute("aria-invalid");
  }
}

function maskId(id) {
  if (!id) return "";
  return id.length <= 3 ? "•••" : "•".repeat(id.length - 3) + id.slice(-3);
}

/* ---------- student account card ---------- */

// "cse" -> "Computer Science and Engineering" / "컴퓨터공학과" (old free-text majors stay as typed)
function majorName(value) {
  return window.EwhaMajors ? window.EwhaMajors.label(value) : value;
}

function setPill(el, kind, key) {
  el.className = "settings-pill" + (kind ? " settings-pill--" + kind : "");
  el.textContent = t(key);
  el.dataset.key = key;
}

function renderAccount() {
  const user = currentUser;
  if (!user) return;

  $("setEmail").textContent = user.email || "—";

  const typeKey = profile.studentType ? "settings.type." + profile.studentType : "";
  $("setType").textContent = typeKey ? t(typeKey) : t("settings.account.none");

  const id = profile.studentId || "";
  $("setStudentId").textContent = id
    ? idVisible ? id : maskId(id)
    : t("settings.account.none");
  $("setIdToggle").hidden = !id;
  $("setIdToggle").textContent = t(
    idVisible ? "settings.account.hide" : "settings.account.show",
  );

  $("setMajor").textContent = profile.major
    ? majorName(profile.major)
    : t("settings.account.none");

  // Only Ewha members get an @ewhain.net / @ewha.ac.kr address, so a verified Ewha
  // email is what proves the student is from Ewha. (Registration also stops two
  // accounts from using the same student ID.)
  const ewhaEmail = /@(ewhain\.net|ewha\.ac\.kr)$/i.test(user.email || "");
  if (user.emailVerified && ewhaEmail) {
    setPill($("setEmailStatus"), "ok", "settings.account.ewhaVerified");
  } else {
    setPill($("setEmailStatus"), "wait", "settings.account.notVerified");
  }

  // Contains a mailto link, so it is built here (the shared translator only sets plain text)
  $("setAccountNote").innerHTML = t(
    user.emailVerified ? "settings.account.note" : "settings.account.noteUnverified",
  );
}

$("setIdToggle").addEventListener("click", () => {
  idVisible = !idVisible;
  renderAccount();
});

/* ---------- public profile (student.html) ---------- */

const STUDENT_TYPES = ["degree", "exchange", "nondegree", "language"];

function publicProfileData() {
  return {
    nickname: currentNickname(),
    major: profile.major || "",
    photoURL: profile.photoURL || "",
    studentType: profile.studentType,
    createdAt: serverTimestamp(),
  };
}

// Keeps publicProfiles/{uid} (the part other students can see) in step with the
// private profile. Creates it for older accounts that don't have one yet.
// Never blocks or fails the main action: problems are only logged.
async function syncPublicProfile(changes) {
  if (!currentUser || !STUDENT_TYPES.includes(profile.studentType)) return;
  const ref = doc(db, "publicProfiles", currentUser.uid);
  try {
    const snapshot = await getDoc(ref);
    if (snapshot.exists()) {
      if (changes && Object.keys(changes).length) await updateDoc(ref, changes);
    } else {
      await setDoc(ref, publicProfileData());
    }
  } catch (error) {
    console.warn("[settings] public profile not updated:", error);
  }
}

/* ---------- edit profile card ---------- */

const nickInput = $("setNickname");
const majorInput = $("setMajorInput");
const nickError = $("setNickError");
const majorError = $("setMajorError");
const collegeInput = $("setCollegeInput");
const collegeError = $("setCollegeError");
const majorFields = $("setMajorFields");

// College + Major pair from ewha-majors.js (null if that file did not load)
const majorPicker = window.EwhaMajors ? window.EwhaMajors.picker(majorInput) : null;

// Exchange / visiting and language-institute students have no Ewha department
function needsMajor() {
  return !(window.EwhaMajors && window.EwhaMajors.noMajorFor(profile.studentType));
}
const saveBtn = $("setSaveBtn");
const profileStatus = $("setProfileStatus");

function currentNickname() {
  return (
    profile.nickname ||
    (currentUser && currentUser.displayName) ||
    (currentUser && currentUser.email ? currentUser.email.split("@")[0] : "")
  );
}

/* ---------- avatars (settings card, profile card at the top, topbar chip) ---------- */

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function letterFor(name) {
  return name ? name.charAt(0).toUpperCase() : "?";
}

// Puts the photo (or the first letter) into a round avatar element
function paintAvatar(el, letter, imageClass) {
  if (!el) return;
  const url = profile.photoURL || "";

  if (!url) {
    if (el.querySelector("img") || el.textContent !== letter) el.textContent = letter;
    return;
  }

  const existing = el.querySelector("img");
  if (existing && existing.getAttribute("src") === url) return;

  el.textContent = "";
  const image = document.createElement("img");
  image.src = url;
  image.alt = "";
  if (imageClass) image.className = imageClass;
  el.appendChild(image);
}

function updateTopCard() {
  paintAvatar($("profileAvatar"), letterFor(currentNickname()), "avatar-photo");
}

function updateChip() {
  const chip = document.querySelector(".user-chip");
  if (chip) chip.textContent = "👤 " + currentNickname();
}

function updateAvatarPreview() {
  const value = nickInput.value.trim() || currentNickname();
  paintAvatar($("setAvatar"), letterFor(value));
  $("setNickCount").textContent = nickInput.value.length + "/20";
}

function refreshPhotoUI() {
  updateAvatarPreview();
  updateTopCard();
  updateChip();
  $("setPhotoRemove").hidden = !profile.photoURL;
}

// profile.js may redraw the top avatar after we did: put the photo back
const topAvatar = $("profileAvatar");
if (topAvatar) {
  new MutationObserver(() => {
    if (profile.photoURL && !topAvatar.querySelector("img")) updateTopCard();
  }).observe(topAvatar, { childList: true });
}

nickInput.addEventListener("input", () => {
  setError(nickInput, nickError, null);
  setStatus(profileStatus, null);
  updateAvatarPreview();
});

collegeInput.addEventListener("change", () => {
  setError(collegeInput, collegeError, null);
});

majorInput.addEventListener("change", () => {
  setError(majorInput, majorError, null);
  setStatus(profileStatus, null);
});

$("settingsProfileForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) return;

  const nickname = nickInput.value.trim();
  const major = needsMajor() ? majorInput.value : profile.major || "";

  setError(nickInput, nickError, null);
  setError(collegeInput, collegeError, null);
  setError(majorInput, majorError, null);
  setStatus(profileStatus, null);

  let invalid = false;
  if (nickname.length < 2 || nickname.length > 20) {
    setError(nickInput, nickError, "settings.profile.errorNickname");
    nickInput.focus();
    invalid = true;
  }
  // Must be one of the Ewha majors (an older free-text major may be kept as it is)
  if (needsMajor()) {
    const knownMajor =
      !window.EwhaMajors || window.EwhaMajors.isValid(major) || major === (profile.major || "");
    if (!collegeInput.value) {
      setError(collegeInput, collegeError, "settings.profile.errorCollege");
      if (!invalid) collegeInput.focus();
      invalid = true;
    } else if (!major || !knownMajor) {
      setError(majorInput, majorError, "settings.profile.errorMajor");
      if (!invalid) majorInput.focus();
      invalid = true;
    }
  }
  if (invalid) return;

  const changes = {};
  if (nickname !== (profile.nickname || "")) changes.nickname = nickname;
  if (major !== (profile.major || "")) changes.major = major;

  if (!Object.keys(changes).length) {
    setStatus(profileStatus, "settings.profile.nothing");
    return;
  }

  saveBtn.disabled = true;
  saveBtn.textContent = t("settings.profile.saving");

  try {
    await updateDoc(doc(db, "users", currentUser.uid), changes);

    if (changes.nickname) {
      await updateProfile(currentUser, { displayName: nickname }).catch(() => {});
    }

    profile = Object.assign({}, profile, changes);

    // keep the public profile (what other students see) in step
    await syncPublicProfile(changes);

    // keep the profile card at the top of the page in step

    if (changes.nickname) {
      const nameEl = $("profileNickname");
      if (nameEl) nameEl.textContent = nickname;
    }

    renderAccount();
    refreshPhotoUI();
    setStatus(profileStatus, "settings.profile.saved", "success");
  } catch (error) {
    console.error("[settings] save failed:", error);
    setStatus(profileStatus, "settings.profile.errorSave", "error");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = t("settings.profile.save");
  }
});

/* ---------- profile photo ---------- */

const photoBtn = $("setPhotoBtn");
const photoInput = $("setPhotoInput");
const photoRemove = $("setPhotoRemove");
const photoStatus = $("setPhotoStatus");

// Square centre-crop, 512 px JPEG: small to upload and always fits the round avatar.
// If anything fails the original file is uploaded instead.
function squarePhoto(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const side = Math.min(img.width, img.height);
      const size = Math.min(512, side);
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(
        img,
        (img.width - side) / 2,
        (img.height - side) / 2,
        side,
        side,
        0,
        0,
        size,
        size,
      );
      canvas.toBlob(
        (blob) =>
          resolve(
            blob ? new File([blob], "profile.jpg", { type: "image/jpeg" }) : file,
          ),
        "image/jpeg",
        0.88,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

async function savePhotoUrl(url) {
  await updateDoc(doc(db, "users", currentUser.uid), { photoURL: url });
  await updateProfile(currentUser, { photoURL: url }).catch(() => {});
  profile = Object.assign({}, profile, { photoURL: url });
  await syncPublicProfile({ photoURL: url });
  refreshPhotoUI();
}

photoBtn.addEventListener("click", () => photoInput.click());

photoInput.addEventListener("change", async () => {
  const file = photoInput.files[0];
  photoInput.value = "";
  if (!file || !currentUser) return;

  setStatus(photoStatus, null);

  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    setStatus(photoStatus, "settings.photo.errorType", "error");
    return;
  }
  if (file.size > MAX_PHOTO_BYTES) {
    setStatus(photoStatus, "settings.photo.errorSize", "error");
    return;
  }

  photoBtn.disabled = true;
  photoRemove.disabled = true;
  setStatus(photoStatus, "settings.photo.uploading");

  try {
    const url = await uploadImage(await squarePhoto(file));
    await savePhotoUrl(url);
    setStatus(photoStatus, "settings.photo.saved", "success");
  } catch (error) {
    console.error("[settings] photo upload failed:", error);
    setStatus(photoStatus, "settings.photo.errorUpload", "error");
  } finally {
    photoBtn.disabled = false;
    photoRemove.disabled = false;
  }
});

photoRemove.addEventListener("click", async () => {
  if (!currentUser) return;
  setStatus(photoStatus, null);
  photoRemove.disabled = true;

  try {
    await savePhotoUrl("");
    setStatus(photoStatus, "settings.photo.removed", "success");
  } catch (error) {
    console.error("[settings] photo remove failed:", error);
    setStatus(photoStatus, "settings.photo.errorUpload", "error");
  } finally {
    photoRemove.disabled = false;
  }
});

/* ---------- security card ---------- */

const securityStatus = $("setSecurityStatus");
const passwordBtn = $("setPasswordBtn");
const verifyBtn = $("setVerifyBtn");

function securityErrorKey(error) {
  const code = error && error.code;
  if (code === "auth/too-many-requests") return "settings.security.errorTooMany";
  if (code === "auth/network-request-failed") return "settings.security.errorNetwork";
  return "settings.security.errorGeneral";
}

function renderPasswordButton() {
  passwordBtn.disabled = cooldownLeft > 0;
  passwordBtn.textContent =
    cooldownLeft > 0
      ? t("settings.security.passwordWait", { s: cooldownLeft })
      : t("settings.security.passwordButton");
}

function startCooldown(seconds) {
  clearInterval(cooldownTimer);
  cooldownLeft = seconds;
  renderPasswordButton();
  if (seconds <= 0) return;

  cooldownTimer = setInterval(() => {
    cooldownLeft -= 1;
    if (cooldownLeft <= 0) clearInterval(cooldownTimer);
    renderPasswordButton();
  }, 1000);
}

passwordBtn.addEventListener("click", async () => {
  if (!currentUser || !currentUser.email) return;
  setStatus(securityStatus, null);

  passwordBtn.disabled = true;
  try {
    await sendPasswordResetEmail(auth, currentUser.email, actionCodeSettings);
    setStatus(securityStatus, "settings.security.passwordSent", "success", {
      email: currentUser.email,
    });
    startCooldown(RESET_COOLDOWN);
  } catch (error) {
    console.error("[settings] reset email failed:", error);
    setStatus(securityStatus, securityErrorKey(error), "error");
    renderPasswordButton();
  }
});

verifyBtn.addEventListener("click", async () => {
  if (!currentUser) return;
  setStatus(securityStatus, null);

  verifyBtn.disabled = true;
  try {
    await sendEmailVerification(currentUser, actionCodeSettings);
    setStatus(securityStatus, "settings.security.verifySent", "success");
  } catch (error) {
    console.error("[settings] verification email failed:", error);
    setStatus(securityStatus, securityErrorKey(error), "error");
  } finally {
    verifyBtn.disabled = false;
  }
});

/* ---------- delete account ---------- */

const deleteDialog = $("setDeleteDialog");
const deleteForm = $("setDeleteForm");
const deletePassword = $("setDeletePassword");
const deleteError = $("setDeleteError");
const deleteConfirm = $("setDeleteConfirm");

function showDeleteError(key) {
  deleteError.hidden = !key;
  deleteError.textContent = key ? t(key) : "";
  deleteError.dataset.key = key || "";
  if (key) deletePassword.setAttribute("aria-invalid", "true");
  else deletePassword.removeAttribute("aria-invalid");
}

function deleteErrorKey(error) {
  const code = error && error.code;
  if (code === "auth/wrong-password" || code === "auth/invalid-credential" || code === "auth/invalid-login-credentials") {
    return "settings.delete.errorPassword";
  }
  return securityErrorKey(error);
}

// Removes one thing without stopping the rest if the database rules refuse it
async function tryDelete(label, work) {
  try {
    await work();
  } catch (error) {
    console.warn("[settings] could not delete " + label + ":", error);
  }
}

$("setDeleteBtn").addEventListener("click", () => {
  if (!currentUser || typeof deleteDialog.showModal !== "function") return;
  deleteForm.reset();
  showDeleteError(null);
  deleteConfirm.disabled = false;
  deleteDialog.showModal();
  deletePassword.focus();
});

$("setDeleteCancel").addEventListener("click", () => deleteDialog.close());

deleteDialog.addEventListener("click", (event) => {
  if (event.target === deleteDialog && !deleteConfirm.disabled) deleteDialog.close();
});

deletePassword.addEventListener("input", () => showDeleteError(null));

deleteForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const user = currentUser;
  if (!user || !user.email) return;

  if (!deletePassword.value) {
    showDeleteError("settings.delete.errorEmpty");
    deletePassword.focus();
    return;
  }

  deleteConfirm.disabled = true;
  deleteConfirm.textContent = t("settings.delete.working");

  try {
    // 1) Firebase only deletes an account right after the password is checked again
    const credential = EmailAuthProvider.credential(user.email, deletePassword.value);
    await reauthenticateWithCredential(user, credential);

    // 2) The student's data (best effort: the login is removed even if a rule refuses one)
    await tryDelete("listings", async () => {
      const mine = await getDocs(query(collection(db, "listings"), where("ownerId", "==", user.uid)));
      await Promise.all(mine.docs.map((listing) => deleteDoc(listing.ref)));
    });
    await tryDelete("public profile", () => deleteDoc(doc(db, "publicProfiles", user.uid)));
    if (profile.studentId) {
      await tryDelete("student ID", () => deleteDoc(doc(db, "studentIds", profile.studentId)));
    }
    await tryDelete("profile", () => deleteDoc(doc(db, "users", user.uid)));

    // 3) The login itself
    await deleteUser(user);

    try {
      localStorage.removeItem(PREFS_KEY);
    } catch (error) {
      /* ignore */
    }
    window.location.href = "index.html";
  } catch (error) {
    console.error("[settings] delete account failed:", error);
    showDeleteError(deleteErrorKey(error));
    deleteConfirm.disabled = false;
    deleteConfirm.textContent = t("settings.delete.confirm");
    deletePassword.focus();
  }
});

/* ---------- preferences card (saved on this device only) ---------- */

const prefsStatus = $("setPrefsStatus");
const DEFAULT_PREFS = {
  notifyMessages: true,
  notifyActivity: true,
  notifyTips: false,
  meetup: "any",
};

function loadPrefs() {
  try {
    return Object.assign(
      {},
      DEFAULT_PREFS,
      JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"),
    );
  } catch (error) {
    return Object.assign({}, DEFAULT_PREFS);
  }
}

function savePref(name, value) {
  const prefs = loadPrefs();
  prefs[name] = value;
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch (error) {
    /* private window: the choice just won't be remembered */
  }
  setStatus(prefsStatus, "settings.prefs.saved", "success");
}

function renderPrefs() {
  const prefs = loadPrefs();
  grid.querySelectorAll("[data-pref]").forEach((el) => {
    const value = prefs[el.dataset.pref];
    if (el.type === "checkbox") el.checked = Boolean(value);
    else el.value = value;
  });
}

grid.querySelectorAll("[data-pref]").forEach((el) => {
  el.addEventListener("change", () => {
    savePref(el.dataset.pref, el.type === "checkbox" ? el.checked : el.value);
  });
});

// Language: same storage + attribute the 🌐 button uses, so every page follows
function renderLanguageButtons() {
  const lang = window.EwhaI18n ? window.EwhaI18n.currentLang() : "en";
  grid.querySelectorAll("[data-set-lang]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === lang));
  });
}

grid.querySelectorAll("[data-set-lang]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const next = btn.dataset.setLang;
    document.documentElement.setAttribute("lang", next);
    try {
      localStorage.setItem("lang", next);
    } catch (error) {}
    renderLanguageButtons();
  });
});

/* ---------- language changes ---------- */

document.addEventListener("ewha:langchange", () => {
  renderLanguageButtons();
  renderStatuses();
  if (currentUser) {
    renderAccount();
    renderActivity();
    renderPasswordText();
    renderPasswordButton();
    saveBtn.textContent = t("settings.profile.save");
  }
  [
    [nickInput, nickError],
    [collegeInput, collegeError],
    [majorInput, majorError],
    [deletePassword, deleteError],
  ].forEach(([, errorEl]) => {
    if (errorEl.dataset.key) errorEl.textContent = t(errorEl.dataset.key);
  });
});

/* ---------- account activity (from Firebase sign-in data) ---------- */

function formatWhen(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "—";
  const locale = window.EwhaI18n && window.EwhaI18n.currentLang() === "ko" ? "ko-KR" : "en-GB";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function renderActivity() {
  const meta = (currentUser && currentUser.metadata) || {};
  $("setActivityCreated").textContent = t("settings.security.activityCreated", {
    date: formatWhen(meta.creationTime),
  });
  $("setActivityLast").textContent = t("settings.security.activityLast", {
    date: formatWhen(meta.lastSignInTime),
  });
}

function renderPasswordText() {
  $("setPasswordText").textContent = t("settings.security.passwordText", {
    email: currentUser && currentUser.email ? currentUser.email : "",
  });
}

/* ---------- start ---------- */

async function showSettings(user) {
  currentUser = user;
  loggedOut.hidden = true;
  grid.hidden = false;

  try {
    const snapshot = await getDoc(doc(db, "users", user.uid));
    profile = snapshot.exists() ? snapshot.data() : {};
  } catch (error) {
    console.error("[settings] could not read profile:", error);
    profile = {};
  }

  if (!profile.photoURL && user.photoURL) profile.photoURL = user.photoURL;

  // older accounts: create their public profile once; link to it from the edit card
  syncPublicProfile(null);
  $("setViewPublic").href = "student.html?id=" + encodeURIComponent(user.uid);

  nickInput.value = currentNickname();
  majorFields.hidden = !needsMajor();
  if (majorPicker) majorPicker.setValue(profile.major || "");

  renderAccount();
  renderActivity();
  renderPasswordText();
  renderPasswordButton();
  refreshPhotoUI();
  renderPrefs();
  renderLanguageButtons();

  $("setVerifyItem").hidden = Boolean(user.emailVerified);
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    showSettings(user);
  } else {
    currentUser = null;
    grid.hidden = true;
    loggedOut.hidden = false;
  }
});

renderLanguageButtons();
