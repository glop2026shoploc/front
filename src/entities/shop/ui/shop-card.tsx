import Link from "next/link";
import { MapPin, Store } from "lucide-react";
import { routes } from "@/shared/config/routes";
import { formatDistance } from "@/shared/lib/geo";
import { Badge } from "@/shared/ui/badge";
import { buttonVariants } from "@/shared/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import { FavoriteIcon } from "@/shared/ui/favorite-icon";
import { formatShopAddress, googleMapsAddressUrl, googleMapsDirectionsUrl } from "../lib/google-maps";
import type { Shop } from "../model/types";

interface ShopCardProps {
    shop: Shop;
    cityName: string;
    /** Distance entre la position de l'appareil et le commerce ; absente sans position partagée. */
    distanceFromMeKm?: number;
    /** Vrai si l'utilisateur a partagé sa position : le lien Google Maps propose alors un itinéraire. */
    showDirections?: boolean;
    categoryNames: string[];
    isFavorite?: boolean;
    onClickFavorite?: () => void;
}

export function ShopCard({shop,cityName,distanceFromMeKm,categoryNames,
    showDirections = false,
    isFavorite = false,
    onClickFavorite = () => {},
}: ShopCardProps) {
    const address = formatShopAddress(shop.address, cityName);

    return (
        <Card data-testid="shop-card">
            <CardHeader>
                <CardTitle>
                    <Link href={routes.shop(shop.shopId)} className="hover:underline">
                        {shop.name}
                    </Link>
                </CardTitle>
                <CardDescription>{address}</CardDescription>
                <CardAction>
                    <FavoriteIcon isFavorite={isFavorite} onClick={onClickFavorite} />
                </CardAction>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
                {distanceFromMeKm !== undefined && <Badge>à {formatDistance(distanceFromMeKm)} de vous</Badge>}
                {categoryNames.map((name) => (
                    <Badge key={name} variant="outline">
                        {name}
                    </Badge>
                ))}
            </CardContent>
            <CardFooter className="flex flex-wrap gap-2">
                <Link href={routes.shop(shop.shopId)} className={buttonVariants({ size: "sm" })}>
                    <Store />
                    Voir la fiche
                </Link>
                <a
                    href={showDirections ? googleMapsDirectionsUrl(shop.name, address) : googleMapsAddressUrl(address)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                    <MapPin />
                    {showDirections ? "Itinéraire Google Maps" : "Voir sur Google Maps"}
                </a>
            </CardFooter>
        </Card>
    );
}
