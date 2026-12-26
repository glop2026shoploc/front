import { test, expect } from "../fixtures";
import {
    CLIENT_150_POINTS,
    CLIENT_FIDELITY_EN_ERREUR,
    CLIENT_VFP,
    USER_COMMERCANT_SANS_NUMERO,
    USER_MULTI_ROLES,
} from "../page-objects/profile.page";

test("renvoie vers la connexion quand personne n'est connecté", async ({ profilePage }) => {
    await profilePage.goto();

    await expect(profilePage.page).toHaveURL(/\/signin$/);
});

test("l'icône de profil du header mène à la page profil", async ({ profilePage }) => {
    await profilePage.loginAsClient();
    await profilePage.page.goto("/portefeuille");

    await profilePage.headerProfileLink.click();

    await expect(profilePage.page).toHaveURL(/\/profile$/);
    await expect(profilePage.card).toBeVisible();
});

test.describe("profil client", () => {
    test("affiche l'identité, la ville et le portefeuille", async ({ profilePage }) => {
        await profilePage.loginAsClient(CLIENT_150_POINTS);
        await profilePage.goto();

        await expect(profilePage.card.getByText("Julie Martin")).toBeVisible();
        await expect(profilePage.card.getByText("julie.martin@example.com")).toBeVisible();
        await expect(profilePage.info("Ville rattachée")).toHaveText("Lille");
        await expect(profilePage.info("Montant dans le portefeuille")).toHaveText("0,00 €");
        await expect(profilePage.info("Points utilisables")).toHaveText("150 pts");
    });

    test("met en avant un client VFP avec un contour doré et un badge", async ({ profilePage }) => {
        await profilePage.loginAsClient(CLIENT_VFP);
        await profilePage.goto();

        await expect(profilePage.avatar).toHaveAttribute("data-vfp", "true");
        await expect(profilePage.vfpBadge).toBeVisible();
    });

    test("entoure aussi l'avatar du header pour un client VFP", async ({ profilePage }) => {
        await profilePage.loginAsClient(CLIENT_VFP);
        await profilePage.page.goto("/portefeuille");

        await expect(profilePage.headerProfileLink).toHaveAccessibleName("Mon profil (client VFP)");
        await expect(profilePage.headerProfileLink.locator("[data-vfp]")).toBeVisible();
    });

    test("n'entoure pas l'avatar du header pour un client non VFP", async ({ profilePage }) => {
        await profilePage.loginAsClient(CLIENT_150_POINTS);
        await profilePage.page.goto("/portefeuille");

        await expect(profilePage.headerProfileLink).toHaveAccessibleName("Mon profil");
        await expect(profilePage.headerProfileLink.locator("[data-vfp]")).toHaveCount(0);
    });

    test("n'affiche pas le statut VFP pour un client non VFP", async ({ profilePage }) => {
        await profilePage.loginAsClient(CLIENT_150_POINTS);
        await profilePage.goto();

        await expect(profilePage.avatar).not.toHaveAttribute("data-vfp");
        await expect(profilePage.vfpBadge).toHaveCount(0);
    });

    test("reste affiché quand le service fidélité est en erreur", async ({ profilePage }) => {
        await profilePage.loginAsClient(CLIENT_FIDELITY_EN_ERREUR);
        await profilePage.goto();

        await expect(profilePage.info("Points utilisables")).toHaveText("Récupération du compte impossible.");
        await expect(profilePage.info("Montant dans le portefeuille")).toHaveText("0,00 €");
    });

    test("sélectionne l'onglet client et masque l'onglet administrateur", async ({ profilePage }) => {
        await profilePage.loginAsClient();
        await profilePage.goto();

        await expect(profilePage.tab("Client")).toHaveAttribute("aria-current", "true");
        await expect(profilePage.tab("Commerçant")).not.toHaveAttribute("aria-current", "true");
        await expect(profilePage.tab("Administrateur")).toHaveCount(0);
    });

    test("ignore ?role=ADMIN pour un non-administrateur", async ({ profilePage }) => {
        await profilePage.loginAsClient();
        await profilePage.goto("ADMIN");

        await expect(profilePage.tab("Client")).toHaveAttribute("aria-current", "true");
        await expect(profilePage.info("Ville administrée")).toHaveCount(0);
    });

    test("propose de créer un profil commerçant", async ({ profilePage }) => {
        await profilePage.loginAsClient();
        await profilePage.goto();

        await profilePage.tab("Commerçant").click();

        await expect(profilePage.page).toHaveURL(/\/profile\?role=MERCHANT$/);
        await expect(profilePage.addRoleLink("commerçant")).toHaveAttribute("href", "/registration?role=shopkeeper");
    });
});

test.describe("profil commerçant", () => {
    test("propose de créer un profil client", async ({ profilePage }) => {
        await profilePage.loginAs({ role: "MERCHANT" });
        await profilePage.goto();

        await expect(profilePage.tab("Commerçant")).toHaveAttribute("aria-current", "true");
        await expect(profilePage.info("Rôle dans le commerce")).toHaveText("OWNER");

        await profilePage.tab("Client").click();

        await expect(profilePage.addRoleLink("client")).toHaveAttribute("href", "/registration?role=client");
    });

    test("formate l'adresse du commerce", async ({ profilePage }) => {
        await profilePage.loginAs({ role: "MERCHANT" });
        await profilePage.goto();

        await expect(profilePage.info("Adresse du commerce")).toHaveText("12 rue Nationale, Lille");
    });

    test("formate l'adresse du commerce sans numéro", async ({ profilePage }) => {
        await profilePage.loginAs({ role: "MERCHANT", userId: USER_COMMERCANT_SANS_NUMERO });
        await profilePage.goto();

        await expect(profilePage.info("Adresse du commerce")).toHaveText("place du Théâtre, Lille");
    });
});

test.describe("utilisateur avec plusieurs rôles", () => {
    test.beforeEach(async ({ profilePage }) => {
        await profilePage.loginAs({ role: "CLIENT", userId: USER_MULTI_ROLES, clientId: CLIENT_150_POINTS });
    });

    test("affiche les trois onglets et passe de l'un à l'autre", async ({ profilePage }) => {
        await profilePage.goto();
        await expect(profilePage.tab("Administrateur")).toBeVisible();
        await expect(profilePage.info("Ville rattachée")).toHaveText("Lille");

        await profilePage.tab("Commerçant").click();
        await expect(profilePage.tab("Commerçant")).toHaveAttribute("aria-current", "true");
        await expect(profilePage.info("Adresse du commerce")).toHaveText("12 rue Nationale, Lille");
        await expect(profilePage.addRoleLink("commerçant")).toHaveCount(0);

        await profilePage.tab("Administrateur").click();
        await expect(profilePage.tab("Administrateur")).toHaveAttribute("aria-current", "true");
        await expect(profilePage.info("Ville administrée")).toHaveText("Ville Imaginaire");
    });
});
