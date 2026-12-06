// Ewha Market - shared helpers for login, register and auth-action pages (ES module)

export const ALLOWED_DOMAINS = ["@ewha.ac.kr", "@ewhain.net"];

// Passed to sendEmailVerification / sendPasswordResetEmail: after the user finishes the
// action on Firebase's page, its "Continue" button opens login.html on the same site
// (works on localhost and on GitHub Pages; the domain must be in Authorized domains)
export const actionCodeSettings = {
  url: new URL("login.html", window.location.href).href,
};

export function isEwhaEmail(email) {
  return ALLOWED_DOMAINS.some((domain) => email.endsWith(domain));
}

/* ---------- email = "name" typed by the student + "@domain" chosen from a list ---------- */

// Letters, numbers and . _ % + - (the part before @)
const EMAIL_LOCAL_PATTERN = /^[a-z0-9._%+-]{1,64}$/;

// Connects the text box (part before @) and the domain drop-down.
// If someone types or pastes a full address ("minji@ewha.ac.kr"), it is split for them:
// the name stays in the box and the matching domain is selected.
// The last chosen domain is remembered on this device, so login pre-selects it.
const DOMAIN_KEY = "emailDomain";

export function setupEmailPicker(localInput, domainSelect) {
  function remember() {
    try {
      localStorage.setItem(DOMAIN_KEY, domainSelect.value);
    } catch (error) {
      /* private window: nothing is remembered */
    }
  }

  try {
    const saved = localStorage.getItem(DOMAIN_KEY);
    if (ALLOWED_DOMAINS.includes(saved)) domainSelect.value = saved;
  } catch (error) {
    /* ignore */
  }

  domainSelect.addEventListener("change", remember);

  // whenComplete: while typing, only split once a whole Ewha domain is there
  // (so "minji@ew..." is not cut in the middle); on leaving the box, always split.
  function split(whenComplete) {
    const value = localInput.value;
    const at = value.indexOf("@");
    if (at === -1) return;

    const domain = "@" + value.slice(at + 1).trim().toLowerCase();
    const match = ALLOWED_DOMAINS.find((allowed) => allowed === domain);
    if (whenComplete && !match) return;

    if (match) {
      domainSelect.value = match;
      remember();
    }
    localInput.value = value.slice(0, at).trim();
  }

  localInput.addEventListener("input", () => split(true)); // typing, paste, autofill
  localInput.addEventListener("change", () => split(false)); // leaving the box

  return {
    // Full address, lower case ("" when the name part is empty)
    value() {
      split(false);
      const local = localInput.value.trim().toLowerCase();
      return local ? local + domainSelect.value : "";
    },
    // true when the name part is filled in and has no spaces or odd characters
    isValid() {
      split(false);
      return (
        EMAIL_LOCAL_PATTERN.test(localInput.value.trim().toLowerCase()) &&
        ALLOWED_DOMAINS.includes(domainSelect.value)
      );
    },
  };
}

// At least 8 characters, one letter and one number
export function meetsPasswordRules(password) {
  return (
    password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)
  );
}

// Translation helper: t("key") or t("key", { n: 3 })
export function t(key, params) {
  return window.EwhaI18n ? window.EwhaI18n.t(key, params) : key;
}

/* ---------- "next" page (return after login) ---------- */

// Only plain page names are accepted ("add-item.html?id=3"), never other sites
const NEXT_PATTERN = /^[A-Za-z0-9_-]+\.html(\?[A-Za-z0-9_\-=&%.]*)?$/;
const NEXT_BLOCKED = ["login.html", "register.html", "auth-action.html"];

export function getNext() {
  const raw = new URLSearchParams(window.location.search).get("next") || "";
  if (!NEXT_PATTERN.test(raw)) return "";
  const file = raw.split("?")[0].toLowerCase();
  return NEXT_BLOCKED.includes(file) ? "" : raw;
}

export function afterLoginUrl() {
  return getNext() || "index.html";
}

// Keep ?next=... when moving between login and register
export function keepNextOnLinks(selector) {
  const next = getNext();
  if (!next) return;
  document.querySelectorAll(selector).forEach((link) => {
    const base = link.getAttribute("href").split("?")[0];
    link.setAttribute("href", base + "?next=" + encodeURIComponent(next));
  });
}

/* ---------- messages that re-translate when the language changes ---------- */

export function messenger(element) {
  let key = "";
  let type = "error";

  function render() {
    element.textContent = key ? t(key) : "";
    element.className = "login-message " + type;
  }

  document.addEventListener("ewha:langchange", render);

  return {
    show(newKey, newType = "error") {
      key = newKey;
      type = newType;
      render();
    },
    clear() {
      key = "";
      render();
    },
  };
}

/* ---------- error text under a single field ---------- */

function errorElement(input) {
  let el = document.getElementById(input.id + "-error");
  if (!el) {
    el = document.createElement("small");
    el.className = "field-error";
    el.id = input.id + "-error";
    el.setAttribute("role", "alert");
    el.hidden = true;

    const host = input.closest(".login-field");
    if (host) host.appendChild(el);
    else (input.closest("label") || input).insertAdjacentElement("afterend", el);
  }
  return el;
}

export function setFieldError(input, key) {
  const el = errorElement(input);

  if (!key) {
    el.hidden = true;
    el.textContent = "";
    delete el.dataset.key;
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    return;
  }

  el.dataset.key = key;
  el.textContent = t(key);
  el.hidden = false;
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", el.id);
}

document.addEventListener("ewha:langchange", () => {
  document.querySelectorAll(".field-error[data-key]").forEach((el) => {
    el.textContent = t(el.dataset.key);
  });
});

/* ---------- show / hide password button ---------- */

export function setupPasswordToggle(button, inputs) {
  function update() {
    const hidden = inputs[0].type === "password";
    button.textContent = t(hidden ? "login.show" : "login.hide");
    button.setAttribute("aria-pressed", String(!hidden));
  }

  button.addEventListener("click", () => {
    const type = inputs[0].type === "password" ? "text" : "password";
    inputs.forEach((input) => (input.type = type));
    update();
  });

  document.addEventListener("ewha:langchange", update);
  update();
}

/* ---------- submit button with a "loading" label ---------- */

export function submitLabel(button, idleKey, busyKey) {
  let busy = false;

  function render() {
    button.disabled = busy;
    button.textContent = t(busy ? busyKey : idleKey);
  }

  document.addEventListener("ewha:langchange", render);

  return function setBusy(value) {
    busy = value;
    render();
  };
}
