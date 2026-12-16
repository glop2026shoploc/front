import { test, expect } from "../fixtures";
import { BAGUETTE_OTHER_SHOP_ID, CAFE_ID, OTHER_SHOP_ID, SHOP_ID } from "../page-objects/cart.page";

test("ajoute un article depuis la fiche commerçant et met à jour le total", async ({ cartPage, page }) => {
    await cartPage.loginAsClient();
    await cartPage.gotoShop();

    await page.getByRole("button", { name: "Ajouter Café allongé au panier" }).click();
    // Le compteur vient d'un nouveau rendu serveur de l'en-tête : il peut tarder quand la suite tourne en parallèle
    await expect(page.getByRole("link", { name: "Panier (1)" })).toBeVisible({ timeout: 15_000 });

    await cartPage.goto();
    await expect(cartPage.item("Café allongé")).toBeVisible();
    await expect(cartPage.total()).toHaveText("2,50 €");

    await page.getByRole("button", { name: "Ajouter un Café allongé" }).click();
    await expect(cartPage.total()).toHaveText("5,00 €");
});

test("ne permet pas d'ajouter un article indisponible", async ({ cartPage, page }) => {
    await cartPage.loginAsClient();
    await cartPage.gotoShop();

    await expect(page.getByTestId("product-card").filter({ hasText: "Croissant" }).getByRole("button", { name: "Indisponible" })).toBeDisabled();
});

test("retire un article du panier", async ({ cartPage, page }) => {
    await cartPage.loginAsClient();
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID, 2);
    await cartPage.goto();

    await page.getByRole("button", { name: "Supprimer Café allongé du panier" }).click();

    await expect(page.getByText("Votre panier est vide.")).toBeVisible();
});

test("retrouve le panier en revenant sur le site", async ({ cartPage }) => {
    await cartPage.loginAsClient();
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID, 3);

    await cartPage.goto();

    await expect(cartPage.item("Café allongé")).toContainText("3");
    await expect(cartPage.total()).toHaveText("7,50 €");
});

test("prévient quand un article du panier n'est plus disponible", async ({ cartPage, page }) => {
    await cartPage.loginAsClient();
    // Le mock a 40 cafés en stock : en demander 50 rend l'article indisponible
    await cartPage.addThroughApi(SHOP_ID, CAFE_ID, 50);

    await cartPage.goto();

    await expect(page.getByText("Un article de votre panier n'est plus disponible", { exact: true })).toBeVisible();
    await expect(cartPage.item("Café allongé")).toContainText("Plus que 40 en stock");
    await expect(cartPage.total()).toHaveText("0,00 €");
});

test("propose de vider le panier quand il contient les articles d'un autre commerçant", async ({ cartPage, page }) => {
    await cartPage.loginAsClient();
    await cartPage.addThroughApi(OTHER_SHOP_ID, BAGUETTE_OTHER_SHOP_ID);
    await cartPage.gotoShop();

    await page.getByRole("button", { name: "Ajouter Café allongé au panier" }).click();
    await expect(page.getByText("Votre panier contient déjà des articles d'un autre commerçant", { exact: false })).toBeVisible();

    await page.getByRole("button", { name: "Vider mon panier et ajouter" }).click();
    // Attendre la fin de la Server Action avant de naviguer, sinon elle est interrompue
    await expect(page.getByRole("link", { name: "Voir mon panier" })).toBeVisible();
    await cartPage.goto();
    await expect(cartPage.items()).toHaveCount(1);
    await expect(cartPage.item("Café allongé")).toBeVisible();
});
