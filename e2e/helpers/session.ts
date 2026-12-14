import type { Page } from "@playwright/test";

export interface TestClaims {
    role: string;
    cityId?: string;
    /** Identifiant du client, lu par les mocks des microservices (claim `clientId` du vrai JWT). */
    clientId?: string;
    /** Identifiant de l'utilisateur, lu par le mock users pour choisir le profil renvoyé. */
    userId?: string;
}

/** Pose un faux JWT : le front lit les claims sans vérifier la signature. */
export async function loginAs(page: Page, claims: TestClaims) {
    const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
    await page.context().addCookies([
        { name: "token", value: `header.${payload}.signature`, url: "http://localhost:3000" },
    ]);
}
