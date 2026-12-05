import "./app-check.js";
import { auth, db } from "./firebase-config.js";

import {
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  deleteUser,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  doc,
  runTransaction,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import {
  t,
  setupEmailPicker,
  meetsPasswordRules,
  messenger,
  setFieldError,
  setupPasswordToggle,
  submitLabel,
  afterLoginUrl,
  keepNextOnLinks,
  actionCodeSettings,
} from "./auth-common.js";

// Student ID: letters and numbers, 4-15 characters (exchange students have letters too).
// Change this one line if you learn the exact format.
const STUDENT_ID_REGEX = /^[A-Z0-9]{4,15}$/;
const RESEND_SECONDS = 60;

const $ = (id) => document.getElementById(id);

const form = $("registerForm");
const nameInput = $("name");
const nicknameInput = $("nickname");
const typeInput = $("studentType");
const studentInput = $("studentId");
const majorInput = $("major");
const collegeInput = $("college");
const majorFields = $("majorFields");
const emailInput = $("email"); // part before @
const domainInput = $("emailDomain");
const passwordInput = $("password");
const confirmInput = $("confirmPassword");
const termsInput = $("terms");

const emailPicker = setupEmailPicker(emailInput, domainInput);

const message = messenger($("registerMessage"));
const setBusy = submitLabel($("registerButton"), "register.submit", "register.loading");

setupPasswordToggle($("togglePassword"), [passwordInput, confirmInput]);
keepNextOnLinks('a[href^="login.html"]');

const fields = [nameInput, nicknameInput, typeInput, studentInput, collegeInput, majorInput, emailInput, passwordInput, confirmInput, termsInput];

/* ---------- College + Major (ewha-majors.js) ---------- */

// Exchange / visiting and language-institute students are not placed in an Ewha
// department, so for them the two drop-downs are hidden and a fixed value is saved.
function needsMajor() {
  return !(window.EwhaMajors && window.EwhaMajors.noMajorFor(typeInput.value));
}

function updateMajorFields() {
  const show = needsMajor();
  majorFields.hidden = !show;
  collegeInput.required = show;
  majorInput.required = show;
  if (!show) {
    setFieldError(collegeInput, null);
    setFieldError(majorInput, null);
  }
}

// The major id to save, e.g. "cse" ("" if nothing is chosen yet)
function chosenMajor() {
  if (!window.EwhaMajors) return majorInput.value;
  return needsMajor() ? majorInput.value : window.EwhaMajors.noMajorFor(typeInput.value);
}

typeInput.addEventListener("change", updateMajorFields);
updateMajorFields();

/* ---------- field behaviour ---------- */

// Student ID: letters and numbers only, always upper case
studentInput.addEventListener("input", () => {
  studentInput.value = studentInput.value
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase()
    .slice(0, 15);
});

fields.forEach((input) => {
  const eventName = input.type === "checkbox" || input.tagName === "SELECT" ? "change" : "input";
  input.addEventListener(eventName, () => setFieldError(input, null));
});
domainInput.addEventListener("change", () => setFieldError(emailInput, null));

// Already logged in with a verified email -> nothing to register
onAuthStateChanged(auth, (user) => {
  if (user && user.emailVerified) window.location.replace(afterLoginUrl());
});

/* ---------- password strength ---------- */

const strengthBox = $("strength");
const strengthFill = $("strengthFill");
const strengthLabel = $("strengthLabel");

function passwordLevel(password) {
  if (!password) return 0;
  if (!meetsPasswordRules(password)) return 1;

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score >= 5) return 4;
  if (score === 4) return 3;
  return 2;
}

function renderStrength() {
  const level = passwordLevel(passwordInput.value);
  strengthBox.hidden = level === 0;
  strengthBox.dataset.level = String(level);
  strengthFill.style.width = level * 25 + "%";
  strengthLabel.textContent = level ? t("register.strength." + level) : "";
}

passwordInput.addEventListener("input", renderStrength);

/* ---------- validation ---------- */

