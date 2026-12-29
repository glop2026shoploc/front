"use server";

import { registerClient, type ClientRegistration } from "@/entities/client";
import { failure, failureFromError, type ActionResult } from "@/shared/lib/action-result";
import { accountError, validationMessages } from "@/shared/lib/validations";

export async function registerClientRegistration(registration: ClientRegistration): Promise<ActionResult> {
    const { firstName, lastName, cityId, password } = registration;
    const email = registration.email.trim().toLowerCase();

    if (!firstName.trim() || !lastName.trim() || !cityId || !email || !password.trim()) {
        return failure(validationMessages.allFieldsRequired);
    }

    const error = accountError({ ...registration, email });
    if (error) {
        return failure(error);
    }

    try {
        await registerClient({ ...registration, email });
        return { success: true };
    } catch (error) {
        return failureFromError(error);
    }
}