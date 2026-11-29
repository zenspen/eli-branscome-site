// Cloudflare Worker: serves the site from ./public behind a PIN gate.
// Change the PIN without a code edit by adding a SITE_PIN variable
// in the Worker's Settings -> Variables and secrets.

const COOKIE = "eli_preview";
const MAX_AGE = 60 * 60 * 24 * 30; // stay unlocked for 30 days

async function token(pin) {
  const data = new TextEncoder().encode("eli-branscome-preview:" + pin);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function readCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}

function pinPage(error) {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Eli Branscome — Preview</title>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Manrope:wght@400;600&display=swap" rel="stylesheet">
<style>
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F4EFE6;font-family:Manrope,system-ui,sans-serif;color:#3A3F47}
form{width:min(360px,88vw);display:flex;flex-direction:column;gap:16px;text-align:center}
h1{margin:0;font-family:'Cormorant Garamond',serif;font-weight:600;font-size:40px;color:#1E2A3A}
p{margin:0;font-size:15px;color:#6B6258}
input{font:inherit;font-size:22px;letter-spacing:.4em;text-align:center;padding:14px;border:1px solid #BFB29E;border-radius:10px;background:#fff}
input:focus{outline:2px solid #2F4A6D;outline-offset:1px}
button{font:inherit;font-weight:600;font-size:16px;background:#1E2A3A;color:#F4EFE6;border:0;border-radius:999px;padding:15px;cursor:pointer}
button:hover{background:#2F4A6D}.err{color:#9B2C2C;font-weight:600}
</style></head>
<body><form method="post" action="/__unlock">
<h1>Eli Branscome</h1>
<p>This site is a private preview. Enter the PIN to continue.</p>
<label for="pin" style="position:absolute;left:-9999px">PIN</label>
<input id="pin" name="pin" type="password" inputmode="numeric" autocomplete="off" autofocus required>
${error ? '<p class="err">That PIN didn\'t match. Try again.</p>' : ""}
<button type="submit">Enter</button>
</form></body></html>`;
  return new Response(html, {
    status: error ? 401 : 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

export default {
  async fetch(request, env) {
    const pin = String(env.SITE_PIN || "8008");
    const expected = await token(pin);
    const url = new URL(request.url);

    if (url.pathname === "/__unlock" && request.method === "POST") {
      const form = await request.formData();
      if (String(form.get("pin") || "").trim() !== pin) return pinPage(true);
      return new Response(null, {
        status: 303,
        headers: {
          Location: "/",
          "Set-Cookie": `${COOKIE}=${expected}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
        },
      });
    }

    if (readCookie(request, COOKIE) === expected) {
      const res = await env.ASSETS.fetch(request);
      const out = new Response(res.body, res);
      out.headers.set("X-Robots-Tag", "noindex");
      return out;
    }

    return pinPage(false);
  },
};
