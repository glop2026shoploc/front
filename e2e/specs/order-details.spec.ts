import { test, expect } from "../fixtures";
import { CLIENT_AVEC_COMMANDES, CLIENT_EN_ERREUR } from "../page-objects/my-orders.page";

// Commandes du mock commande
const COMMANDE_PAYEE = "00000000-0000-0000-0000-0000000000a2";
const COMMANDE_EN_PREPARATION = "00000000-0000-0000-0000-0000000000a1";
const COMMANDE_PRETE = "00000000-0000-0000-0000-0000000000a3";
const COMMANDE_EXPIREE = "00000000-0000-0000-0000-0000000000a6";

test("renvoie vers la connexion quand personne n'est connecté", async ({ orderDetailsPage }) => {
    await orderDetailsPage.goto(COMMANDE_PRETE);

    await expect(orderDetailsPage.page).toHaveURL(/\/signin$/);
});

test("réserve la page aux clients", async ({ orderDetailsPage }) => {
    await orderDetailsPage.loginAsMerchant();
    await orderDetailsPage.goto(COMMANDE_PRETE);

    await expect(orderDetailsPage.page.getByText("Page réservée aux clients")).toBeVisible();
});

test.describe("client avec des commandes", () => {
    test.beforeEach(async ({ orderDetailsPage }) => {
        await orderDetailsPage.loginAsClient(CLIENT_AVEC_COMMANDES);
    });

    test("affiche les étapes avec la commande payée comme étape en cours", async ({ orderDetailsPage }) => {
        await orderDetailsPage.goto(COMMANDE_PAYEE);

        await expect(orderDetailsPage.steps).toHaveText(["Payée", "En préparation", "Prête", "Récupérée"]);
        await expect(orderDetailsPage.currentStep).toHaveText("Payée");
    });

    test("met en avant l'étape en préparation", async ({ orderDetailsPage }) => {
        await orderDetailsPage.goto(COMMANDE_EN_PREPARATION);

        await expect(orderDetailsPage.currentStep).toHaveText("En préparation");
    });

    test("indique le code et la date limite quand la commande est prête", async ({ orderDetailsPage }) => {
        await orderDetailsPage.goto(COMMANDE_PRETE);

        await expect(orderDetailsPage.currentStep).toHaveText("Prête");
        await expect(orderDetailsPage.page.getByText(/Donnez le code 227514 au commerçant avant le 21 nov\. 2026.*18:00/)).toBeVisible();
        await expect(orderDetailsPage.page.getByText("Librairie des Tilleuls")).toBeVisible();
    });

    test("affiche les produits et le total de la commande", async ({ orderDetailsPage }) => {
        await orderDetailsPage.goto(COMMANDE_PRETE);

        await expect(orderDetailsPage.lines).toHaveCount(1);
        await expect(orderDetailsPage.lines.first()).toContainText("Baguette tradition");
        await expect(orderDetailsPage.lines.first()).toContainText("2,30");
        await expect(orderDetailsPage.total).toHaveText(/4,60/);
    });

    test("prévient quand la commande est expirée", async ({ orderDetailsPage }) => {
        await orderDetailsPage.goto(COMMANDE_EXPIREE);

        await expect(orderDetailsPage.page.getByText("Commande expirée")).toBeVisible();
        await expect(orderDetailsPage.steps).toHaveCount(0);
    });

    test("indique qu'une commande inconnue est introuvable", async ({ orderDetailsPage }) => {
        await orderDetailsPage.goto("00000000-0000-0000-0000-0000000000ff");

        await expect(orderDetailsPage.page.getByText("Commande introuvable")).toBeVisible();
    });
});

test("prévient le client quand le service commandes ne répond pas", async ({ orderDetailsPage }) => {
    await orderDetailsPage.loginAsClient(CLIENT_EN_ERREUR);
    await orderDetailsPage.goto(COMMANDE_PRETE);

    await expect(orderDetailsPage.page.getByText("Impossible de charger votre commande pour le moment.")).toBeVisible();
});
