function togglePassword(id) {
  const input = document.getElementById(id);
  input.type = input.type === "password" ? "text" : "password";
}

const form = document.getElementById("signup-form");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirm-password");
const email = document.getElementById("email");
const signupNameEl = document.getElementById("signup-name");
const matchFeedback = document.getElementById("matchFeedback");
const emailFeedback = document.getElementById("emailFeedback");
const spinner = document.getElementById("spinner");

confirmPassword.addEventListener("input", () => {
  matchFeedback.textContent =
    confirmPassword.value !== password.value ? "Passwords do not match" : "";
});

email.addEventListener("input", () => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  emailFeedback.textContent = regex.test(email.value)
    ? ""
    : "Enter a valid email address";
});

form.addEventListener("submit", function (e) {
  e.preventDefault();

  if (password.value.length < 6) {
    alert("Password must be at least 6 characters.");
    return;
  }

  if (password.value !== confirmPassword.value) {
    alert("Passwords do not match.");
    return;
  }

  if (signupNameEl && signupNameEl.value.trim()) {
    localStorage.setItem("signupName", signupNameEl.value.trim());
  }
  localStorage.setItem("email", email.value);
  localStorage.setItem("password", password.value);

  spinner.style.display = "block";

  setTimeout(() => {
    spinner.style.display = "none";
    alert("Account created successfully!");
    window.location.href = "index.html";
  }, 1500);
});

/** ---- Google Identity Services — OAuth 2.0 implicit token pattern (SPA) ---- */
const GOOGLE_CLIENT_ID = (
  typeof window !== "undefined"
    ? String(window.NEO_GOOGLE_CLIENT_ID || "").trim()
    : ""
);

let googleTokenClient = null;

function isValidGoogleWebClientId(id) {
  return (
    typeof id === "string" &&
    id.length > 0 &&
    /\.apps\.googleusercontent\.com$/.test(id)
  );
}

function persistGoogleProfileRedirect(profilePayload) {
  const userProfile = {
    name: profilePayload.name || profilePayload.given_name || "",
    email: profilePayload.email || "",
    picture: profilePayload.picture || "",
  };
  localStorage.setItem("userProfile", JSON.stringify(userProfile));
  window.location.href = "booking.html";
}

async function finishGoogleSignupWithAccessToken(accessToken) {
  try {
    const res = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: "Bearer " + accessToken },
    });
    if (!res.ok) {
      const text = await res.text();
      console.error("userinfo:", res.status, text);
      alert("Could not load your Google profile. Check origins in Google Cloud and try again.");
      return;
    }
    const profile = await res.json();
    persistGoogleProfileRedirect(profile);
  } catch (err) {
    console.error("Google userinfo:", err);
    alert("Network error fetching Google profile. See console.");
  }
}

/** Local-only demo path when GCP is not configured (contributors / teaching). */
function offerDemoGoogleIfUnconfigured() {
  const ok = window.confirm(
    "Google Web Client ID is not set.\n\n" +
      "See: public/js/google-config.js → window.NEO_GOOGLE_CLIENT_ID\n\n" +
      "Use offline demo login (fills localStorage only)?"
  );
  if (!ok) return;
  persistGoogleProfileRedirect({
    name: "Demo Google User",
    email: "demo@example.com",
    picture: "",
  });
}

function bindGoogleSignupButtonOnce() {
  const btn = document.getElementById("customGoogleBtn");
  if (!btn || btn.dataset.googleBound === "1") return;
  btn.dataset.googleBound = "1";

  btn.addEventListener("click", () => {
    if (!isValidGoogleWebClientId(GOOGLE_CLIENT_ID)) {
      offerDemoGoogleIfUnconfigured();
      return;
    }
    if (!googleTokenClient) {
      alert("Google script is still loading. Wait a second and retry.");
      return;
    }
    googleTokenClient.requestAccessToken({ prompt: "" });
  });
}

function tryInitGoogleTokenClient() {
  if (!isValidGoogleWebClientId(GOOGLE_CLIENT_ID)) {
    return;
  }

  const lib = typeof window !== "undefined" ? window.google : null;
  if (!lib?.accounts?.oauth2) {
    setTimeout(tryInitGoogleTokenClient, 250);
    return;
  }

  googleTokenClient = lib.accounts.oauth2.initTokenClient({
    client_id: GOOGLE_CLIENT_ID,
    scope: "openid profile email",
    callback: async (tokenResponse) => {
      if (tokenResponse.error) {
        console.error("OAuth token error:", tokenResponse);
        alert("Google sign-in failed: " + (tokenResponse.error || "unknown"));
        return;
      }
      await finishGoogleSignupWithAccessToken(tokenResponse.access_token);
    },
  });
}

bindGoogleSignupButtonOnce();
tryInitGoogleTokenClient();

if (isValidGoogleWebClientId(GOOGLE_CLIENT_ID)) {
  console.info("Google Sign-In: client ID present; awaiting gsi/client.");
} else {
  console.warn(
    'Google Sign-In: set window.NEO_GOOGLE_CLIENT_ID in public/js/google-config.js (must end with .apps.googleusercontent.com).'
  );
}
