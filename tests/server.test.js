import API from './_config.js';

describe("Server Startup Test", () => {

    test ("should return status OK", async () => {
        const response = await API.get("/health");
        expect(response.status).toBe(200);
        expect(response.data).toEqual({
            success: true,
            status: "OK",
            message: "Server is running.",
        });
        console.log("Server Startup Test Passed: Status OK returned from /api/health endpoint")
    });
})