const http = require("node:http");

const port = Number(process.env.PORT ?? 4102);

// ---------- Panier ----------

const SHOP_ID = "00000000-0000-0000-0000-00000000000c";
const OTHER_SHOP_ID = "00000000-0000-0000-0000-0000000000ff";
// points : prix en points de fidélité ; null = non payable en points
const products = {
    "00000000-0000-0000-0000-0000000000p1": { shopId: SHOP_ID, name: "Café allongé", price: 2.5, points: 25, stock: 40 },
    "00000000-0000-0000-0000-0000000000p2": { shopId: SHOP_ID, name: "Croissant", price: 1.2, points: null, stock: 0 },
    "00000000-0000-0000-0000-0000000000p3": { shopId: OTHER_SHOP_ID, name: "Baguette", price: 1.1, points: null, stock: 10 },
    "00000000-0000-0000-0000-0000000000p4": { shopId: SHOP_ID, name: "Cookie", price: 1.8, points: null, stock: 20 },
};

/** token → { shopId, items: { productId: quantity } } */
const carts = new Map();

// ---------- Portefeuille ----------

const MAX_BALANCE = 200;
/** token → solde */
const balances = new Map();

/** token → commandes passées depuis le panier */
const placedOrders = new Map();
let nextPickupCode = 100000;

// ---------- Commandes passées ----------

// Mêmes ids que e2e/page-objects/my-orders.page.ts
const CLIENT_AVEC_COMMANDES = "00000000-0000-0000-0000-0000000000c1";
const CLIENT_EN_ERREUR = "00000000-0000-0000-0000-0000000000c3";

function order(orderId, pickupCode, shopId, status, dates) {
    return {
        orderId,
        shopId,
        status,
        pickupCode,
        createdAt: dates.createdAt,
        readyAt: dates.readyAt ?? null,
        pickupDeadline: dates.pickupDeadline ?? null,
        collectedAt: dates.collectedAt ?? null,
        // Détail et total renvoyés par le service, mais que la liste ne doit pas afficher
        totalPrice: 4.6,
        lines: [
            { orderLineId: `${orderId}-1`, productId: "p1", productName: "Baguette tradition", quantity: 2, paymentMode: "CB", unitPrice: 2.3, unitPoints: null },
        ],
    };
}

// Commerces 401, 403 et 404 : ceux du mock catalogue. 999 n'existe pas dans le catalogue.
const orders = [
    order("00000000-0000-0000-0000-0000000000a1", "418203", "401", "IN_PROGRESS", { createdAt: "2026-11-20T09:15:00Z" }),
    order("00000000-0000-0000-0000-0000000000a2", "418204", "401", "PAID", { createdAt: "2026-11-21T08:00:00Z" }),
    order("00000000-0000-0000-0000-0000000000a3", "227514", "403", "READY", {
        createdAt: "2026-11-19T10:00:00Z",
        readyAt: "2026-11-19T15:00:00Z",
        pickupDeadline: "2026-11-21T17:00:00Z",
    }),
    order("00000000-0000-0000-0000-0000000000a4", "903311", "404", "COLLECTED", {
        createdAt: "2026-11-10T10:00:00Z",
        readyAt: "2026-11-10T14:00:00Z",
        pickupDeadline: "2026-11-12T17:00:00Z",
        collectedAt: "2026-11-11T16:30:00Z",
    }),
    order("00000000-0000-0000-0000-0000000000a5", "555000", "999", "COLLECTED", {
        createdAt: "2026-11-01T10:00:00Z",
        collectedAt: "2026-11-02T10:00:00Z",
    }),
    order("00000000-0000-0000-0000-0000000000a6", "771234", "403", "EXPIRED", {
        createdAt: "2026-10-01T10:00:00Z",
        pickupDeadline: "2026-10-03T17:00:00Z",
    }),
];

/** Client identifié par le claim `clientId` du JWT, comme dans le vrai service. */
function clientIdFrom(req) {
    try {
        const token = req.headers.authorization.replace(/^Bearer /, "");
        return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")).clientId;
    } catch {
        return undefined;
    }
}

// ---------- Utilitaires ----------

function send(res, status, body) {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(body === undefined ? undefined : JSON.stringify(body));
}

function readBody(req) {
    return new Promise((resolve) => {
        let body = "";
        req.on("data", (chunk) => (body += chunk));
        req.on("end", () => resolve(JSON.parse(body || "{}")));
    });
}

function toPayload(cart) {
    const items = Object.entries(cart.items).map(([productId, quantity]) => {
        const product = products[productId];
        return {
            productId,
            name: product.name,
            quantity,
            unitPrice: product.price,
            unitPoints: product.points,
            lineTotal: product.price * quantity,
            available: product.stock >= quantity,
            availableQuantity: product.stock,
        };
    });
    const availableItems = items.filter((item) => item.available);
    return {
        orderId: items.length ? "00000000-0000-0000-0000-0000000000c1" : null,
        shopId: items.length ? cart.shopId : null,
        status: "CART",
        items,
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
        total: availableItems.reduce((sum, item) => sum + item.lineTotal, 0),
        hasUnavailableItems: availableItems.length < items.length,
    };
}

