import { test, expect } from "../fixtures";

const SHOP_ID = "00000000-0000-0000-0000-00000000000c";

test.beforeEach(async ({ shopDetailsPage }) => {
    await shopDetailsPage.loginAsClient();
});

test("affiche la fiche d'un commerce validé", async ({ shopDetailsPage }) => {
    await shopDetailsPage.goto(SHOP_ID);

    await expect(shopDetailsPage.text("Café du Marché")).toBeVisible();
    await expect(shopDetailsPage.text("4 place du Général de Gaulle, Lille")).toBeVisible();
    await expect(shopDetailsPage.row("Lundi")).toContainText("08:00 - 12:30, 14:00 - 19:00");
    await expect(shopDetailsPage.row("Mercredi")).toContainText("Fermé");
    await expect(shopDetailsPage.productCard("Café allongé")).toContainText("2,50");
    await expect(shopDetailsPage.productCard("Croissant")).toContainText("Rupture de stock");
    await expect(shopDetailsPage.text("1 article(s) peuvent être payés avec vos points.")).toBeVisible();
});

test("affiche une page 404 pour un commerce en attente de validation", async ({ shopDetailsPage }) => {
    await shopDetailsPage.goto("00000000-0000-0000-0000-00000000000a");

    await expect(shopDetailsPage.text("This page could not be found.")).toBeVisible();
});

test("affiche le commerce ouvert pendant ses horaires", async ({ page, shopDetailsPage }) => {
    await page.clock.setFixedTime(new Date(2026, 10, 23, 10, 0));
    await shopDetailsPage.goto(SHOP_ID);

    await expect(shopDetailsPage.openStatus()).toHaveText("Ouvert");
});

test("affiche le commerce fermé en dehors de ses horaires", async ({ page, shopDetailsPage }) => {
    await page.clock.setFixedTime(new Date(2026, 10, 23, 13, 0));
    await shopDetailsPage.goto(SHOP_ID);

    await expect(shopDetailsPage.openStatus()).toHaveText("Fermé");
});
