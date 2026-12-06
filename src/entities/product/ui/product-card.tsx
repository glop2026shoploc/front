import type { ReactNode } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/shared/ui/badge";
import { formatLoyaltyPoints, loyaltyPointsFor } from "@/shared/lib/loyalty";
import type { Product } from "../model/types";

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

interface ProductCardProps {
    product: Product;
    action?: ReactNode;
}

export function ProductCard({ product, action }: ProductCardProps) {
    const outOfStock = product.quantity === 0;

    return (
        <article
            data-testid="product-card"
            aria-label={product.name}
            className="flex flex-col overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10"
        >
            <div className="relative aspect-4/3 bg-muted">
                {product.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                        className={cn("size-full object-cover", outOfStock && "opacity-50 grayscale")}
                    />
                ) : (
                    <div aria-hidden className="flex size-full items-center justify-center text-muted-foreground">
                        <ImageOff className="size-8" />
                    </div>
                )}
                {outOfStock && (
                    <Badge variant="secondary" className="absolute top-2 left-2">
                        Rupture de stock
                    </Badge>
                )}
            </div>
            <div className="flex flex-1 flex-col gap-1 p-4">
                <h3 className="leading-snug font-medium">{product.name}</h3>
                <p className="text-lg font-semibold tabular-nums">{euros.format(product.price)}</p>
                {loyaltyPointsFor(product.price) > 0 && (
                    <p className="text-xs text-muted-foreground">+{formatLoyaltyPoints(loyaltyPointsFor(product.price))}</p>
                )}
                {action && <div className="mt-auto pt-3">{action}</div>}
            </div>
        </article>
    );
}
