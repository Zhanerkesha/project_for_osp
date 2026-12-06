// Ewha Market - Firebase App Check (blocks bots and scripts that call Firebase directly)
//
// Provider: reCAPTCHA Enterprise (Google Cloud "Fraud Defense"). Classic reCAPTCHA v3 is deprecated.
// Setup (already done for project ewha-market-ce79d):
//  1. Google Cloud console -> Fraud Defense -> Create key (Web, domains: zhanerkesha.github.io,
//     localhost, 127.0.0.1, no checkbox challenge). There is no secret key.
//  2. Firebase Console -> App Check -> Apps -> web app -> reCAPTCHA Enterprise -> paste the key ID.
//  3. Paste the key ID below.
//  4. When App Check metrics show only verified requests, press "Enforce" for Authentication and Firestore.
//
// While SITE_KEY is not set, this file does nothing, so the site keeps working.

import { auth } from "./firebase-config.js";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-check.js";

const SITE_KEY = "6LeecUAuAAAAAPWDuMYXjYi2lPDhAPfpuKCk38wE";
if (SITE_KEY.startsWith("PASTE_")) {
  console.info("App Check is off: set SITE_KEY in app-check.js");
} else {
  // Local testing (Live Server): tokens from localhost are not trusted for enforcement, so App Check uses a
  // "debug token" that must be registered in Firebase Console -> App Check -> Manage debug tokens.
  //
  // So it never breaks again, the team shares ONE registered token kept in a local file that is
  // NOT committed (see .gitignore):  app-check-debug.local.js
  //   export const DEBUG_TOKEN = "the-token-from-firebase";
  // Copy app-check-debug.example.js to that name and paste the token. Without the file, Firebase
  // makes a random token per browser (printed in the console) that has to be registered first.
  if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    let token = true;
    try {
      const local = await import("./app-check-debug.local.js");
      if (local.DEBUG_TOKEN && !local.DEBUG_TOKEN.startsWith("PASTE")) token = local.DEBUG_TOKEN;
    } catch (error) {
      console.info(
        "[App Check] No app-check-debug.local.js: using a random debug token for this browser. " +
          "Login fails until it is registered in Firebase (see app-check.js).",
      );
    }
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = token;
  }

  initializeAppCheck(auth.app, {
    provider: new ReCaptchaEnterpriseProvider(SITE_KEY),
    isTokenAutoRefreshEnabled: true,
  });
}
