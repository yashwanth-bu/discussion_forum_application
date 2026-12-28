import API from "./_config.js";
import { createAuthenticatedUser } from "./security.test.utils.js";

describe("XSS Security Tests", () => {
  let user;
  const updateBio = (bio) =>
    API.patch("/users/me/profile", { bio }, user.config);

  beforeAll(async () => {
    user = await createAuthenticatedUser();
  });

  afterAll(async () => {
    await user?.remove();
  });

  test.each([
    ["script tag", '<script>alert("XSS")</script>'],
    ["event handler", '<img src="x" onerror="alert(1)">'],
  ])("should store a %s as plain data", async (_name, payload) => {
    const res = await updateBio(payload);
    if (res.status !== 200) console.log(res.status, res.headers, res.data);

    expect(res.status).toBe(200);
    expect(res.data.data.bio).toBe(payload);
  });

  test("should reject an excessively long bio", async () => {
    const res = await updateBio("A".repeat(10000));
    expect(res.status).toBe(400);
  });
});