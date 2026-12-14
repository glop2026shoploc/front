import {apiConfig} from "@/shared/config/api";
import {apiFetch} from "@/shared/api/fetch";
import {Order} from "@/entities/order/model/types";


export async function getMyOrders(): Promise<Order[]> {
    const response = await apiFetch(`${apiConfig.commande}/orders`);

    if (!response.ok) {
        throw new Error(`Erreur lors du chargement des commandes : ${response.status}`);
    }

    return response.json();
}

export async function getOrder(orderId: string): Promise<Order | null> {
    const response = await apiFetch(`${apiConfig.commande}/orders/${encodeURIComponent(orderId)}`);

    if (response.status === 404) {
        return null;
    }
    if (!response.ok) {
        throw new Error(`Erreur lors du chargement de la commande : ${response.status}`);
    }

    return response.json();
}

export async function getOrderQrCode(orderId: string): Promise<string | null> {
    const response = await apiFetch(`${apiConfig.commande}/orders/${encodeURIComponent(orderId)}/qrcode`);
    if (!response.ok) return null;
    const base64 = Buffer.from(await response.arrayBuffer()).toString("base64");
    return `data:image/png;base64,${base64}`;
}
