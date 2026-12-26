import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/shared/config/session";
import { decodeJwtPayload } from "@/shared/lib/jwt";
import type { Role } from "./types";

export interface SessionClaims {
    role?: Role;
    cityId?: string;
}

export async function setSession(token: string) {
    const expiration = getTokenExpiration(token);
    (await cookies()).set(SESSION_COOKIE, token, {
        httpOnly: true,
        ...(expiration ? { expires: new Date(expiration) } : {}),
    });
}

export async function getSession(): Promise<string | undefined> {
    return (await cookies()).get(SESSION_COOKIE)?.value;
}

/**
 * Informations du JWT émis par le service users (claims `role` et `cityId`).
 * Undefined si personne n'est connecté.
 */
export async function getSessionClaims(): Promise<SessionClaims | undefined> {
    const token = await getSession();
    const claims = token ? decodeJwtPayload(token) : undefined;
    if (!claims) {
        return undefined;
    }

    return {
        role: typeof claims.role === "string" ? (claims.role as Role) : undefined,
        cityId: typeof claims.cityId === "string" ? claims.cityId : undefined,
    };
}

export async function clearSession() {
    (await cookies()).delete(SESSION_COOKIE);
}

export function isTokenExpired(token: string): boolean {
    const expiration = getTokenExpiration(token);
    return expiration === undefined || expiration <= Date.now();
}

function getTokenExpiration(token: string): number | undefined {
    const exp = decodeJwtPayload(token)?.exp;
    return typeof exp === "number" ? exp * 1000 : undefined;
}