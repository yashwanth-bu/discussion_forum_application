import API from "./_config.js";

export const PASSWORD = "Password@123";
export const anyStatus = () => true;

export const getCookie = (response, name) =>
  response.headers["set-cookie"]
    ?.find((c) => c.startsWith(`${name}=`))
    ?.split(";")[0];

export const getCsrfHeaders = async (sessionCookie) => {
  const response = await API.get("/auth/csrf-token", {
    headers: { Cookie: sessionCookie },
  });
  const csrfCookie = getCookie(response, "csrf-token");
  expect(csrfCookie).toBeDefined();

  return {
    Cookie: `${sessionCookie}; ${csrfCookie}`,
    "X-CSRF-Token": response.data.data.csrfToken,
  };
};

export const csrfConfig = async (sessionCookie) => ({
  headers: await getCsrfHeaders(sessionCookie),
  validateStatus: anyStatus,
});

export const createUserData = (prefix) => {
  const id = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  return {
    username: `${prefix}_${id}`,
    email: `${prefix}_${id}@example.com`,
    password: PASSWORD,
  };
};

export const register = async (user) => {
  const response = await API.post("/auth/register", user);
  return response.data.data.id;
};

export const login = async (user, userAgent = "jest") => {
  const response = await API.post(
    "/auth/login",
    { email: user.email, password: user.password },
    { headers: { "User-Agent": userAgent } }
  );
  return getCookie(response, "session");
};

export const removeUser = async (user, userId) => {
  const cookie = await login(user);
  await API.delete(`/users/${userId}`, await csrfConfig(cookie));
};

export const createAuthenticatedUser = async () => {
  const user = createUserData("sec");
  const userId = await register(user);
  const sessionCookie = await login(user);

  return {
    sessionCookie,
    config: await csrfConfig(sessionCookie),
    remove: () => removeUser(user, userId),
  };
};