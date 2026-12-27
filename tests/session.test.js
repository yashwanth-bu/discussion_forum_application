import API from "./_config.js";

// Don't throw on 4xx/5xx, so failure cases can be checked
const anyStatus = () => true;

const LAPTOP_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const PHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

const createUserData = (prefix) => {
  const id = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  return {
    username: `${prefix}_${id}`,
    email: `${prefix}_${id}@example.com`,
    password: "TestPassword123",
  };
};

// Request config carrying a session cookie
const auth = (cookie) => ({
  headers: { Cookie: cookie },
  validateStatus: anyStatus,
});

const login = async (user, userAgent = LAPTOP_UA) => {
  const response = await API.post(
    "/auth/login",
    { email: user.email, password: user.password },
    { headers: { "User-Agent": userAgent } }
  );

  return response.headers["set-cookie"]
    ?.find((c) => c.startsWith("session="))
    ?.split(";")[0];
};

const listSessions = (cookie) => API.get("/users/me/sessions", auth(cookie));

const findByOs = (sessions, os) =>
  sessions.find((s) => s.deviceInfo?.os === os);

// Register, log in, and delete the account (cascades to its sessions)
const register = async (user) => {
  const response = await API.post("/auth/register", user);
  return response.data.data.id;
};

const removeUser = async (user, userId) => {
  const cookie = await login(user);
  await API.delete(`/users/${userId}`, auth(cookie));
};

describe("Session API Tests", () => {
  const userData = createUserData("session");
  let userId;
  let laptopCookie;
  let phoneCookie;

  beforeAll(async () => {
    userId = await register(userData);
    laptopCookie = await login(userData, LAPTOP_UA);
    phoneCookie = await login(userData, PHONE_UA);
  });

  afterAll(async () => {
    await removeUser(userData, userId);
  });

  // 1. List sessions
  test("should list sessions with device details", async () => {
    const response = await listSessions(laptopCookie);

    expect(response.status).toBe(200);

    const sessions = response.data.data;
    expect(findByOs(sessions, "Windows")?.deviceInfo.browser).toBe("Chrome");
    expect(findByOs(sessions, "iOS")?.deviceInfo.deviceType).toBe("mobile");

    sessions.forEach((session) => {
      expect(session).not.toHaveProperty("tokenHash");
      expect(session).not.toHaveProperty("userId");
    });
  });

  test("should not allow session requests without a cookie", async () => {
    const config = { validateStatus: anyStatus };

    const responses = await Promise.all([
      API.get("/users/me/sessions", config),
      API.delete("/users/me/sessions/others", config),
      API.delete("/users/me/sessions", config),
    ]);

    responses.forEach((response) => expect(response.status).toBe(401));
  });

  // 2. Revoke one session
  test("should revoke the phone session", async () => {
    const list = await listSessions(laptopCookie);
    const phone = findByOs(list.data.data, "iOS");

    const response = await API.delete(
      `/users/me/sessions/${phone.id}`,
      auth(laptopCookie)
    );

    expect(response.status).toBe(200);
    expect(response.data.data.id).toBe(phone.id);
    expect(response.data.message).toContain("iOS");

    expect((await listSessions(phoneCookie)).status).toBe(401);
    expect((await listSessions(laptopCookie)).status).toBe(200);
  });

  test("should return 404 for a session that does not exist", async () => {
    const response = await API.delete(
      "/users/me/sessions/00000000-0000-0000-0000-000000000000",
      auth(laptopCookie)
    );

    expect(response.status).toBe(404);
  });

  test("should not revoke another user's session", async () => {
    const otherData = createUserData("other");
    const otherId = await register(otherData);
    const otherCookie = await login(otherData);

    try {
      const list = await listSessions(otherCookie);
      const otherSessionId = list.data.data[0].id;

      const response = await API.delete(
        `/users/me/sessions/${otherSessionId}`,
        auth(laptopCookie)
      );

      expect(response.status).toBe(404);
      expect((await listSessions(otherCookie)).status).toBe(200);
    } finally {
      await removeUser(otherData, otherId);
    }
  });

  // 3. Revoke other sessions
  test("should revoke all other sessions but keep the current one", async () => {
    const secondPhone = await login(userData, PHONE_UA);

    const response = await API.delete(
      "/users/me/sessions/others",
      auth(laptopCookie)
    );

    expect(response.status).toBe(200);
    expect(response.data.data.count).toBeGreaterThanOrEqual(1);
    expect((await listSessions(secondPhone)).status).toBe(401);

    const list = await listSessions(laptopCookie);
    expect(list.status).toBe(200);
    expect(list.data.data).toHaveLength(1);
  });

  // 4. Revoke all sessions
  test("should revoke all sessions and clear the cookie", async () => {
    const secondPhone = await login(userData, PHONE_UA);

    const response = await API.delete(
      "/users/me/sessions",
      auth(laptopCookie)
    );

    expect(response.status).toBe(200);
    expect(response.data.data.count).toBe(2);
    expect(
      response.headers["set-cookie"]?.some((c) => c.startsWith("session=;"))
    ).toBe(true);

    expect((await listSessions(laptopCookie)).status).toBe(401);
    expect((await listSessions(secondPhone)).status).toBe(401);
  });
});