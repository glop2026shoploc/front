import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { routes } from "@/shared/config/routes";
import { Badge } from "@/shared/ui/badge";
import { orderStatusBadgeVariant, orderStatusLabels } from "../lib/order-status";
import type { Order } from "../model/types";

const dateTime = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

function statusDateLabel(order: Order): string {
    if (order.status === "READY" && order.pickupDeadline) {
        return `À récupérer avant le ${dateTime.format(new Date(order.pickupDeadline))}`;
    }
    if (order.status === "COLLECTED" && order.collectedAt) {
        return `Récupérée le ${dateTime.format(new Date(order.collectedAt))}`;
    }
    return `Commandée le ${dateTime.format(new Date(order.createdAt))}`;
}

interface OrderListItemProps {
    order: Order;
    shopName: string;
}

export function OrderListItem({ order, shopName }: OrderListItemProps) {
    return (
        <Link
            href={routes.myOrder(order.orderId)}
            data-testid="order-list-item"
            className="flex items-center gap-3 px-4 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 bg-white"
        >
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="truncate font-medium">
                    <span className="text-muted-foreground">#{order.pickupCode}</span> {shopName}
                </p>
                <p className="text-sm text-muted-foreground">{statusDateLabel(order)}</p>
            </div>
            <Badge variant={orderStatusBadgeVariant[order.status]}>{orderStatusLabels[order.status]}</Badge>
            <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </Link>
    );
}