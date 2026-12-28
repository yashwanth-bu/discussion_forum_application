import API from "./_config.js";

const preflight = (origin) =>
  API.options("/auth/csrf-token", {
    headers: {
      Origin: origin,
      "Access-Control-Request-Method": "PATCH",
      "Access-Control-Request-Headers": "content-type,x-csrf-token",
    },
    validateStatus: () => true,
  });

describe("CORS Security Tests", () => {
  test("should allow the frontend origin", async () => {
    const origin = "http://localhost:5173";
    const res = await preflight(origin);

    expect(res.status).toBe(204);
    expect(res.headers["access-control-allow-origin"]).toBe(origin);
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
  });

  test("should reject an unapproved origin", async () => {
    const res = await preflight("http://malicious-example.com");

    expect(res.status).toBe(403);
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });
});