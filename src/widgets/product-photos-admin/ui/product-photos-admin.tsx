import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "cn";
import { routes } from "@/shared/config/routes";
import { getShopsByCity } from "@/entities/shop";
import { getShopProducts, ProductImage } from "@/entities/product";
import { UploadProductPhotoForm } from "@/features/upload-product-photo";
import { buttonVariants } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Table, TableBody, TableCell, TableRow } from "@/shared/ui/table";

/** Page temporaire : ajouter des photos aux produits en attendant l'espace commerçant. */
export async function ProductPhotosAdmin({ cityId, shopId }: { cityId: string; shopId?: string }) {
    const shops = await getShopsByCity(cityId);
    const selectedShop = shops.find((shop) => shop.shopId === shopId);
    const products = selectedShop ? await getShopProducts(selectedShop.shopId) : [];

    return (
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
            <Link href={routes.admin} className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:underline">
                <ArrowLeft className="size-4" />
                Retour à l&apos;espace administrateur
            </Link>
            <div className="flex flex-col gap-1">
                <p className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">Espace administrateur</p>
                <h1 className="font-heading text-2xl leading-snug font-medium">Photos des produits</h1>
                <p className="text-sm text-muted-foreground">JPEG, PNG ou WebP, 4 Mo maximum. Une nouvelle photo remplace l&apos;ancienne.</p>
            </div>

            <div className="flex flex-wrap gap-2">
                {shops.length === 0 && <p className="text-sm text-muted-foreground">Aucun commerce dans votre ville.</p>}
                {shops.map((shop) => (
                    <Link
                        key={shop.shopId}
                        href={routes.adminProductPhotos(shop.shopId)}
                        className={cn(buttonVariants({ variant: shop.shopId === shopId ? "default" : "outline", size: "sm" }))}
                    >
                        {shop.name}
                    </Link>
                ))}
            </div>

            {selectedShop && (
                <Card className="[--card-spacing:--spacing(6)]">
                    <CardHeader>
                        <CardTitle className="text-lg">{selectedShop.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {products.length === 0 ? (
                            <p className="text-sm text-muted-foreground">Ce commerce n&apos;a pas encore de produit.</p>
                        ) : (
                            <Table>
                                <TableBody>
                                    {products.map((product) => (
                                        <TableRow key={product.productId}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <ProductImage name={product.name} imageUrl={product.imageUrl} className="size-16" />
                                                    {product.name}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <UploadProductPhotoForm shopId={selectedShop.shopId} productId={product.productId} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
