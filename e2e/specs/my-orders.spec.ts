import { test, expect } from "../fixtures";
import { CLIENT_AVEC_COMMANDES, CLIENT_EN_ERREUR, CLIENT_SANS_COMMANDE } from "../page-objects/my-orders.page";

test("renvoie vers la connexion quand personne n'est connecté", async ({ myOrdersPage }) => {
    await myOrdersPage.goto();

    await expect(myOrdersPage.page).toHaveURL(/\/signin$/);
});

test("réserve la page aux clients", async ({ myOrdersPage }) => {
    await myOrdersPage.loginAsMerchant();
    await myOrdersPage.goto();

    await expect(myOrdersPage.clientsOnlyAlert).toBeVisible();
    await expect(myOrdersPage.orders).toHaveCount(0);
});

test.describe("client avec des commandes", () => {
    test.beforeEach(async ({ myOrdersPage }) => {
        await myOrdersPage.loginAsClient(CLIENT_AVEC_COMMANDES);
        await myOrdersPage.goto();
    });

    test("range les commandes en cours, prêtes et récupérées", async ({ myOrdersPage }) => {
        await expect(myOrdersPage.ordersIn("En cours")).toHaveCount(2);
        await expect(myOrdersPage.ordersIn("Prêtes à récupérer")).toHaveCount(1);
        await expect(myOrdersPage.ordersIn("Récupérées")).toHaveCount(2);
        await expect(myOrdersPage.ordersIn("Expirées")).toHaveCount(1);
    });

    test("différencie deux commandes du même commerce par leur numéro, la plus récente en premier", async ({ myOrdersPage }) => {
        await expect(myOrdersPage.ordersIn("En cours")).toHaveText([/#418204 Au Bon Pain/, /#418203 Au Bon Pain/]);
    });

    test("affiche l'étape de chaque commande", async ({ myOrdersPage }) => {
        await expect(myOrdersPage.order("418204")).toContainText("Payée");
        await expect(myOrdersPage.order("418203")).toContainText("En préparation");
        await expect(myOrdersPage.order("227514")).toContainText("Prête");
        await expect(myOrdersPage.order("903311")).toContainText("Récupérée");
    });

    test("indique jusqu'à quand récupérer une commande prête, à l'heure de Paris", async ({ myOrdersPage }) => {
        await expect(myOrdersPage.order("227514")).toContainText(/À récupérer avant le 21 nov\. 2026.*18:00/);
    });

    test("indique quand une commande a été récupérée", async ({ myOrdersPage }) => {
        await expect(myOrdersPage.order("903311")).toContainText(/Récupérée le 11 nov\. 2026.*17:30/);
    });

    test("affiche la commande même si le commerce est introuvable dans le catalogue", async ({ myOrdersPage }) => {
        await expect(myOrdersPage.order("555000")).toContainText("Commerce indisponible");
    });

    test("n'affiche ni le détail ni le total des commandes", async ({ myOrdersPage }) => {
        await expect(myOrdersPage.orders).toHaveCount(6);
        await expect(myOrdersPage.page.getByText("Baguette tradition")).toHaveCount(0);
        await expect(myOrdersPage.page.getByText(/€/)).toHaveCount(0);
    });

    test("ouvre le détail d'une commande au clic", async ({ myOrdersPage }) => {
        await myOrdersPage.order("227514").click();

        await expect(myOrdersPage.page).toHaveURL(/\/my-orders\/00000000-0000-0000-0000-0000000000a3$/);
    });
});

test("indique au client qu'il n'a encore passé aucune commande", async ({ myOrdersPage }) => {
    await myOrdersPage.loginAsClient(CLIENT_SANS_COMMANDE);
    await myOrdersPage.goto();

    await expect(myOrdersPage.page.getByText("Aucune commande", { exact: true })).toBeVisible();
    await expect(myOrdersPage.orders).toHaveCount(0);
});

test("prévient le client quand le service commandes ne répond pas", async ({ myOrdersPage }) => {
    await myOrdersPage.loginAsClient(CLIENT_EN_ERREUR);
    await myOrdersPage.goto();

    await expect(myOrdersPage.page.getByText("Impossible de charger vos commandes pour le moment.")).toBeVisible();
});
