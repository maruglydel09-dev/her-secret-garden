const COOKIE_NAME = "garden_session";
const SESSION_SECONDS = 60 * 60 * 24;
const BIRTHDAY_UNLOCK_AT = "2026-11-21T16:00:00Z";
import { BIRTHDAY_CONTENT } from "./_shared/birthday-content.js";
import { BIRTHDAY_ASSETS } from "./_shared/birthday-assets.js";

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // Public PWA resources must load before the garden session is unlocked.
  if (request.method === "GET" && (
    url.pathname === "/sw.js" ||
    url.pathname === "/assets/mimisaur-secret-garden.webmanifest" ||
    url.pathname === "/assets/mimisaur-secret-garden-icon.svg"
  )) {
    return context.next();
  }

  // Handle the date submission.
  if (url.pathname === "/api/unlock" && request.method === "POST") {
    return handleUnlock(request, env);
  }

  // Allow access only with a valid session.
  if (await hasValidSession(request, env)) {
    if (url.pathname === "/api/birthday-content") {
      return handleBirthdayContent(request, env);
    }

    if (url.pathname.startsWith("/api/birthday-assets/")) {
      return handleBirthdayAsset(request, env, url.pathname);
    }

    return context.next();
  }

  // Show the custom portal instead of the old Keeper prompt.
  return portalResponse();
}

function handleBirthdayContent(request, env) {
  const denied = birthdayRouteDenial(request, env);
  if (denied) return denied;

  return jsonResponse(BIRTHDAY_CONTENT, 200);
}

function handleBirthdayAsset(request, env, pathname) {
  const denied = birthdayRouteDenial(request, env);
  if (denied) return denied;

  const assetName = pathname.slice("/api/birthday-assets/".length);
  const asset = BIRTHDAY_ASSETS[assetName];
  if (!asset) {
    return new Response("Not found.", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=UTF-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow"
      }
    });
  }

  const body = asset.body instanceof ArrayBuffer
    ? asset.body.slice(0)
    : asset.body;
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": asset.contentType,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

function birthdayRouteDenial(request, env) {
  if (request.method !== "GET") {
    return jsonResponse({ ok: false, message: "Method not allowed." }, 405);
  }

  // Require an explicit, exact deployment setting so a missing or mistyped
  // birthday date never grants access. Query parameters are ignored; timing
  // is decided only by the Cloudflare Worker server clock.
  if (env.GARDEN_BIRTHDAY_UNLOCK_AT !== BIRTHDAY_UNLOCK_AT) {
    return jsonResponse(
      { ok: false, message: "Birthday content is unavailable." },
      503
    );
  }

  const unlockTimestamp = Date.parse(env.GARDEN_BIRTHDAY_UNLOCK_AT);
  if (!Number.isFinite(unlockTimestamp) || Date.now() < unlockTimestamp) {
    return jsonResponse(
      { ok: false, message: "Birthday content is not available yet." },
      403
    );
  }

  return null;
}

