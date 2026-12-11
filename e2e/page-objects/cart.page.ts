import type { Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

export const SHOP_ID = "00000000-0000-0000-0000-00000000000c";
export const CAFE_ID = "00000000-0000-0000-0000-0000000000p1";
export const OTHER_SHOP_ID = "00000000-0000-0000-0000-0000000000ff";
export const BAGUETTE_OTHER_SHOP_ID = "00000000-0000-0000-0000-0000000000p3";
const COMMANDE_MOCK = "http://localhost:4102";

export class CartPage {
    /** Token propre à chaque test : le mock commande garde un panier par token. */
    readonly token = `header.${Buffer.from(JSON.stringify({ role: "CLIENT", nonce: randomUUID() })).toString("base64url")}.signature`;

    constructor(readonly page: Page) {}

    async loginAsClient() {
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
            headers: { Authorization: `Bearer ${this.token}` },
            data: { shopId, productId, quantity },
        });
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
}
