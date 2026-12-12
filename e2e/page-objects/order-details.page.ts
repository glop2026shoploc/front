import type { Locator, Page } from "@playwright/test";
import { loginAs } from "../helpers/session";

export class OrderDetailsPage {
    readonly steps: Locator;
    readonly currentStep: Locator;
    readonly lines: Locator;
    readonly total: Locator;

    constructor(readonly page: Page) {
        this.steps = page.getByTestId("order-step");
        this.currentStep = page.locator('[data-testid="order-step"][aria-current="step"]');
        this.lines = page.getByTestId("order-line");
        this.total = page.getByTestId("order-total");
    }

    async goto(orderId: string) {
        await this.page.goto(`/my-orders/${orderId}`);
    }

    async loginAsClient(clientId: string) {
        await loginAs(this.page, { role: "CLIENT", sub: clientId });
    }

    async loginAsMerchant() {
        await loginAs(this.page, { role: "MERCHANT" });
    }
}