async function handleUnlock(request, env) {
  if (!env.GARDEN_UNLOCK_DATE || !env.GARDEN_SESSION_SECRET) {
    return jsonResponse(
      {
        ok: false,
        message: "The garden portal isn't configured yet. Please try again later."
      },
      500
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return jsonResponse(
      { ok: false, message: "Something went wrong. Please try again." },
      400
    );
  }

  const submittedDate =
    typeof body.date === "string" ? body.date.trim() : "";

  if (submittedDate !== env.GARDEN_UNLOCK_DATE) {
    return jsonResponse(
      {
        ok: false,
        message: "That date doesn't seem quite right. Try again, little star. ♡"
      },
      401
    );
  }

  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = String(expiresAt);
  const signature = await sign(payload, env.GARDEN_SESSION_SECRET);
  const token = `${payload}.${toBase64Url(signature)}`;

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_SECONDS}`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}

async function hasValidSession(request, env) {
  if (!env.GARDEN_SESSION_SECRET) {
    return false;
  }

  const cookieHeader = request.headers.get("Cookie") || "";
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));

  if (!cookie) {
    return false;
  }

  try {
    const token = cookie.slice(COOKIE_NAME.length + 1);
    const separator = token.indexOf(".");

    if (separator === -1) {
      return false;
    }

    const expiresAt = token.slice(0, separator);
    const signatureText = token.slice(separator + 1);

    if (!/^\d+$/.test(expiresAt) || !signatureText) {
      return false;
    }

    if (Number(expiresAt) <= Math.floor(Date.now() / 1000)) {
      return false;
    }

    const signature = fromBase64Url(signatureText);
    const key = await getSigningKey(env.GARDEN_SESSION_SECRET);

    return await crypto.subtle.verify(
      "HMAC",
      key,
      signature,
      new TextEncoder().encode(expiresAt)
    );
  } catch {
    return false;
  }
}

async function getSigningKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256"
    },
    false,
    ["sign", "verify"]
  );
}

async function sign(value, secret) {
  const key = await getSigningKey(secret);

  return crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value)
  );
}

function toBase64Url(bytes) {
  const binary = Array.from(new Uint8Array(bytes))
    .map((byte) => String.fromCharCode(byte))
    .join("");

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(value) {
  const base64 = value
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);

  return Uint8Array.from(binary, (character) =>
    character.charCodeAt(0)
  );
}

function jsonResponse(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}


function portalResponse() {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#21152E">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="Mimisaur Secret Garden">
  <link rel="manifest" href="/assets/mimisaur-secret-garden.webmanifest">
  <link rel="icon" href="/assets/mimisaur-secret-garden-icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/assets/mimisaur-secret-garden-icon.svg">
  <title>Our Beginning | Her Secret Garden</title>

  <style>
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      color: #E9DFC6;
      font-family: Georgia, "Times New Roman", serif;
      background:
        radial-gradient(ellipse at 20% 15%, rgba(86, 52, 119, .45), transparent 45%),
        radial-gradient(ellipse at 85% 85%, rgba(37, 78, 67, .35), transparent 45%),
        linear-gradient(145deg, #101B35, #21152E 55%, #171226);
      overflow-x: hidden;
      overflow-y: auto;
    }

    .stars {
      position: fixed;
      inset: 0;
      pointer-events: none;
      opacity: .7;
      background-image:
        radial-gradient(1px 1px at 12% 20%, #E9DFC6 99%, transparent),
        radial-gradient(2px 2px at 80% 18%, #C7A45D 99%, transparent),
        radial-gradient(1px 1px at 65% 70%, #E8DDF5 99%, transparent),
        radial-gradient(2px 2px at 25% 82%, #D85B9B 99%, transparent),
        radial-gradient(1px 1px at 90% 55%, #E9DFC6 99%, transparent),
        radial-gradient(1px 1px at 43% 35%, #C7A45D 99%, transparent);
    }

    /* WELCOME INTRO */

    .welcome-intro {
      position: fixed;
      inset: 0;
      z-index: 10;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 30px;
      text-align: center;
      background:
        radial-gradient(ellipse at 50% 45%, rgba(86, 52, 119, .32), transparent 55%),
        linear-gradient(145deg, #101B35, #21152E 55%, #171226);
      animation: introDisappear 1s ease forwards;
      animation-delay: 3.5s;
    }

    .welcome-small {
      margin: 0 0 22px;
      color: #D8CBE3;
      font-size: clamp(13px, 3vw, 15px);
      font-style: italic;
      letter-spacing: 2px;
      opacity: 0;
      animation: textAppear 1s ease forwards;
      animation-delay: .3s;
    }

    .welcome-title {
      margin: 0;
      color: #E9DFC6;
      font-size: clamp(25px, 7vw, 39px);
      font-weight: normal;
      line-height: 1.4;
      letter-spacing: 3px;
      text-shadow: 0 0 24px rgba(199, 164, 93, .3);
      opacity: 0;
      animation: textAppear 1.2s ease forwards;
      animation-delay: 1s;
    }

    .welcome-last {
      margin: 20px 0 0;
      color: #D85B9B;
      font-size: clamp(13px, 3vw, 16px);
      font-style: italic;
      letter-spacing: 1px;
      opacity: 0;
      animation: textAppear 1s ease forwards;
      animation-delay: 2s;
    }

    .welcome-star {
      margin-top: 32px;
      color: #C7A45D;
      font-size: 22px;
      opacity: 0;
      animation: starAppear 1s ease forwards;
      animation-delay: 2.7s;
    }

    @keyframes textAppear {
      from {
        opacity: 0;
        transform: translateY(18px);
        filter: blur(5px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
        filter: blur(0);
      }
    }

    @keyframes starAppear {
      from {
        opacity: 0;
        transform: scale(.6);
      }
      to {
        opacity: .9;
        transform: scale(1);
      }
    }

    @keyframes introDisappear {
      to {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }
    }

    /* DATE PORTAL */

    .portal {
      position: relative;
      width: 100%;
      max-width: 440px;
      padding: 48px 34px 40px;
      text-align: center;
      border: 1px solid rgba(199, 164, 93, .65);
      border-radius: 24px;
      background: linear-gradient(
        155deg,
        rgba(48, 34, 65, .96),
        rgba(25, 29, 52, .97)
      );
      box-shadow:
        0 24px 80px rgba(0, 0, 0, .38),
        inset 0 0 35px rgba(232, 221, 245, .035);
      opacity: 0;
      transform: translateY(18px);
      animation: portalAppear 1s ease forwards;
      animation-delay: 3.7s;
    }

    @keyframes portalAppear {
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .moon {
      width: 62px;
      height: 62px;
      margin: 0 auto 22px;
      display: grid;
      place-items: center;
      font-size: 32px;
      border: 1px solid rgba(199, 164, 93, .55);
      border-radius: 50%;
      color: #C7A45D;
      background: rgba(199, 164, 93, .08);
      box-shadow: 0 0 28px rgba(199, 164, 93, .12);
    }

    .eyebrow {
      margin: 0 0 12px;
      color: #D85B9B;
      font-family: Georgia, serif;
      font-size: 11px;
      letter-spacing: 3px;
      text-transform: uppercase;
    }

    h1 {
      margin: 0;
      color: #E9DFC6;
      font-size: clamp(34px, 9vw, 43px);
      font-weight: normal;
      line-height: 1.15;
    }

    .subtitle {
      max-width: 310px;
      margin: 18px auto 30px;
      color: #D8CBE3;
      font-size: 15px;
      line-height: 1.8;
    }

    label {
      display: block;
      margin-bottom: 10px;
      color: #C7A45D;
      font-size: 12px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
    }

    input {
      width: 100%;
      padding: 16px;
      border: 1px solid rgba(199, 164, 93, .5);
      border-radius: 12px;
      outline: none;
      background: rgba(16, 27, 53, .75);
      color: #E9DFC6;
      font: 18px Georgia, serif;
      text-align: center;
      letter-spacing: 3px;
      transition: border-color .2s, box-shadow .2s;
    }

    input::placeholder {
      color: rgba(232, 221, 245, .4);
      letter-spacing: 2px;
    }

    input:focus {
      border-color: #D85B9B;
      box-shadow: 0 0 0 3px rgba(216, 91, 155, .12);
    }

    button {
      width: 100%;
      margin-top: 18px;
      padding: 16px 18px;
      border: 1px solid #C7A45D;
      border-radius: 12px;
      background: linear-gradient(135deg, #6A427F, #563477);
      color: #FFF4DF;
      font: 15px Georgia, serif;
      letter-spacing: .5px;
      cursor: pointer;
      transition: transform .2s, filter .2s;
    }

    button:hover:not(:disabled) {
      transform: translateY(-2px);
      filter: brightness(1.15);
    }

    button:disabled {
      cursor: wait;
      opacity: .7;
    }

    .message {
      min-height: 24px;
      margin: 16px 0 0;
      color: #F0A3C9;
      font-size: 13px;
      line-height: 1.5;
    }

    .footer {
      margin: 25px 0 0;
      color: rgba(232, 221, 245, .55);
      font-size: 12px;
      letter-spacing: .5px;
    }

    @media (max-width: 420px) {
      .portal {
        padding: 40px 24px 32px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .welcome-intro {
        animation: none;
        display: none;
      }

      .welcome-small,
      .welcome-title,
      .welcome-last,
      .welcome-star {
        animation: none;
        opacity: 1;
      }

      .portal {
        animation: none;
        opacity: 1;
        transform: none;
      }
    }
  </style>
</head>

<body>
  <div class="stars"></div>

  <section class="welcome-intro" aria-label="Welcome to your garden">
    <p class="welcome-small">A little world, made with love</p>

    <h1 class="welcome-title">
      WELCOME TO YOUR<br>
      GARDEN OF LOVE
    </h1>

    <p class="welcome-last">
      A magical little place awaits you...
    </p>

    <div class="welcome-star" aria-hidden="true">✧ ♡ ✧</div>
  </section>

  <main class="portal">
    <div class="moon" aria-hidden="true">☾</div>

    <p class="eyebrow">A little place, just for us</p>
    <h1>Our Beginning</h1>

    <p class="subtitle">
      Every little world has a beginning.
      Enter the date where ours first started.
    </p>

    <form id="unlockForm">
      <label for="dateInput">When did we first talk?</label>

      <input
        id="dateInput"
        name="date"
        type="text"
        placeholder="DD/MM/YYYY"
        autocomplete="off"
        inputmode="text"
        maxlength="10"
        required
        aria-describedby="message"
      >

      <button id="unlockButton" type="submit">
        Unlock our little world ✨
      </button>

      <p id="message" class="message" role="status" aria-live="polite"></p>
    </form>

    <p class="footer">A memory, a little magic, and a garden waiting. ♡</p>
  </main>

  <script>
    const form = document.getElementById("unlockForm");
    const dateInput = document.getElementById("dateInput");
    const button = document.getElementById("unlockButton");
    const message = document.getElementById("message");

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const date = dateInput.value.trim();

      if (!date) {
        message.textContent = "Enter our special date first. ♡";
        dateInput.focus();
        return;
      }

      button.disabled = true;
      button.textContent = "Opening our little world...";
      message.textContent = "";

      try {
        const response = await fetch("/api/unlock", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ date })
        });

        const result = await response.json();

        if (response.ok && result.ok) {
          message.textContent = "Welcome home, little star. ♡";
          window.location.assign("/");
          return;
        }

        message.textContent =
          result.message || "Something went wrong. Please try again.";
      } catch (error) {
        message.textContent =
          "We couldn't reach the garden. Please try again.";
      }

      button.disabled = false;
      button.textContent = "Unlock our little world ✨";
    });
  </script>
  <script>
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
      });
    }
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=UTF-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}
