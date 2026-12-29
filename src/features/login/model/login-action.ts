"use server";

import { redirect } from "next/navigation";
import { login, setSession, type Credentials, type Role } from "@/entities/user";
import { routes } from "@/shared/config/routes";
import { failure, failureFromError, type ActionFailure } from "@/shared/lib/action-result";
import { validationMessages } from "@/shared/lib/validations";

const landingPages: Record<Role, string> = {
    CLIENT: routes.shops,
    MERCHANT: routes.home,
    ADMIN: routes.admin,
};

export async function loginAction(role: Role, credentials: Credentials): Promise<ActionFailure> {
    const email = credentials.email.trim().toLowerCase();
    if (!email || !credentials.password) {
        return failure(validationMessages.allFieldsRequired);
    }

    try {
        const { token } = await login({ email, password: credentials.password }, role);
        await setSession(token);
    } catch (error) {
        return failureFromError(error);
    }

    // Hors du try : redirect() fonctionne en levant une exception
    redirect(landingPages[role]);
}