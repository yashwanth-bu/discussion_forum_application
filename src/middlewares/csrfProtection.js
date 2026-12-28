import { doubleCsrf } from "csrf-csrf";
import env from "../config/env.js";
import cookieOptions from "../config/cookieOptions.js";

const { generateCsrfToken, doubleCsrfProtection } = doubleCsrf({
  getSecret: () => env.CSRF_SECRET,

  // Bind the CSRF token to the authenticated session
  getSessionIdentifier: (req) => req.session.id,

  cookieName: "csrf-token",

  cookieOptions: cookieOptions,

  ignoredMethods: ["GET", "HEAD", "OPTIONS"],

  getCsrfTokenFromRequest: (req) =>
    req.headers["x-csrf-token"],
});

export { generateCsrfToken, doubleCsrfProtection };

/**
 * CSRF Protection using Double Submit Cookie Pattern
 *
 * 1. CSRF_SECRET is a private secret known only to the backend.
 * 2. The authenticated session ID is used to bind the CSRF token to the session.
 * 3. The backend generates a signed CSRF token and sets it in a cookie.
 * 4. The generated token is also returned to the frontend.
 * 5. The frontend sends the token in the X-CSRF-Token header with every
 *    state-changing request (POST, PATCH, DELETE, etc.).
 * 6. The browser automatically sends the CSRF cookie with the request.
 * 7. The backend validates the cookie, header token, signature, and
 *    session binding using the CSRF secret.
 *
 * This prevents unauthorized websites from successfully making
 * state-changing requests using the user's authenticated session.
 *
 * Note: CSRF_SECRET is never exposed to the frontend.
 */