import type { Page } from "@playwright/test";

export class AdminShopsPage {
    constructor(readonly page: Page) {}

    async goto() {
        await this.page.goto("/admin");
    }

    /** Simule un administrateur connecté (même principe que ShopsPage). */
    async loginAsAdmin() {
        const payload = Buffer.from(JSON.stringify({ role: "ADMIN" })).toString("base64url");
        await this.page.context().addCookies([
            { name: "token", value: `header.${payload}.signature`, url: "http://localhost:3000" },
        ]);
    }

    async signIn(email: string, password: string) {
        await this.page.goto("/admin/signin");
        await this.page.getByLabel("Adresse e-mail").fill(email);
        await this.page.getByLabel("Mot de passe", { exact: true }).fill(password);
        await this.page.getByRole("button", { name: "Se connecter" }).click();
    }

    shopCard(name: string) {
        return this.page.locator('[data-slot="card"]').filter({ hasText: name });
    }

    async accept(name: string) {
        await this.shopCard(name).getByRole("button", { name: "Accepter" }).click();
    }
}
