import { test, expect } from "../fixtures";
import {
    CAFE_ID,
    CLIENT_150_POINTS,
    CLIENT_FIDELITY_EN_ERREUR,
    CLIENT_SANS_COMPTE_FIDELITE,
    COOKIE_ID,
    SHOP_ID,
} from "../page-objects/cart.page";

// Café allongé : 2,50 € ou 25 pts ; Cookie : 1,80 €, non payable en points.

test("affiche les deux moyens de paiement avec les soldes du client", async ({ cartPage }) => {
    await cartPage.loginAsClient(CLIENT_150_POINTS);
    await cartPage.rechargeWalletThroughApi(20);
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID, 2);

    await cartPage.goto();

    await expect(cartPage.radio(cartPage.walletOption)).toBeChecked();
    await expect(cartPage.walletOption).toContainText("5,00 €");
    await expect(cartPage.walletOption).toContainText("Solde : 20,00 €. Vous rapporte 5 points de fidélité.");
    await expect(cartPage.radio(cartPage.pointsOption)).toBeEnabled();
    await expect(cartPage.pointsOption).toContainText("50 pts");
    await expect(cartPage.pointsOption).toContainText("Solde : 150 pts. Payée en points, cette commande ne rapporte pas de points.");
    await expect(cartPage.payButton).toHaveText("Payer 5,00 €");
});

test("paie avec le portefeuille et retrouve la commande dans Mes commandes", async ({ cartPage, page }) => {
    await cartPage.loginAsClient(CLIENT_150_POINTS);
    await cartPage.rechargeWalletThroughApi(20);
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID, 2);
    await cartPage.goto();

    await cartPage.pay();

    await expect(page).toHaveURL(/\/my-orders\?paiement=ok&points=5$/);
    await expect(page.getByTestId("payment-confirmation")).toContainText("Vous avez gagné 5 points de fidélité.");
    await expect(page.getByTestId("order-list-item").filter({ hasText: "Café du Marché" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Panier", exact: true })).toBeVisible();
    expect(await cartPage.lastOrderPaymentModesThroughApi()).toEqual(["WALLET"]);
    expect(await cartPage.walletBalanceThroughApi()).toBe(15);
});

test("paie avec les points de fidélité sans toucher au portefeuille", async ({ cartPage, page }) => {
    await cartPage.loginAsClient(CLIENT_150_POINTS);
    await cartPage.rechargeWalletThroughApi(20);
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID, 2);
    await cartPage.goto();

    await cartPage.radio(cartPage.pointsOption).check();
    await expect(cartPage.payButton).toHaveText("Payer 50 pts");
    await cartPage.pay();

    await expect(page).toHaveURL(/\/my-orders\?paiement=ok&points=0$/);
    await expect(page.getByTestId("payment-confirmation")).toContainText("Votre commande a bien été enregistrée.");
    expect(await cartPage.lastOrderPaymentModesThroughApi()).toEqual(["POINTS"]);
    expect(await cartPage.walletBalanceThroughApi()).toBe(20);
});

test("signale sous l'article qu'il n'est pas payable en points et bloque ce moyen de paiement", async ({ cartPage }) => {
    await cartPage.loginAsClient(CLIENT_150_POINTS);
    await cartPage.rechargeWalletThroughApi(20);
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID);
    await cartPage.addThroughApi(SHOP_ID, COOKIE_ID);

    await cartPage.goto();

    await expect(cartPage.item("Cookie")).toContainText("Non payable en points");
    await expect(cartPage.item("Café allongé")).not.toContainText("Non payable en points");
    await expect(cartPage.radio(cartPage.pointsOption)).toBeDisabled();
    await expect(cartPage.pointsOption).toContainText("Un article de votre panier ne peut pas être payé en points.");
    await expect(cartPage.payButton).toBeEnabled();
});

