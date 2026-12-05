import { Badge } from "@/shared/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { orderStatusBadgeVariant, orderStatusLabels } from "../lib/order-status";
import type { Order } from "../model/types";

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const dateTime = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

interface OrderCardProps {
    order: Order;
    shopName: string;
}

export function OrderCard({ order, shopName }: OrderCardProps) {
    return (
        <Card data-testid="order-card">
            <CardHeader>
                <CardTitle>{shopName}</CardTitle>
                <CardDescription>Commandée le {dateTime.format(new Date(order.createdAt))}</CardDescription>
                <CardAction>
                    <Badge variant={orderStatusBadgeVariant[order.status]}>{orderStatusLabels[order.status]}</Badge>
                </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
                <ul className="text-muted-foreground">
                    {order.lines.map((line) => (
                        <li key={line.orderLineId}>
                            {line.quantity} × {line.productName}
                        </li>
                    ))}
                </ul>
                <p className="font-medium">Total : {euros.format(order.totalPrice)}</p>
                {order.status === "READY" && order.pickupDeadline && (
                    <p>À récupérer avant le {dateTime.format(new Date(order.pickupDeadline))}</p>
                )}
                {order.status === "COLLECTED" && order.collectedAt && (
                    <p className="text-muted-foreground">Récupérée le {dateTime.format(new Date(order.collectedAt))}</p>
                )}
            </CardContent>
        </Card>
    );
}