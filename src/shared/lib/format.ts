const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const dateTime = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

export const formatEuros = (amount: number) => euros.format(amount);
export const formatDateTime = (isoDate: string) => dateTime.format(new Date(isoDate));
export const formatPoints = (points: number) => `${points} ${points > 1 ? "pts" : "pt"}`;