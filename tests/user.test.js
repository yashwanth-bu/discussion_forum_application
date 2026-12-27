import API from "./_config.js";

// Don't throw on 4xx/5xx, so failure cases can be checked
const anyStatus = () => true;

describe("User API Tests", () => {
  let userId;
  let authConfig; // request config carrying the session cookie

  const userData = {
    username: `testuser_${Date.now()}`,
    email: `test_${Date.now()}@example.com`,
    password: "TestPassword123",
  };

  const profileData = {
    displayName: "Profile-User-Name",
    bio: "Profile-User-Bio",
    githubUrl: "https://github.com/profile-user",
    country: "India"
  }

  // 1. Register User
  test("should register a new user", async () => {
    const response = await API.post("/auth/register", userData);

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(response.data.data.id).toBeDefined();

    userId = response.data.data.id;

    console.log("Register User Test Passed");
  });

  // Log in to get a session for Read and Update
  test("should log in as the new user", async () => {
    const response = await API.post("/auth/login", {
      email: userData.email,
      password: userData.password,
    });

    expect(response.status).toBe(200);

    const cookie = response.headers["set-cookie"]
      ?.find((c) => c.startsWith("session="))
      ?.split(";")[0];
    expect(cookie).toBeDefined();

    authConfig = { headers: { Cookie: cookie } };
    console.log("Login Test Passed");
  });

  // 2. Get User By ID
  test("should retrieve user by ID", async () => {
    const response = await API.get(`/users/${userId}`, authConfig);

    expect(response.status).toBe(200);
    expect(response.data.data.id).toBe(userId);
    expect(response.data.data.username).toBe(userData.username);
    expect(response.data.data).not.toHaveProperty("password");

    console.log("Get User Test Passed");
  });

  test("should not retrieve user without a session", async () => {
    const response = await API.get(`/users/${userId}`, { validateStatus: anyStatus });
    expect(response.status).toBe(401);
  });

  // 3. Update User
  test("should update user details", async () => {
    const updatedData = {
      username: `updated_${Date.now()}`,
    };

    const response = await API.patch(`/users/${userId}`, updatedData, authConfig);

    expect(response.status).toBe(200);
    expect(response.data.data.username).toBe(updatedData.username);
    expect(response.data.data).not.toHaveProperty("password");

    console.log("Update User Test Passed");
  });

  test("should not update user without a session", async () => {
    const response = await API.patch(
      `/users/${userId}`,
      { username: `hacker_${Date.now()}` },
      { validateStatus: anyStatus }
    );
    expect(response.status).toBe(401);
  });

  test("should not allow access to another user's account", async () => {
    const otherData = {
      username: `other_${Date.now()}`,
      email: `other_${Date.now()}@example.com`,
      password: "TestPassword123",
    };
    const other = await API.post("/auth/register", otherData);
    const otherId = other.data.data.id;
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
      // Clean up: only the owner can delete the account
      const login = await API.post("/auth/login", {
        email: otherData.email,
        password: otherData.password,
      });
      const cookie = login.headers["set-cookie"]
        ?.find((c) => c.startsWith("session="))
        ?.split(";")[0];
      await API.delete(`/users/${otherId}`, {
        headers: { Cookie: cookie },
        validateStatus: anyStatus,
      });
    }
  });

  // Update User Profile
  test("should update user profile", async () => {
    const response = await API.patch(
      "/users/me/profile",
      profileData,
      authConfig
    );

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);

    expect(response.data.data.displayName).toBe(profileData.displayName);
    expect(response.data.data.bio).toBe(profileData.bio);
    expect(response.data.data.githubUrl).toBe(profileData.githubUrl);
    expect(response.data.data.country).toBe(profileData.country);

    // Sensitive/unnecessary fields should not be returned
    expect(response.data.data).not.toHaveProperty("userId");

    console.log("Update Profile Test Passed");
  });

  test("should not update profile without a session", async () => {
    const response = await API.patch(
      "/users/me/profile",
      profileData,
      { validateStatus: anyStatus }
    );

    expect(response.status).toBe(401);

    console.log("Unauthenticated Profile Update Test Passed");
  });

  test("should reject invalid profile data", async () => {
    const response = await API.patch(
      "/users/me/profile",
      {
        githubUrl: "not-a-valid-url",
      },
      {
        ...authConfig,
        validateStatus: anyStatus,
      }
    );

    expect(response.status).toBe(400);

    console.log("Invalid Profile Data Test Passed");
  });

  test("should not delete user without a session", async () => {
    const response = await API.delete(`/users/${userId}`, { validateStatus: anyStatus });
    expect(response.status).toBe(401);
  });

  // 4. Delete User
  test("should delete user", async () => {
    const response = await API.delete(`/users/${userId}`, authConfig);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);

    console.log("Delete User Test Passed");
  });
});