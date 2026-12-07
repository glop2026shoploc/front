import type { Locator, Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

export class WalletPage {
    readonly balance: Locator;
    readonly amountInput: Locator;
    readonly rechargeButton: Locator;
    readonly clientsOnlyAlert: Locator;

    constructor(readonly page: Page) {
        this.balance = page.getByTestId("wallet-balance");
        this.amountInput = page.getByLabel("Montant à ajouter (€)");
        this.rechargeButton = page.getByRole("button", { name: "Recharger" });
        this.clientsOnlyAlert = page.getByText("Page réservée aux clients");
    }

    async goto() {
        await this.page.goto("/portefeuille");
    }

    /** Un clientId différent à chaque test : le mock garde un portefeuille par token. */
    async loginAsClient() {
        await this.login({ role: "CLIENT", clientId: randomUUID() });
    }

    async loginAsMerchant() {
        await this.login({ role: "MERCHANT" });
    }

    async recharge(amount: string, card = { holder: "Julie Martin", number: "4970 1012 3456 7890", expiry: "12/30", cvc: "123" }) {
        // Attendre l'hydratation React : remplir un input contrôlé avant fait perdre la valeur (vu sur WebKit)
        await this.page.waitForFunction(() => {
            const input = document.getElementById("amount");
            return !!input && Object.keys(input).some((key) => key.startsWith("__reactFiber"));
        });
        await this.amountInput.fill(amount);
        await this.page.getByLabel("Titulaire de la carte").fill(card.holder);
        await this.page.getByLabel("Numéro de carte").fill(card.number);
        await this.page.getByLabel("Date d’expiration").fill(card.expiry);
        await this.page.getByLabel("Cryptogramme").fill(card.cvc);
        await this.rechargeButton.click();
    }

    private async login(claims: { role: string; clientId?: string }) {
        const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
        await this.page.context().addCookies([
            { name: "token", value: `header.${payload}.signature`, url: "http://localhost:3000" },
        ]);
    }
}
