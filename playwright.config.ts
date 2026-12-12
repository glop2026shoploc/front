import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
    testDir: "./e2e/specs",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: [["html", { open: "never" }]],
    use: {
        baseURL: "http://localhost:3000",
        trace: "on-first-retry",
    },
    projects: [
        { name: "chromium", use: { ...devices["Desktop Chrome"] } },
        { name: "firefox", use: { ...devices["Desktop Firefox"] } },
        { name: "webkit", use: { ...devices["Desktop Safari"] } },
    ],
    webServer: [
        {
            command: "node e2e/mocks/catalogue-server.js",
            url: "http://localhost:4100/api/catalogue/test",
            reuseExistingServer: !process.env.CI,
        },
        {
            command: "node e2e/mocks/users-server.js",
            url: "http://localhost:4101/",
            reuseExistingServer: !process.env.CI,
        },
        {
            command: "node e2e/mocks/commande-server.js",
            url: "http://localhost:4102/",
            reuseExistingServer: !process.env.CI,
        },
        {
            command: "node e2e/mocks/fidelity-server.js",
            url: "http://localhost:4103/",
            reuseExistingServer: !process.env.CI,
        },
        {
            command: process.env.CI ? "npm run build && npm run start" : "npm run dev",
            url: "http://localhost:3000",
            reuseExistingServer: !process.env.CI,
            env: {
                CATALOGUE_API_URL: "http://localhost:4100/api/catalogue",
                USERS_API_URL: "http://localhost:4101/api/users",
                COMMANDE_API_URL: "http://localhost:4102/api/commande",
                FIDELITY_API_URL: "http://localhost:4103/api/fidelity",
            },
        },
    ],
});