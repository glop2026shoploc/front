import {Order, OrderCard, orderStatusGroups} from "@/entities/order";

export interface OrderListItem {
    order: Order;
    shopName: string;
}

export function OrderList( { orders }: { orders: OrderListItem[] }) {
    const sorted = [...orders].sort(
        (a, b) => new Date(b.order.createdAt).getTime() - new Date(a.order.createdAt).getTime());

    return (
        <>
            <div>
                {orderStatusGroups.map((group) => {
                    const groupItems = sorted.filter(({ order }) => group.statuses.includes(order.status));
                    if (group.hideWhenEmpty && groupItems.length === 0) {
                        return null;
                    }
                    const headingId = `orders-${group.key}`;

                    return (
                        <section key={group.key} aria-labelledby={headingId} className="flex flex-col gap-3">
                            <h2 id={headingId} className="text-lg font-semibold">
                                {group.title} <span className="text-muted-foreground">({groupItems.length})</span>
                            </h2>
                            {groupItems.length === 0 ? (
                                <p className="text-sm text-muted-foreground">{group.emptyMessage}</p>
                            ) : (
                                <ul className="grid gap-4 sm:grid-cols-2">
                                    {groupItems.map(({ order, shopName }) => (
                                        <li key={order.orderId}>
                                            <OrderCard order={order} shopName={shopName} />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    );
                })}
            </div>
        </>
    )
}