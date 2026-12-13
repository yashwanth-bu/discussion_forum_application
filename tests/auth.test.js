import API from './_config.js';

// Return every response instead of throwing on 4xx/5xx
const post = (url, body, headers = {}) =>
    API.post(url, body, { headers, validateStatus: () => true });

// Unique user for each run (username must be 3-30 characters)
const id = Date.now();
const user = {
    username: `test_${id}`,
    email: `test_${id}@example.com`,
    password: "Password@123",
};
const credentials = { email: user.email, password: user.password };

// Axios in Node does not store cookies, so we pass them by hand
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
        ["short password", { password: "1234567" }],
        ["long password", { password: "a".repeat(129) }],
        ["missing password", { password: undefined }],
    ])("should reject %s", async (_name, override) => {
        const res = await post("/auth/register", { ...user, ...override });
        expect(res.status).toBe(400);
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
        const res = await post("/auth/logout", {}, { Cookie: cookie });

        expect(res.status).toBe(200);
        expect(res.data.message).toBe("Logout successful");
        expect(getSessionCookie(res)).toMatch(/^session=;/);
    });

    test("should reject the old session after logout", async () => {
        const res = await post("/auth/logout", {}, { Cookie: cookie });
        expect(res.status).toBe(401);
    });
});