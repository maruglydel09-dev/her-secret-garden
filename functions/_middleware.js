
export async function onRequest(context) {
  const request = context.request;
  const env = context.env || {};
const password = env["Haven_Password"];
  const authorization = request.headers.get("Authorization");

  if (!password) {
    return new Response("Garden password is not configured.", {
      status: 500,
      headers: { "Cache-Control": "no-store" }
    });
  }

  if (!authorization || !authorization.startsWith("Basic ")) {
    return passwordPrompt();
  }

  try {
    const decoded = atob(authorization.slice(6));
    const separator = decoded.indexOf(":");

    if (separator === -1) {
      return passwordPrompt();
    }

    const username = decoded.slice(0, separator);
    const submittedPassword = decoded.slice(separator + 1);

    if (username === "keeper" && submittedPassword === password) {
      return await context.next();
    }
  } catch (error) {
    // Reject malformed credentials.
  }

  return passwordPrompt();
}

function passwordPrompt() {
  return new Response(
    "This garden is a secret. Enter the correct credentials to continue.",
    {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="Her Secret Garden", charset="UTF-8"',
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow"
      }
    }
  );
}

