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