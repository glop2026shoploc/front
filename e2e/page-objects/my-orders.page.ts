import type { Locator, Page } from "@playwright/test";
import { loginAs } from "../helpers/session";

// Mêmes ids que e2e/mocks/commande-server.js
export const CLIENT_AVEC_COMMANDES = "00000000-0000-0000-0000-0000000000c1";
export const CLIENT_SANS_COMMANDE = "00000000-0000-0000-0000-0000000000c2";
export const CLIENT_EN_ERREUR = "00000000-0000-0000-0000-0000000000c3";

export class MyOrdersPage {
    readonly orders: Locator;
    readonly clientsOnlyAlert: Locator;

    constructor(readonly page: Page) {
        this.orders = page.getByTestId("order-list-item");
        this.clientsOnlyAlert = page.getByText("Page réservée aux clients");
    }

    async goto() {
        await this.page.goto("/my-orders");
    }

    async loginAsClient(clientId: string) {
        await loginAs(this.page, { role: "CLIENT", sub: clientId });
    }

    async loginAsMerchant() {
        await loginAs(this.page, { role: "MERCHANT" });
    }

    /** Commandes d'une section, ex. « En cours » (le titre affiché est « En cours (2) »). */
    ordersIn(sectionTitle: string) {
        return this.page
            .getByRole("region", { name: new RegExp(`^${sectionTitle} \\(`) })
            .getByTestId("order-list-item");
    }

    /** Commande repérée par son numéro (pickup code). */
    order(pickupCode: string) {
        return this.orders.filter({ hasText: `#${pickupCode}` });
    }
}
