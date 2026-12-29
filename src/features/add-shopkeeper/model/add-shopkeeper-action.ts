"use server";

import { addShopkeeper, type NewShopkeeperProfile } from "@/entities/shopkeeper";
import { failure, failureFromError, type ActionResult } from "@/shared/lib/action-result";
import { validationMessages } from "@/shared/lib/validations";

export async function addShopkeeperAction(profile: NewShopkeeperProfile): Promise<ActionResult> {
    const { companyName, categoryId, siret, address, cityId } = profile;

    if (!companyName.trim() || !categoryId || !siret.trim() || !address.trim() || !cityId) {
        return failure(validationMessages.allFieldsRequired);
    }

    try {
        await addShopkeeper(profile);
        return { success: true };
    } catch (error) {
        return failureFromError(error, "Impossible de finaliser l'inscription.");
    }
}