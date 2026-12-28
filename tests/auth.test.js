import API from "./_config.js";
import { getCsrfHeaders, removeUser } from "./security.test.utils.js";

const post = (url, body, headers = {}) =>
  API.post(url, body, { headers, validateStatus: () => true });

const id = Date.now();
const user = {
  username: `test_${id}`,
  email: `test_${id}@example.com`,
  password: "Password@123",
};
const credentials = { email: user.email, password: user.password };

const getSessionCookie = (response) =>
  response.headers["set-cookie"]?.find((c) => c.startsWith("session="));

describe("Auth: Register", () => {
  test("should register a new user", async () => {
    const res = await post("/auth/register", user);

    expect(res.status).toBe(201);
    expect(res.data.success).toBe(true);
    expect(res.data.message).toBe("User registered successfully");
    expect(res.data.data).toMatchObject({
      username: user.username,
      email: user.email,
    });
    expect(res.data.data).toHaveProperty("id");
    expect(res.data.data).not.toHaveProperty("password");
  });

  test("should reject a duplicate email", async () => {
    const res = await post("/auth/register", { ...user, username: `other_${id}` });
    expect(res.status).toBe(409);
  });

  test("should reject a duplicate username", async () => {
    const res = await post("/auth/register", { ...user, email: `other_${id}@example.com` });
    expect(res.status).toBe(409);
  });

    test.each([
    ["short username", { username: "ab" }],
    ["long username", { username: "a".repeat(31) }],
    ["invalid email", { email: "not-an-email" }],
    ["missing password", { password: undefined }],
    ["7-character password", { password: "Aa1@aaa" }],
    ["129-character password", { password: "Aa1@" + "a".repeat(125) }],
    ["password without uppercase", { password: "password@123" }],
    ["password without lowercase", { password: "PASSWORD@123" }],
    ["password without number", { password: "Password@abc" }],
    ["password without special character", { password: "Password123" }],
  ])("should reject %s", async (_name, override) => {
    const res = await post("/auth/register", { ...user, ...override });
    expect(res.status).toBe(400);
  });

  // Boundaries that must be accepted
  test.each([
    ["8", "Aa1@aaaa"],
    ["128", "Aa1@" + "a".repeat(124)],
  ])("should accept a %s-character password", async (length, password) => {
    const data = {
      username: `pw${length}_${id}`,
      email: `pw${length}_${id}@example.com`,
      password,
    };

    const res = await post("/auth/register", data);
    expect(res.status).toBe(201);

    await removeUser(data, res.data.data.id); // clean up
  });
});

describe("Auth: Login", () => {
  test("should login and set a session cookie", async () => {
    const res = await post("/auth/login", credentials);

    expect(res.status).toBe(200);
    expect(res.data.message).toBe("Login successful");
    expect(res.data.data.email).toBe(user.email);
    expect(res.data.data).not.toHaveProperty("password");

    const cookie = getSessionCookie(res);
    expect(cookie).toBeDefined();
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(cookie).toMatch(/Expires=/i);
  });

  test("should accept an email with capitals and spaces", async () => {
    const res = await post("/auth/login", {
      ...credentials,
      email: `  ${user.email.toUpperCase()}  `,
    });
    expect(res.status).toBe(200);
  });

  test.each([
    ["wrong password", { password: "WrongPassword@1" }],
    ["unknown email", { email: `nobody_${id}@example.com` }],
  ])("should reject %s", async (_name, override) => {
    const res = await post("/auth/login", { ...credentials, ...override });
    expect(res.status).toBe(401);
    expect(getSessionCookie(res)).toBeUndefined();
  });

  test.each([
    ["invalid email", { email: "bad" }],
    ["empty password", { password: "" }],
  ])("should fail validation for %s", async (_name, override) => {
    const res = await post("/auth/login", { ...credentials, ...override });
    expect(res.status).toBe(400);
  });
});

describe("Auth: Logout", () => {
  let cookie;

  beforeAll(async () => {
    const res = await post("/auth/login", credentials);
    cookie = getSessionCookie(res)?.split(";")[0];
  });

  test("should reject logout without a cookie", async () => {
    const res = await post("/auth/logout");
    expect(res.status).toBe(401);
  });

  test("should reject a fake session token", async () => {
    const res = await post("/auth/logout", {}, { Cookie: "session=fake-token" });
    expect(res.status).toBe(401);
  });

  test("should logout and clear the cookie", async () => {
    const res = await post("/auth/logout", {}, await getCsrfHeaders(cookie));

    expect(res.status).toBe(200);
    expect(res.data.message).toBe("Logout successful");
    expect(getSessionCookie(res)).toMatch(/^session=;/);
  });

  test("should reject the old session after logout", async () => {
    const res = await post("/auth/logout", {}, { Cookie: cookie });
    expect(res.status).toBe(401);
  });
});