function validate() {
  const errors = [];

  if (nameInput.value.trim().length < 2) {
    errors.push([nameInput, "register.error.name"]);
  }
  const nick = nicknameInput.value.trim();
  if (nick.length < 2 || nick.length > 20) {
    errors.push([nicknameInput, "register.error.nickname"]);
  }
  if (!typeInput.value) {
    errors.push([typeInput, "register.error.studentType"]);
  }
  if (!STUDENT_ID_REGEX.test(studentInput.value.trim().toUpperCase())) {
    errors.push([studentInput, "register.error.studentId"]);
  }
  if (needsMajor()) {
    if (!collegeInput.value) {
      errors.push([collegeInput, "register.error.college"]);
    } else if (!majorInput.value || (window.EwhaMajors && !window.EwhaMajors.isValid(majorInput.value))) {
      errors.push([majorInput, "register.error.major"]);
    }
  }
  if (!emailInput.value.trim()) {
    errors.push([emailInput, "register.error.emailLocal"]);
  } else if (!emailPicker.isValid()) {
    errors.push([emailInput, "register.error.emailFormat"]);
  }
  if (!meetsPasswordRules(passwordInput.value)) {
    errors.push([passwordInput, "register.error.weak"]);
  }
  if (!confirmInput.value || confirmInput.value !== passwordInput.value) {
    errors.push([confirmInput, "register.error.mismatch"]);
  }
  if (!termsInput.checked) {
    errors.push([termsInput, "register.error.terms"]);
  }

  return errors;
}

/* ---------- profile + student ID (one atomic step) ---------- */

async function saveProfile(user, name, nickname, studentType, studentId, major) {
  await runTransaction(db, async (tx) => {
    const idRef = doc(db, "studentIds", studentId);
    if ((await tx.get(idRef)).exists()) throw new Error("student-id-taken");

    tx.set(idRef, { uid: user.uid, createdAt: serverTimestamp() });
    tx.set(doc(db, "users", user.uid), {
      nickname, // read by listings-data.js (ownerNickname)
      name,
      email: user.email,
      studentType,
      studentId,
      major,
      studentIdVerified: false, // only an admin / Cloud Function may set this to true
      createdAt: serverTimestamp(),
    });
    // Safe-to-share copy shown on student.html (never contains student ID or email)
    tx.set(doc(db, "publicProfiles", user.uid), {
      nickname,
      major,
      photoURL: "",
      studentType,
      createdAt: serverTimestamp(),
    });
  });
}

function showError(error) {
  const code = error.code || error.message;

  if (code === "auth/email-already-in-use") {
    setFieldError(emailInput, "register.error.exists");
    emailInput.focus();
  } else if (code === "student-id-taken") {
    setFieldError(studentInput, "register.error.studentIdTaken");
    studentInput.focus();
  } else if (code === "auth/invalid-email") {
    setFieldError(emailInput, "register.error.email");
    emailInput.focus();
  } else if (code === "auth/weak-password") {
    setFieldError(passwordInput, "register.error.weak");
    passwordInput.focus();
  } else if (code === "auth/network-request-failed") {
    message.show("register.error.network");
  } else if (code === "auth/too-many-requests") {
    message.show("register.error.attempts");
  } else if (code === "permission-denied") {
    message.show("register.error.profile");
  } else {
    message.show("register.error.general");
  }
}

/* ---------- "check your email" screen ---------- */

const registerView = $("registerView");
const verifyPanel = $("verifyPanel");
const verifyText = $("verifyText");
const resendVerify = $("resendVerify");
const verifiedBtn = $("verifiedBtn");
const toLoginLink = $("toLoginLink");
const verifyMessage = messenger($("verifyMessage"));

let verifyEmail = "";
let cooldownLeft = 0;
let cooldownTimer = null;

function renderVerify() {
  verifyText.textContent = t("register.verify.text", { email: verifyEmail });
  resendVerify.disabled = cooldownLeft > 0;
  resendVerify.textContent =
    cooldownLeft > 0
      ? t("register.verify.resendIn", { s: cooldownLeft })
      : t("register.verify.resend");
}

function startCooldown(seconds) {
  clearInterval(cooldownTimer);
  cooldownLeft = seconds;
  renderVerify();

  if (seconds <= 0) return;

  cooldownTimer = setInterval(() => {
    cooldownLeft -= 1;
    if (cooldownLeft <= 0) clearInterval(cooldownTimer);
    renderVerify();
  }, 1000);
}

document.addEventListener("ewha:langchange", () => {
  renderStrength();
  if (!verifyPanel.hidden) renderVerify();
});

function showVerifyView(email) {
  verifyEmail = email;
  registerView.hidden = true;
  verifyPanel.hidden = false;
  renderVerify();
  verifyPanel.querySelector("h2").focus();
}

resendVerify.addEventListener("click", async () => {
  if (!auth.currentUser) return;

  verifyMessage.clear();

  try {
    await sendEmailVerification(auth.currentUser, actionCodeSettings);
    verifyMessage.show("register.verify.sent", "success");
    startCooldown(RESEND_SECONDS);
  } catch (error) {
    console.error("Resend error:", error);
    verifyMessage.show(
      error.code === "auth/too-many-requests"
        ? "register.error.attempts"
        : "register.verify.error",
    );
  }
});

