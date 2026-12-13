import API from "./_config.js";

describe("User API Tests", () => {
  let userId;

  const userData = {
    username: `testuser_${Date.now()}`,
    email: `test_${Date.now()}@example.com`,
    password: "TestPassword123",
  };

  // 1. Create User
  test("should create a new user", async () => {
    const response = await API.post("/users", userData);

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(response.data.data.id).toBeDefined();

    userId = response.data.data.id;

    console.log("Create User Test Passed");
  });

  // 2. Get User By ID
  test("should retrieve user by ID", async () => {
    const response = await API.get(`/users/${userId}`);

    expect(response.status).toBe(200);
    expect(response.data.data.id).toBe(userId);
    expect(response.data.data.username).toBe(userData.username);

    console.log("Get User Test Passed");
  });

  // 3. Update User
  test("should update user details", async () => {
    const updatedData = {
      username: "updated_testuser",
    };

    const response = await API.patch(
      `/users/${userId}`,
      updatedData
    );

    expect(response.status).toBe(200);
    expect(response.data.data.username).toBe(updatedData.username);

    console.log("Update User Test Passed");
  });

  // 4. Delete User
  test("should delete user", async () => {
    const response = await API.delete(`/users/${userId}`);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);

    console.log("Delete User Test Passed");
  });
});