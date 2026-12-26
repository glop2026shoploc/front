"use server";

import {registerShopkeeper, ShopkeeperRegistration, uploadShopkeeperDocument} from "@/entities/shopkeeper";
import {accountError, validationMessages} from "@/shared/lib/validations";
import {decodeJwtPayload} from "@/shared/lib/jwt";
import {ActionResult, failure, failureFromError} from "@/shared/lib/action-result";

const allowedDocumentTypes = ["application/pdf", "image/jpeg", "image/png"];

export async function registerShopkeeperAction(
    shopkeeper: ShopkeeperRegistration,
    formData: FormData
): Promise<ActionResult> {
    const { firstName, lastName, companyName, categoryId, siret, address, cityId, password } = shopkeeper;
    const email = shopkeeper.email.trim().toLowerCase();

    if (!firstName.trim() || !lastName.trim() || !companyName.trim() || !categoryId ||
        !siret.trim() || !address.trim() || !cityId || !email || !password.trim()) {
        return failure(validationMessages.allFieldsRequired);
    }

    const error = accountError({ ...shopkeeper, email });
    if (error) {
        return failure(error);
    }

    const documents: File[] = [];
    for (const entry of formData.getAll("documents")) {
        if (!(entry instanceof File) || !allowedDocumentTypes.includes(entry.type)) {
            return failure("Les pièces justificatives doivent être des fichiers PDF, JPEG ou PNG.");
        }
        documents.push(entry);
    }

    if (documents.length === 0) {
        return failure("Ajoutez au moins une pièce justificative.");
    }

    let token: string;
    try {
        token = (await registerShopkeeper({ ...shopkeeper, email })).token;
    } catch (error) {
        return failureFromError(error, "Impossible de finaliser l'inscription.");
    }

    try {
        const shopId = decodeJwtPayload(token)?.shopId;
        if (typeof shopId !== "string") {
            throw new Error("shopId absent du token");
        }
        for (const document of documents) {
            await uploadShopkeeperDocument(shopId, document, token);
        }
    } catch (error) {
        console.error("Envoi des pièces justificatives impossible :", error);
        return failure("Votre inscription est enregistrée mais les pièces justificatives n'ont pas pu être envoyées. Contactez l'administrateur.");
    }

    return { success: true };
}