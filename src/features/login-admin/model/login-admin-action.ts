"use server";

import { Credentials, login, setSession } from "@/entities/user";
import { routes } from "@/shared/config/routes";
import { validationMessages } from "@/shared/lib/validations";
import { redirect } from "next/navigation";

export type LoginAdminResponse = { success: false; message: string };

export async function adminLoginAction(admin: Credentials): Promise<LoginAdminResponse> {
    const email = admin.email.trim().toLowerCase();
    if (!email || !admin.password) {
        return { success: false, message: validationMessages.allFieldsRequired };
    }

    try {
        const response = await login({ ...admin, email }, "ADMIN");
        await setSession(response.token);
    } catch (error) {
        return {
            success: false,
            message: error instanceof Error ? error.message : "Une erreur est survenue.",
        };
    }
    redirect(routes.admin);
}
