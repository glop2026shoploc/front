import { ImageOff } from "lucide-react";
import { cn } from "cn";

interface ProductImageProps {
    name: string;
    imageUrl: string | null | undefined;
    className?: string;
}

export function ProductImage({ name, imageUrl, className }: ProductImageProps) {
    if (!imageUrl) {
        return (
            <div
                aria-hidden
                className={cn("flex size-12 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground", className)}
            >
                <ImageOff className="size-4" />
            </div>
        );
    }

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt={name} loading="lazy" className={cn("size-12 shrink-0 rounded-md object-cover", className)} />
    );
}
