"use client";

import { Button } from "@/shared/ui/button";
import { updateShopStatusAction } from "../model/update-shop-status-action";

export function ValidateShopButtons({ shopId }: { shopId: string }) {
    return (
        <div className="flex gap-2">
            <Button type="button" onClick={() => updateShopStatusAction(shopId, "VALIDATED")}>
                Accepter
            </Button>
            <Button type="button" variant="destructive" onClick={() => updateShopStatusAction(shopId, "REJECTED")}>
                Refuser
            </Button>
        </div>
    );
}
