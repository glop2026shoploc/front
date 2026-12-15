/** Règle du programme de fidélité : chaque euro dépensé rapporte 1 point */
export function loyaltyPointsFor(amountInEuros: number): number {
    return Math.max(0, Math.floor(amountInEuros));
}

export function formatLoyaltyPoints(points: number): string {
    return `${points} ${points > 1 ? "points" : "point"} de fidélité`;
}
