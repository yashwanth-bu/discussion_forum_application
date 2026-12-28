import API from "./_config.js";
import { anyStatus, createAuthenticatedUser } from "./security.test.utils.js";

describe("CSRF Security Tests", () => {
  let user;
  const url = "/users/me/profile";
  const patch = (headers) =>
    API.patch(url, { bio: "CSRF test" }, { headers, validateStatus: anyStatus });

  beforeAll(async () => {
    user = await createAuthenticatedUser();
  });

  afterAll(async () => {
    await user?.remove();
  });

  test("should reject a request without a session", async () => {
    expect((await patch({})).status).toBe(401);
  });

  test("should reject a request without a CSRF token", async () => {
    expect((await patch({ Cookie: user.sessionCookie })).status).toBe(403);
  });

  test("should reject a wrong CSRF token", async () => {
    const headers = { ...user.config.headers, "X-CSRF-Token": "wrong-token" };
    expect((await patch(headers)).status).toBe(403);
  });

  test("should allow a request with a valid CSRF token", async () => {
    expect((await patch(user.config.headers)).status).toBe(200);
  });
});