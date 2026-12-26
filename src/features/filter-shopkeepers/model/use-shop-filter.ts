"use client";

import { useState } from "react";
import type { Shop } from "@/entities/shop";

export function useShopFilter(shops: Shop[]) {
    const [categoryId, setCategoryId] = useState("");
    const filteredShops = categoryId
        ? shops.filter((shop) => shop.categoryIds.includes(categoryId))
        : shops;

    return { categoryId, setCategoryId, filteredShops };
}
