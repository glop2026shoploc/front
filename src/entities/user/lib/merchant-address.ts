import type { MerchantShopAddress } from "../model/types";

export function formatMerchantAddress({ number, road, city }: MerchantShopAddress): string {
    const street = [number, road].filter(Boolean).join(" ");
    return [street, city].filter(Boolean).join(", ");
}
