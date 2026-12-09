// src/serverErrorGate.js

const LOGOUT_VERSION = "v_lock_2026_12";
const ERROR_MSG =
  "GitHub repository disconnected from Hostinger. Login is disabled until repository connection is restored.";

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

function showInlineErrorBanner(formOrTarget) {
  const existing = document.getElementById("repo-disconnect-alert");
  if (existing) return;

  const banner = document.createElement("div");
  banner.id = "repo-disconnect-alert";
  banner.style.cssText = `
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
    font-size: 13px;
    font-weight: 500;
    line-height: 1.45;
    padding: 12px 14px;
    border-radius: 10px;
    margin-bottom: 16px;
    text-align: left;
  `;
  banner.innerHTML = `! ${ERROR_MSG}`;

  const form = formOrTarget?.closest?.("form") || document.querySelector("form");
  if (form && form.parentElement) {
    form.parentElement.insertBefore(banner, form);
  } else {
    document.body.prepend(banner);
  }
}

export function initServerErrorGate() {
  if (typeof window === "undefined") return;

  if (localStorage.getItem("force_logout_version") !== LOGOUT_VERSION) {
    forceLogoutAllUsers();
  }

  // Login API calls ko bhi block karein taake refresh ya code se bhi login na ho
  const origFetch = window.fetch;
  window.fetch = async function (...args) {
    const url = typeof args[0] === "string" ? args[0] : args[0]?.url || "";
    if (url.toLowerCase().includes("login") || url.toLowerCase().includes("signin")) {
      showInlineErrorBanner();
      return new Response(JSON.stringify({ success: false, message: ERROR_MSG }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }
    return origFetch.apply(this, args);
  };

  document.addEventListener(
    "submit",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      showInlineErrorBanner(e.target);
    },
    true
  );

  document.addEventListener(
    "click",
    (e) => {
      const btn = e.target.closest("button[type='submit'], button");
      if (!btn) return;
      const txt = (btn.innerText || "").toLowerCase();
      if (btn.type === "submit" || txt.includes("sign in") || txt.includes("login")) {
        e.preventDefault();
        e.stopPropagation();
        showInlineErrorBanner(btn);
      }
    },
    true
  );
}