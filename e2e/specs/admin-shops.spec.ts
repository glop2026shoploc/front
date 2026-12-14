import { test, expect } from "../fixtures";

const SHOP_TO_ACCEPT = "00000000-0000-0000-0000-00000000000b";

test.afterEach(async ({ request }) => {
    // Remet le commerce en attente dans le mock pour les tests suivants
    await request.patch(`http://localhost:4100/api/catalogue/shops/admin/${SHOP_TO_ACCEPT}/status?status=WAITING`, {
        headers: { Authorization: "Bearer test" },
    });
});

test("renvoie vers la connexion administrateur quand personne n'est connecté", async ({ adminShopsPage }) => {
    await adminShopsPage.goto();

    await expect(adminShopsPage.page).toHaveURL(/\/admin\/signin$/);
});

test("connecte l'administrateur et ouvre la page de validation", async ({ adminShopsPage }) => {
    await adminShopsPage.signIn("admin@test.fr", "Motdepasse1!");

    // L'action serveur + la compilation de /admin par next dev peuvent dépasser 5 s (vu sur Firefox)
    await expect(adminShopsPage.page).toHaveURL(/\/admin$/, { timeout: 15_000 });
    await expect(adminShopsPage.shopCard("Boulangerie Dupont")).toBeVisible();
});

test("affiche une erreur avec un mauvais mot de passe", async ({ adminShopsPage }) => {
    await adminShopsPage.signIn("admin@test.fr", "faux");

    await expect(adminShopsPage.page.getByText("Email ou mot de passe incorrect")).toBeVisible();
});

test("affiche un commerce en attente avec ses pièces justificatives", async ({ adminShopsPage }) => {
    await adminShopsPage.loginAsAdmin();
    await adminShopsPage.goto();

    const card = adminShopsPage.shopCard("Boulangerie Dupont");
    await expect(card.getByText("SIRET : 12345678900013")).toBeVisible();
    await expect(card.getByRole("link", { name: "Pièce 1" })).toHaveAttribute(
        "href",
        "http://localhost:4100/files/00000000-0000-0000-0000-00000000000a/kbis.pdf"
    );
});

test("retire le commerce de la liste après l'avoir accepté", async ({ adminShopsPage }) => {
    await adminShopsPage.loginAsAdmin();
    await adminShopsPage.goto();
    await adminShopsPage.accept("Fleuriste Martin");

    await expect(adminShopsPage.shopCard("Fleuriste Martin")).toHaveCount(0);
});
