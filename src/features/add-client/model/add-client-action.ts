"use server";

import { addClient, type NewClientProfile } from "@/entities/client";
import { failure, failureFromError, type ActionResult } from "@/shared/lib/action-result";
import { validationMessages } from "@/shared/lib/validations";

export async function addClientAction(profile: NewClientProfile): Promise<ActionResult> {
    if (!profile.cityId) {
        return failure(validationMessages.allFieldsRequired);
    }

    try {
        await addClient(profile);
        return { success: true };
    } catch (error) {
        return failureFromError(error);
    }
}