import API from "./_config.js";
import {
  anyStatus, createUserData, register, login,
  removeUser, getCsrfHeaders,
} from "./security.test.utils.js";

describe("User API Tests", () => {
  let userId;
  let authConfig;
  const userData = createUserData("user");
  const noSession = { validateStatus: anyStatus };

  const profileData = {
    displayName: "Profile-User-Name",
    bio: "Profile-User-Bio",
    githubUrl: "https://github.com/profile-user",
    country: "India",
  };

  test("should register a new user", async () => {
    const response = await API.post("/auth/register", userData);

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(response.data.data.id).toBeDefined();
    userId = response.data.data.id;
  });

  test("should log in as the new user", async () => {
    const cookie = await login(userData);
    expect(cookie).toBeDefined();
    authConfig = { headers: await getCsrfHeaders(cookie) };
  });

  test("should retrieve user by ID", async () => {
    const response = await API.get(`/users/${userId}`, authConfig);

    expect(response.status).toBe(200);
    expect(response.data.data.id).toBe(userId);
    expect(response.data.data.username).toBe(userData.username);
    expect(response.data.data).not.toHaveProperty("password");
  });

  test("should not retrieve user without a session", async () => {
    const response = await API.get(`/users/${userId}`, noSession);
    expect(response.status).toBe(401);
  });

  test("should update user details", async () => {
    const updatedData = { username: `updated_${Date.now()}` };
    const response = await API.patch(`/users/${userId}`, updatedData, authConfig);

    expect(response.status).toBe(200);
    expect(response.data.data.username).toBe(updatedData.username);
    expect(response.data.data).not.toHaveProperty("password");
  });

  test("should not update user without a session", async () => {
    const response = await API.patch(
      `/users/${userId}`,
      { username: `hacker_${Date.now()}` },
      noSession
    );
    expect(response.status).toBe(401);
  });

  test("should not allow access to another user's account", async () => {
    const otherData = createUserData("other");
    const otherId = await register(otherData);
    const config = { ...authConfig, validateStatus: anyStatus };

    try {
      const read = await API.get(`/users/${otherId}`, config);
      expect(read.status).toBe(403);

      const update = await API.patch(
        `/users/${otherId}`,
        { username: `stolen_${Date.now()}` },
        config
      );
      expect(update.status).toBe(403);

      const remove = await API.delete(`/users/${otherId}`, config);
      expect(remove.status).toBe(403);
    } finally {
      await removeUser(otherData, otherId);
    }
  });

  test("should update user profile", async () => {
    const response = await API.patch("/users/me/profile", profileData, authConfig);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.data).toMatchObject(profileData);
    expect(response.data.data).not.toHaveProperty("userId");
  });

  test("should not update profile without a session", async () => {
    const response = await API.patch("/users/me/profile", profileData, noSession);
    expect(response.status).toBe(401);
  });

  test("should reject invalid profile data", async () => {
    const response = await API.patch(
      "/users/me/profile",
      { githubUrl: "not-a-valid-url" },
      { ...authConfig, validateStatus: anyStatus }
    );
    expect(response.status).toBe(400);
  });

  test("should not delete user without a session", async () => {
    const response = await API.delete(`/users/${userId}`, noSession);
    expect(response.status).toBe(401);
  });

  test("should delete user", async () => {
    const response = await API.delete(`/users/${userId}`, authConfig);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
  });
});