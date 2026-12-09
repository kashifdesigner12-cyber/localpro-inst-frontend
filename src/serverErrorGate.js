// src/serverErrorGate.js

// Jis version/key se purane logins logout karwane hain
const LOGOUT_VERSION = "v_lock_2026_12";

export function forceLogoutAllUsers() {
  try {
    // Common auth keys clear karein (apne project ke hisaab se adjust kar sakte hain)
    const keysToRemove = [
      "token",
      "authToken",
      "accessToken",
      "refreshToken",
      "user",
      "userInfo",
      "admin",
      "auth",
    ];

    keysToRemove.forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });

    // Agar aap chahein to sab localStorage/sessionStorage bhi clear ho sakta hai:
    // localStorage.clear();
    // sessionStorage.clear();

    // Cookies expire karein
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0].trim();
      if (name) {
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
      }
    });

    localStorage.setItem("force_logout_version", LOGOUT_VERSION);
  } catch (e) {
    console.error(e);
  }
}

function renderServerErrorScreen() {
  document.title = "500 Server Error";

  // Poori page navigation aur clicks block karein
  window.history.pushState(null, "", window.location.pathname);
  window.addEventListener("popstate", () => {
    window.history.pushState(null, "", window.location.pathname);
    renderServerErrorScreen();
  });

  document.body.innerHTML = `
    <div id="server-error-lock-screen" style="
      position: fixed;
      inset: 0;
      z-index: 999999;
      background: #ffffff;
      color: #111827;
      font-family: system-ui, -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 24px;
    ">
      <div style="
        max-width: 420px;
        width: 100%;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        padding: 32px 24px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.05);
      ">
        <div style="font-size: 42px; font-weight: 700; color: #dc2626; margin-bottom: 8px;">
          500
        </div>
        <h1 style="font-size: 20px; font-weight: 600; margin: 0 0 8px 0;">
          Server Error
        </h1>
        <p style="font-size: 14px; color: #6b7280; margin: 0 0 20px 0;">
          Unable to complete login or load the requested page right now.
        </p>
        <div style="
          font-size: 14px;
          font-weight: 600;
          color: #111827;
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 10px 14px;
        ">
          Contact developer
        </div>
      </div>
    </div>
  `;

  // Kisi bhi route ya link pe jaane se rokein
  document.addEventListener(
    "click",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
    },
    true
  );

  document.addEventListener(
    "submit",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
    },
    true
  );
}

export function initServerErrorGate() {
  if (typeof window === "undefined") return;

  // 1. Pehle sab logged-in users ko logout karein
  if (localStorage.getItem("force_logout_version") !== LOGOUT_VERSION) {
    forceLogoutAllUsers();
  }

  // 2. Login submit / login route / kisi bhi login attempt pe Server Error screen dikhayein
  const triggerIfLogin = (targetText = "", path = window.location.pathname) => {
    const lowerPath = path.toLowerCase();
    const lowerText = (targetText || "").toLowerCase();

    if (
      lowerPath.includes("login") ||
      lowerPath.includes("signin") ||
      lowerText.includes("login") ||
      lowerText.includes("sign in")
    ) {
      renderServerErrorScreen();
      return true;
    }
    return false;
  };

  // Agar user already /login pe hai ya login button/form dabaye
  if (triggerIfLogin()) return;

  document.addEventListener(
    "click",
    (e) => {
      const btn = e.target.closest("button, a");
      if (btn && triggerIfLogin(btn.innerText, btn.getAttribute("href") || "")) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );

  document.addEventListener(
    "submit",
    (e) => {
      const form = e.target;
      if (form && form.tagName === "FORM") {
        e.preventDefault();
        e.stopPropagation();
        renderServerErrorScreen();
      }
    },
    true
  );
}