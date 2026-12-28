import API from "./_config.js";
import {
  anyStatus, createUserData, register, login,
  removeUser, csrfConfig,
} from "./security.test.utils.js";

const LAPTOP_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const PHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

const auth = (cookie) => ({
  headers: { Cookie: cookie },
  validateStatus: anyStatus,
});

const listSessions = (cookie) => API.get("/users/me/sessions", auth(cookie));

const revoke = async (path, cookie) =>
  API.delete(`/users/me/sessions${path}`, await csrfConfig(cookie));

const findByOs = (sessions, os) =>
  sessions.find((s) => s.deviceInfo?.os === os);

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

  test("should revoke the phone session", async () => {
    const list = await listSessions(laptopCookie);
    const phone = findByOs(list.data.data, "iOS");
    const response = await revoke(`/${phone.id}`, laptopCookie);

    expect(response.status).toBe(200);
    expect(response.data.data.id).toBe(phone.id);
    expect(response.data.message).toContain("iOS");
    expect((await listSessions(phoneCookie)).status).toBe(401);
    expect((await listSessions(laptopCookie)).status).toBe(200);
  });

  test("should return 404 for a session that does not exist", async () => {
    const response = await revoke("/00000000-0000-0000-0000-000000000000", laptopCookie);
    expect(response.status).toBe(404);
  });

  test("should not revoke another user's session", async () => {
    const otherData = createUserData("other");
    const otherId = await register(otherData);
    const otherCookie = await login(otherData);

    try {
      const list = await listSessions(otherCookie);
      const response = await revoke(`/${list.data.data[0].id}`, laptopCookie);

      expect(response.status).toBe(404);
      expect((await listSessions(otherCookie)).status).toBe(200);
    } finally {
      await removeUser(otherData, otherId);
    }
  });

  test("should revoke all other sessions but keep the current one", async () => {
    const secondPhone = await login(userData, PHONE_UA);
    const response = await revoke("/others", laptopCookie);

    expect(response.status).toBe(200);
    expect(response.data.data.count).toBeGreaterThanOrEqual(1);
    expect((await listSessions(secondPhone)).status).toBe(401);

    const list = await listSessions(laptopCookie);
    expect(list.status).toBe(200);
    expect(list.data.data).toHaveLength(1);
  });

  test("should revoke all sessions and clear the cookie", async () => {
    const secondPhone = await login(userData, PHONE_UA);
    const response = await revoke("", laptopCookie);

    expect(response.status).toBe(200);
    expect(response.data.data.count).toBe(2);
    expect(
      response.headers["set-cookie"]?.some((c) => c.startsWith("session=;"))
    ).toBe(true);
    expect((await listSessions(laptopCookie)).status).toBe(401);
    expect((await listSessions(secondPhone)).status).toBe(401);
  });
});