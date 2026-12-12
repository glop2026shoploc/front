import type { Locator, Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

export const SHOP_ID = "00000000-0000-0000-0000-00000000000c";
export const CAFE_ID = "00000000-0000-0000-0000-0000000000p1";
/** Cookie : seul article du commerçant sans prix en points. */
export const COOKIE_ID = "00000000-0000-0000-0000-0000000000p4";
export const OTHER_SHOP_ID = "00000000-0000-0000-0000-0000000000ff";
export const BAGUETTE_OTHER_SHOP_ID = "00000000-0000-0000-0000-0000000000p3";

// Mêmes ids que e2e/mocks/fidelity-server.js
export const CLIENT_150_POINTS = "00000000-0000-0000-0000-0000000000f1";
export const CLIENT_SANS_COMPTE_FIDELITE = "00000000-0000-0000-0000-0000000000f2";
export const CLIENT_FIDELITY_EN_ERREUR = "00000000-0000-0000-0000-0000000000f3";

const COMMANDE_MOCK = "http://localhost:4102";

export class CartPage {
    readonly payButton: Locator;
    readonly walletOption: Locator;
    readonly pointsOption: Locator;

    /** Nonce propre à chaque test : le mock commande garde un panier et un portefeuille par token. */
    private readonly claims: Record<string, string> = { role: "CLIENT", nonce: randomUUID() };

    constructor(readonly page: Page) {
        this.payButton = page.getByRole("button", { name: /^Payer/ });
        this.walletOption = this.paymentOption(/^mon portefeuille/);
        this.pointsOption = this.paymentOption(/^mes points de fidélité/);
    }

    get token() {
        return `header.${Buffer.from(JSON.stringify(this.claims)).toString("base64url")}.signature`;
    }

    /** clientId : compte fidélité lu par le mock fidelity (sans clientId, pas de compte). */
    async loginAsClient(clientId?: string) {
        if (clientId) this.claims.clientId = clientId;
        await this.page.context().addCookies([{ name: "token", value: this.token, url: "http://localhost:3000" }]);
    }

    async goto() {
        await this.page.goto("/panier");
    }

    async gotoShop() {
        await this.page.goto(`/commercants/${SHOP_ID}`);
    }

    /** Remplit le panier directement via l'API (simule une visite précédente). */
    async addThroughApi(shopId: string, productId: string, quantity = 1) {
        await this.page.request.post(`${COMMANDE_MOCK}/api/commande/cart/items`, {
            headers: this.authorization(),
            data: { shopId, productId, quantity },
        });
    }

    async rechargeWalletThroughApi(amount: number) {
        await this.page.request.post(`${COMMANDE_MOCK}/api/commande/wallet/recharge`, {
            headers: this.authorization(),
            data: { amount },
        });
    }

    async walletBalanceThroughApi(): Promise<number> {
        const response = await this.page.request.get(`${COMMANDE_MOCK}/api/commande/wallet`, { headers: this.authorization() });
        return (await response.json()).balance;
    }

    /** Modes de paiement des lignes de la dernière commande passée. */
    async lastOrderPaymentModesThroughApi(): Promise<string[]> {
        const response = await this.page.request.get(`${COMMANDE_MOCK}/api/commande/orders`, { headers: this.authorization() });
        const orders: { lines: { paymentMode: string }[] }[] = await response.json();
        return orders.at(-1)?.lines.map((line) => line.paymentMode) ?? [];
    }

    items() {
        return this.page.getByTestId("cart-item");
    }

    item(name: string) {
        return this.items().filter({ hasText: name });
    }

    total() {
        return this.page.getByTestId("cart-total");
    }

    radio(option: Locator) {
        return option.getByRole("radio");
    }

    async pay() {
        // Attendre l'hydratation React : un clic avant n'appelle pas la Server Action
        await this.payButton.evaluate((button) =>
            new Promise<void>((resolve) => {
                const check = () =>
                    Object.keys(button).some((key) => key.startsWith("__reactProps")) ? resolve() : setTimeout(check, 50);
                check();
            })
        );
        await this.payButton.click();
    }

    private paymentOption(name: RegExp) {
        return this.page.locator("label").filter({ has: this.page.getByRole("radio", { name }) });
    }

    private authorization() {
        return { Authorization: `Bearer ${this.token}` };
    }
}
