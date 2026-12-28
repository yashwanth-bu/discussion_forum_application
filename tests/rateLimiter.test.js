import API from "./_config.js";

const attempt = () =>
  API.post(
    "/auth/login",
    { email: "nobody@example.com", password: "WrongPassword@1" },
    { headers: { "x-test-rate-limit": "1" }, validateStatus: () => true }
  );

describe("Rate Limiter Security Tests", () => {
  test("should block the sixth login attempt", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await attempt()).status).toBe(401);
    }
    expect((await attempt()).status).toBe(429);
  });
});