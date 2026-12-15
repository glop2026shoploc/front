"use server";

import { refresh } from "next/cache";
import { uploadProductImage } from "@/entities/product";

export type UploadProductPhotoState = { ok: boolean; message: string } | null;

export async function uploadProductPhotoAction(
    shopId: string,
    productId: string,
    _previousState: UploadProductPhotoState,
    formData: FormData,
): Promise<UploadProductPhotoState> {
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
        return { ok: false, message: "Choisissez une photo." };
    }

    const result = await uploadProductImage(shopId, productId, file);
    if (!result.ok) {
        return { ok: false, message: result.message };
    }
    refresh();
    return { ok: true, message: "Photo enregistrée." };
}
