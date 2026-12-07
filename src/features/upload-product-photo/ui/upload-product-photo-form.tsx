"use client";

import { useActionState } from "react";
import { Button } from "@/shared/ui/button";
import { uploadProductPhotoAction } from "../model/upload-product-photo-action";

export function UploadProductPhotoForm({ shopId, productId }: { shopId: string; productId: string }) {
    const [state, action, pending] = useActionState(uploadProductPhotoAction.bind(null, shopId, productId), null);

    return (
        <form action={action} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
                <input
                    type="file"
                    name="file"
                    accept="image/jpeg,image/png,image/webp"
                    required
                    className="max-w-56 text-xs file:mr-2 file:rounded-md file:border file:px-2 file:py-1"
                />
                <Button type="submit" size="sm" disabled={pending}>
                    {pending ? "Envoi…" : "Envoyer"}
                </Button>
            </div>
            {state && (
                <p role={state.ok ? "status" : "alert"} className={state.ok ? "text-xs text-muted-foreground" : "text-xs text-destructive"}>
                    {state.message}
                </p>
            )}
        </form>
    );
}
