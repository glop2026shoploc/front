import type { Locator, Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { loginAs, type TestClaims } from "../helpers/session";

// Mêmes ids que e2e/mocks/users-server.js
export const USER_MULTI_ROLES = "00000000-0000-0000-0000-0000000000a1";
export const USER_COMMERCANT_SANS_NUMERO = "00000000-0000-0000-0000-0000000000a2";
// Mêmes ids que e2e/mocks/fidelity-server.js
export const CLIENT_150_POINTS = "00000000-0000-0000-0000-0000000000f1";
export const CLIENT_FIDELITY_EN_ERREUR = "00000000-0000-0000-0000-0000000000f3";
export const CLIENT_VFP = "00000000-0000-0000-0000-0000000000f4";

export class ProfilePage {
    readonly card: Locator;
    readonly headerProfileLink: Locator;
    readonly roleTabs: Locator;
    readonly avatar: Locator;
    readonly vfpBadge: Locator;

    constructor(readonly page: Page) {
        this.card = page.getByTestId("profile-card");
        this.avatar = this.card.getByTestId("user-avatar");
        this.vfpBadge = this.card.getByText("VFP", { exact: true });
        this.headerProfileLink = page.getByRole("banner").getByRole("link", { name: "Mon profil" });
        this.roleTabs = page.getByRole("navigation", { name: "Choix du profil" });
    }

    async goto(role?: string) {
        await this.page.goto(role ? `/profile?role=${role}` : "/profile");
    }

    /** Un clientId différent par défaut : le mock commande garde un portefeuille par token. */
    async loginAsClient(clientId: string = randomUUID()) {
        await loginAs(this.page, { role: "CLIENT", clientId });
    }

    async loginAs(claims: TestClaims) {
        await loginAs(this.page, claims);
    }

    tab(label: string): Locator {
        return this.roleTabs.getByRole("link", { name: label });
    }

    /** Valeur (<dd>) associée à un libellé (<dt>) de la carte de profil. */
    info(label: string): Locator {
        return this.card.getByText(label, { exact: true }).locator("xpath=following-sibling::dd[1]");
    }

    addRoleLink(label: string): Locator {
        return this.card.getByRole("link", { name: `Ajouter un profil ${label}` });
    }
}