test("refuse le paiement en points quand le solde est insuffisant", async ({ cartPage }) => {
    await cartPage.loginAsClient(CLIENT_150_POINTS);
    await cartPage.rechargeWalletThroughApi(20);
    // 7 cafés = 175 pts, pour 150 pts disponibles
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID, 7);

    await cartPage.goto();

    await expect(cartPage.radio(cartPage.pointsOption)).toBeDisabled();
    await expect(cartPage.pointsOption).toContainText("Solde insuffisant : vous avez 150 pts sur les 175 pts nécessaires.");
});

test("propose les points et la recharge quand le portefeuille ne suffit pas", async ({ cartPage, page }) => {
    await cartPage.loginAsClient(CLIENT_150_POINTS);
    await cartPage.rechargeWalletThroughApi(2);
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID, 2);

    await cartPage.goto();

    await expect(cartPage.radio(cartPage.walletOption)).toBeDisabled();
    await expect(cartPage.walletOption).toContainText("Solde insuffisant : vous avez 2,00 € sur les 5,00 € nécessaires.");
    await expect(cartPage.radio(cartPage.pointsOption)).toBeChecked();
    await expect(cartPage.payButton).toHaveText("Payer 50 pts");
    await expect(page.getByRole("link", { name: "Recharger mon portefeuille" })).toHaveAttribute("href", "/portefeuille");
});

test("ne permet pas de payer quand aucun moyen de paiement ne suffit", async ({ cartPage }) => {
    await cartPage.loginAsClient(CLIENT_150_POINTS);
    await cartPage.addThroughApi(SHOP_ID, COOKIE_ID);

    await cartPage.goto();

    await expect(cartPage.radio(cartPage.walletOption)).toBeDisabled();
    await expect(cartPage.radio(cartPage.pointsOption)).toBeDisabled();
    await expect(cartPage.payButton).toBeDisabled();
});

test("compte 0 point pour un client sans compte fidélité", async ({ cartPage }) => {
    await cartPage.loginAsClient(CLIENT_SANS_COMPTE_FIDELITE);
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID);

    await cartPage.goto();

    await expect(cartPage.pointsOption).toContainText("Solde insuffisant : vous avez 0 pts sur les 25 pts nécessaires.");
});

test("indique que le solde de points est indisponible quand fidelity ne répond pas", async ({ cartPage }) => {
    await cartPage.loginAsClient(CLIENT_FIDELITY_EN_ERREUR);
    await cartPage.rechargeWalletThroughApi(20);
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID);

    await cartPage.goto();

    await expect(cartPage.radio(cartPage.pointsOption)).toBeDisabled();
    await expect(cartPage.pointsOption).toContainText("Votre solde de points est indisponible pour le moment.");
    // Le portefeuille reste utilisable
    await expect(cartPage.radio(cartPage.walletOption)).toBeChecked();
    await expect(cartPage.payButton).toBeEnabled();
});

test("bloque le paiement tant qu'un article n'est plus disponible", async ({ cartPage }) => {
    await cartPage.loginAsClient(CLIENT_150_POINTS);
    await cartPage.rechargeWalletThroughApi(20);
    // Le mock a 40 cafés en stock : en demander 50 rend l'article indisponible
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID, 50);

    await cartPage.goto();

    await expect(cartPage.page.getByText("Retirez les articles indisponibles avant de payer.")).toBeVisible();
    await expect(cartPage.payButton).toBeDisabled();
});

test("affiche le refus du service commande et reste sur le panier", async ({ cartPage, page }) => {
    await cartPage.loginAsClient(CLIENT_150_POINTS);
    await cartPage.rechargeWalletThroughApi(10);
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID, 2);
    await cartPage.goto();
    // Le panier change ailleurs (autre onglet) : 6 cafés = 15 €, pour 10 € dans le portefeuille
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID, 4);

    await cartPage.pay();

    await expect(page.getByRole("alert").filter({ hasText: "Le solde de votre portefeuille est insuffisant." })).toBeVisible();
    await expect(page).toHaveURL(/\/panier$/);
});