verifiedBtn.addEventListener("click", async () => {
  verifyMessage.clear();

  if (!auth.currentUser) {
    window.location.href = toLoginLink.getAttribute("href");
    return;
  }

  try {
    await auth.currentUser.reload();

    if (auth.currentUser.emailVerified) {
      window.location.href = afterLoginUrl();
    } else {
      verifyMessage.show("register.verify.notYet");
    }
  } catch (error) {
    console.error("Reload error:", error);
    verifyMessage.show("register.error.network");
  }
});

// Leaving the screen signs the unverified user out
toLoginLink.addEventListener("click", async (event) => {
  event.preventDefault();
  try {
    await signOut(auth);
  } finally {
    window.location.href = toLoginLink.getAttribute("href");
  }
});

/* ---------- submit ---------- */

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  message.clear();
  fields.forEach((input) => setFieldError(input, null));

  const errors = validate();
  if (errors.length) {
    errors.forEach(([input, key]) => setFieldError(input, key));
    errors[0][0].focus();
    return;
  }

  const name = nameInput.value.trim();
  const email = emailPicker.value();

  setBusy(true);

  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      passwordInput.value,
    );

    try {
      await updateProfile(credential.user, { displayName: nicknameInput.value.trim() });
      await saveProfile(
        credential.user,
        name,
        nicknameInput.value.trim(),
        typeInput.value,
        studentInput.value.trim().toUpperCase(),
        chosenMajor(), // short id, e.g. "cse" (see ewha-majors.js)
      );
    } catch (profileError) {
      // Never leave an account without a profile, or with a duplicate student ID
      await deleteUser(credential.user).catch(() => {});
      throw profileError;
    }

    let emailSent = true;
    try {
      await sendEmailVerification(credential.user, actionCodeSettings);
    } catch (sendError) {
      console.error("Verification email error:", sendError);
      emailSent = false;
    }

    showVerifyView(email);
    if (emailSent) {
      startCooldown(RESEND_SECONDS);
    } else {
      startCooldown(0);
      verifyMessage.show("register.verify.error");
    }
  } catch (error) {
    console.error("Register error:", error);
    showError(error);
  } finally {
    setBusy(false);
  }
});

/* ---------- Terms of Use / Privacy Policy in a pop-up (same tab) ---------- */

// The text is read from terms.html / privacy.html, so there is only one copy of it.
// If the page cannot be loaded (e.g. opened as a file), the link simply opens normally
// in this tab; the legal page's "Back" button returns here.

const legalDialog = $("legalDialog");
const legalTitle = $("legalDialogTitle");
const legalBody = $("legalDialogBody");
const legalCache = new Map();
let legalOpener = null;

async function loadLegal(url) {
  if (legalCache.has(url)) return legalCache.get(url);

  const response = await fetch(url);
  if (!response.ok) throw new Error("HTTP " + response.status);

  const page = new DOMParser().parseFromString(await response.text(), "text/html");
  const card = page.querySelector(".legal-card");
  if (!card) throw new Error("No .legal-card in " + url);

  const heading = card.querySelector("h1");
  const title = heading ? heading.innerHTML : "";
  if (heading) heading.remove();

  const content = { title, body: card.innerHTML };
  legalCache.set(url, content);
  return content;
}

function closeLegal() {
  if (legalDialog.open) legalDialog.close();
}

legalDialog.addEventListener("close", () => {
  document.documentElement.classList.remove("legal-dialog-open");
  if (legalOpener) legalOpener.focus();
});

// A click on the dark area outside the box closes it (Esc works too)
legalDialog.addEventListener("click", (event) => {
  if (event.target === legalDialog) closeLegal();
});

$("legalDialogX").addEventListener("click", closeLegal);
$("legalDialogClose").addEventListener("click", closeLegal);

document.querySelectorAll("a.legal-open").forEach((link) => {
  link.addEventListener("click", async (event) => {
    if (typeof legalDialog.showModal !== "function") return; // very old browser: normal link

    event.preventDefault();
    const url = link.getAttribute("href");

    try {
      const content = await loadLegal(url);
      legalTitle.innerHTML = content.title;
      legalBody.innerHTML = content.body;
      legalOpener = link;
      document.documentElement.classList.add("legal-dialog-open");
      legalDialog.showModal();
      legalBody.scrollTop = 0;
      legalBody.focus();
    } catch (error) {
      console.warn("[register] could not show " + url + " in a pop-up:", error);
      window.location.href = url;
    }
  });
});

renderStrength();
