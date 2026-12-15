import type { OrderStatus } from "../model/types";

export const orderStatusLabels: Record<OrderStatus, string> = {
    PAID: "Payée",
    IN_PROGRESS: "En préparation",
    READY: "Prête",
    COLLECTED: "Récupérée",
    EXPIRED: "Expirée",
};

export const orderStatusBadgeVariant: Record<OrderStatus, "default" | "secondary" | "outline" | "destructive"> = {
    PAID: "secondary",
    IN_PROGRESS: "secondary",
    READY: "default",
    COLLECTED: "outline",
    EXPIRED: "destructive",
};

export interface OrderStatusGroup {
    key: string;
    title: string;
    statuses: OrderStatus[];
    emptyMessage: string;
    hideWhenEmpty?: boolean;
}

export const orderStatusGroups: OrderStatusGroup[] = [
    { key: "in-progress", title: "En cours", statuses: ["PAID", "IN_PROGRESS"], emptyMessage: "Aucune commande en cours." },
    { key: "ready", title: "Prêtes à récupérer", statuses: ["READY"], emptyMessage: "Aucune commande prête." },
    { key: "collected", title: "Récupérées", statuses: ["COLLECTED"], emptyMessage: "Aucune commande récupérée." },
    { key: "expired", title: "Expirées", statuses: ["EXPIRED"], emptyMessage: "", hideWhenEmpty: true },
];