const server = http.createServer(async (req, res) => {
    if (req.url === "/") return send(res, 200, { status: "ok" });

    const token = req.headers.authorization;
    if (!token) return send(res, 401);

    if (req.url === "/api/commande/orders" && req.method === "GET") {
        const clientId = clientIdFrom(req);
        if (!clientId) return send(res, 401, { detail: "Token invalide." });
        if (clientId === CLIENT_EN_ERREUR) return send(res, 500, { detail: "Erreur interne." });
        return send(res, 200, clientId === CLIENT_AVEC_COMMANDES ? orders : placedOrders.get(token) ?? []);
    }

    const orderMatch = req.url.match(/^\/api\/commande\/orders\/([^/]+)$/);
    if (orderMatch && req.method === "GET") {
        const clientId = clientIdFrom(req);
        if (!clientId) return send(res, 401, { detail: "Token invalide." });
        if (clientId === CLIENT_EN_ERREUR) return send(res, 500, { detail: "Erreur interne." });
        const found = clientId === CLIENT_AVEC_COMMANDES ? orders.find((o) => o.orderId === orderMatch[1]) : undefined;
        if (!found) return send(res, 404, { detail: "Commande introuvable." });
        return send(res, 200, found);
    }

    if (!carts.has(token)) carts.set(token, { shopId: null, items: {} });
    const cart = carts.get(token);

    const balance = balances.get(token) ?? 0;
    if (req.url === "/api/commande/wallet" && req.method === "GET") return send(res, 200, { balance });

    if (req.url === "/api/commande/wallet/recharge" && req.method === "POST") {
        const { amount } = await readBody(req);
        if (!(amount > 0) || balance + amount > MAX_BALANCE) return send(res, 400);
        balances.set(token, balance + amount);
        return send(res, 200, { balance: balance + amount });
    }

    if (req.url === "/api/commande/cart" && req.method === "GET") return send(res, 200, toPayload(cart));

    if (req.url === "/api/commande/cart" && req.method === "DELETE") {
        carts.delete(token);
        return send(res, 204);
    }

    if (req.url === "/api/commande/cart/checkout" && req.method === "POST") {
        const { paymentMode } = await readBody(req);
        const payload = toPayload(cart);
        if (payload.items.length === 0) {
            return send(res, 409, { code: "INVALID_REQUEST", message: "Votre panier est vide." });
        }
        if (payload.hasUnavailableItems) {
            return send(res, 409, { code: "PRODUCT_UNAVAILABLE", message: "Un article de votre panier n'est plus disponible." });
        }
        if (paymentMode === "WALLET" && balance < payload.total) {
            return send(res, 409, { code: "NOT_ENOUGH_WALLET", message: "Le solde de votre portefeuille est insuffisant." });
        }
        if (paymentMode === "POINTS" && payload.items.some((item) => item.unitPoints === null)) {
            return send(res, 409, { code: "INVALID_REQUEST", message: "Un article de votre panier ne peut pas être payé en points." });
        }
        if (paymentMode === "WALLET") balances.set(token, balance - payload.total);

        const pickupCode = String(nextPickupCode++);
        const placed = {
            orderId: `00000000-0000-0000-0000-000000${pickupCode}`,
            shopId: cart.shopId,
            status: "PAID",
            pickupCode,
            createdAt: new Date().toISOString(),
            readyAt: null,
            pickupDeadline: null,
            collectedAt: null,
            totalPrice: payload.total,
            lines: payload.items.map((item) => ({
                orderLineId: `${pickupCode}-${item.productId}`,
                productId: item.productId,
                productName: item.name,
                quantity: item.quantity,
                paymentMode,
                unitPrice: item.unitPrice,
                unitPoints: item.unitPoints,
            })),
        };
        placedOrders.set(token, [...(placedOrders.get(token) ?? []), placed]);
        carts.delete(token);
        // Comme le service commande : 1 point par euro entier payé avec le portefeuille, rien en points
        const earnedPoints = paymentMode === "WALLET" ? Math.floor(payload.total) : 0;
        return send(res, 201, { ...placed, earnedPoints });
    }

    if (req.url === "/api/commande/cart/items" && req.method === "POST") {
        const { shopId, productId, quantity = 1 } = await readBody(req);
        const product = products[productId];
        if (product.stock === 0) {
            return send(res, 409, { code: "PRODUCT_UNAVAILABLE", message: `${product.name} n'est plus disponible.` });
        }
        if (cart.shopId && cart.shopId !== shopId) {
            return send(res, 409, {
                code: "CART_OTHER_SHOP",
                message: "Votre panier contient déjà des articles d'un autre commerçant. Videz-le pour commander ici.",
            });
        }
        cart.shopId = shopId;
        cart.items[productId] = (cart.items[productId] ?? 0) + quantity;
        return send(res, 200, toPayload(cart));
    }

    const productId = req.url.split("/api/commande/cart/items/")[1];
    if (productId && req.method === "PUT") {
        cart.items[productId] = (await readBody(req)).quantity;
        return send(res, 200, toPayload(cart));
    }
    if (productId && req.method === "DELETE") {
        delete cart.items[productId];
        if (Object.keys(cart.items).length === 0) cart.shopId = null;
        return send(res, 200, toPayload(cart));
    }

    send(res, 404, { error: "Not found" });
});

server.listen(port, () => console.log(`Mock commande API listening on http://localhost:${port}`));