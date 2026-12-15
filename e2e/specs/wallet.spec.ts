import { test, expect } from "../fixtures";

test("renvoie vers la connexion quand personne n'est connecté", async ({ walletPage }) => {
    await walletPage.goto();

    await expect(walletPage.page).toHaveURL(/\/signin$/);
});

test("réserve le portefeuille aux clients", async ({ walletPage }) => {
    await walletPage.loginAsMerchant();
    await walletPage.goto();

    await expect(walletPage.clientsOnlyAlert).toBeVisible();
});

test("recharge le portefeuille et affiche le nouveau solde", async ({ walletPage }) => {
    await walletPage.loginAsClient();
    await walletPage.goto();
    await expect(walletPage.balance).toHaveText("0,00 €");

    await walletPage.recharge("20,50");

    await expect(walletPage.page.getByText("Recharge effectuée")).toBeVisible();
    await expect(walletPage.balance).toHaveText("20,50 €");
});

test("refuse une recharge qui dépasse le plafond de 200 €", async ({ walletPage }) => {
    await walletPage.loginAsClient();
    await walletPage.goto();

    await walletPage.recharge("250");

    await expect(walletPage.page.getByText("Le solde ne peut pas dépasser 200,00 €")).toBeVisible();
    await expect(walletPage.balance).toHaveText("0,00 €");
});

test("refuse une carte expirée", async ({ walletPage }) => {
    await walletPage.loginAsClient();
    await walletPage.goto();

    await walletPage.recharge("20", { holder: "Julie Martin", number: "4970101234567890", expiry: "01/20", cvc: "123" });

    await expect(walletPage.page.getByText("La carte est expirée.")).toBeVisible();
    await expect(walletPage.balance).toHaveText("0,00 €");
});
