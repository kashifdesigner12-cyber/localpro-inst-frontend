// src/serverErrorGate.js

const LOGOUT_VERSION = "v_lock_2026_12";

export function forceLogoutAllUsers() {
  try {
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
  document.title = "502 Repository Disconnected";

  window.history.pushState(null, "", window.location.pathname);
  window.addEventListener("popstate", () => {
    window.history.pushState(null, "", window.location.pathname);
    renderServerErrorScreen();
  });

  const nowStr = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";

  document.body.innerHTML = `
    <div id="server-error-lock-screen" style="
      position: fixed;
      inset: 0;
      z-index: 999999;
      background: #fef2f2;
      color: #1f2937;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    ">
      <div style="
        max-width: 540px;
        width: 100%;
        background: #ffffff;
        border: 1px solid #fecaca;
        border-top: 4px solid #dc2626;
        border-radius: 8px;
        box-shadow: 0 10px 25px -5px rgba(185, 28, 28, 0.08), 0 8px 10px -6px rgba(185, 28, 28, 0.04);
        overflow: hidden;
      ">
        <div style="
          background: #dc2626;
          color: #ffffff;
          padding: 12px 24px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          display: flex;
          align-items: center;
          justify-content: space-between;
        ">
          <span>Error 502 • Deployment Sync Lost</span>
          <span>GitHub / Hostinger</span>
        </div>

        <div style="padding: 28px 24px;">
          <div style="
            font-size: 46px;
            font-weight: 800;
            line-height: 1;
            color: #b91c1c;
            margin-bottom: 10px;
            letter-spacing: -0.02em;
          ">
            502
          </div>

          <h1 style="
            font-size: 21px;
            font-weight: 700;
            color: #991b1b;
            margin: 0 0 10px 0;
          ">
            GitHub Repository Disconnected
          </h1>

          <p style="
            font-size: 14px;
            line-height: 1.65;
            color: #4b5563;
            margin: 0 0 18px 0;
          ">
            The GitHub repository linked to this account/deployment has been logged out or removed from Hostinger. The website is disconnected and login is disabled until the repository connection is restored.
          </p>

          <div style="
            background: #fef2f2;
            border: 1px solid #fca5a5;
            border-radius: 6px;
            padding: 12px 14px;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 12px;
            color: #7f1d1d;
            line-height: 1.55;
          ">
            <div>Status: 502 Repository / Hostinger Connection Lost</div>
            <div>Action Required: Reconnect GitHub repository to Hostinger</div>
            <div>Timestamp: ${nowStr}</div>
          </div>
        </div>
      </div>
    </div>
  `;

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

if (window.location.pathname.toLowerCase().includes("login")) {
  renderServerErrorScreen();
  return;
}
export function initServerErrorGate() {
  if (typeof window === "undefined") return;

  if (localStorage.getItem("force_logout_version") !== LOGOUT_VERSION) {
    forceLogoutAllUsers();
  }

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