import { getOrderQrCode, orderStatusLabels, type Order, type OrderStatus } from "@/entities/order";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { ShowQrCodeButton } from "@/features/show-order-qrcode";

const steps: OrderStatus[] = ["PAID", "IN_PROGRESS", "READY", "COLLECTED"];

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const dateTime = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

interface OrderDetailsProps {
    order: Order;
    shopName: string;
}

export async function OrderDetails({ order, shopName }: OrderDetailsProps) {
    const currentStep = steps.indexOf(order.status);
    const canBePickedUp = order.status !== "EXPIRED" && order.status !== "COLLECTED";
    const qrCode = canBePickedUp ? await getOrderQrCode(order.orderId).catch(() => null) : null;

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold">
                    <span className="text-muted-foreground">#{order.pickupCode}</span> {shopName}
                </h2>
                <p className="text-sm text-muted-foreground">
                    Commandée le {dateTime.format(new Date(order.createdAt))}
                </p>
            </div>
            {order.status === "EXPIRED" ? (
                <Alert variant="destructive">
                    <AlertTitle>Commande expirée</AlertTitle>
                    <AlertDescription>
                        Cette commande n’a pas été récupérée à temps.
                    </AlertDescription>
                </Alert>
            ) : (
                <ol className="grid grid-cols-4 gap-2" aria-label="Étapes de la commande">
                    {steps.map((step, index) => (
                        <li
                            key={step}
                            data-testid="order-step"
                            aria-current={index === currentStep ? "step" : undefined}
                            className={`flex flex-col gap-2 text-sm ${index <= currentStep ? "font-medium" : "text-muted-foreground"}`}
                        >
                            <span className={`h-2 rounded-full ${index <= currentStep ? "bg-primary" : "bg-muted"}`} />
                            {orderStatusLabels[step]}
                        </li>
                    ))}
                </ol>
            )}

            {order.status === "READY" && order.pickupDeadline && (
                <Alert>
                    <AlertTitle>Votre commande est prête</AlertTitle>
                    <AlertDescription>
                        Donnez le code {order.pickupCode} au commerçant avant le {dateTime.format(new Date(order.pickupDeadline))}.
                    </AlertDescription>
                </Alert>
            )}

            {canBePickedUp && (
                <Card>
                    <CardHeader>
                        <CardTitle>Retrait de la commande</CardTitle>
                        <CardDescription>
                            Présentez ce QR code au commerçant ou donnez-lui le code #{order.pickupCode}.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ShowQrCodeButton qrCode={qrCode} />
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Détail de la commande</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Produit</TableHead>
                                <TableHead className="text-right">Quantité</TableHead>
                                <TableHead className="text-right">Prix unitaire</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {order.lines.map((line) => (
                                <TableRow key={line.orderLineId} data-testid="order-line">
                                    <TableCell>{line.productName}</TableCell>
                                    <TableCell className="text-right">{line.quantity}</TableCell>
                                    <TableCell className="text-right">
                                        {line.paymentMode === "POINTS" ? `${line.unitPoints} points` : euros.format(line.unitPrice)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TableCell colSpan={2}>Total payé par carte</TableCell>
                                <TableCell className="text-right" data-testid="order-total">
                                    {euros.format(order.totalPrice)}
                                </TableCell>
                            </TableRow>
                        </TableFooter>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
