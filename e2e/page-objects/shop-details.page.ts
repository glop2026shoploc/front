import type { Page } from "@playwright/test";

export class ShopDetailsPage {
    constructor(private readonly page: Page) {}

    /** La fiche commerçant exige une session : simule un client connecté. */
    async loginAsClient() {
        const payload = Buffer.from(JSON.stringify({ role: "CLIENT" })).toString("base64url");
        await this.page.context().addCookies([
            { name: "token", value: `header.${payload}.signature`, url: "http://localhost:3000" },
        ]);
    }

    async goto(shopId: string) {
        await this.page.goto(`/commercants/${shopId}`);
    }

    text(value: string) {
        return this.page.getByText(value, { exact: true });
    }

    row(name: string) {
        return this.page.getByRole("row").filter({ hasText: name });
    }

    productCard(name: string) {
        return this.page.getByTestId("product-card").filter({ hasText: name });
    }

    openStatus() {
        return this.page.locator('[data-slot="card-title"]', { hasText: "Horaires" }).locator('[data-slot="badge"]');
    }
}
