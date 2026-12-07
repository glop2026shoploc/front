const http = require("node:http");

// Mock du service commande pour les tests e2e : un panier et un portefeuille par token, sans vraie règle métier.
const port = Number(process.env.PORT ?? 4102);

const SHOP_ID = "00000000-0000-0000-0000-00000000000c";
const OTHER_SHOP_ID = "00000000-0000-0000-0000-0000000000ff";
const products = {
    "00000000-0000-0000-0000-0000000000p1": { shopId: SHOP_ID, name: "Café allongé", price: 2.5, stock: 40 },
    "00000000-0000-0000-0000-0000000000p2": { shopId: SHOP_ID, name: "Croissant", price: 1.2, stock: 0 },
    "00000000-0000-0000-0000-0000000000p3": { shopId: OTHER_SHOP_ID, name: "Baguette", price: 1.1, stock: 10 },
};

/** token → { shopId, items: { productId: quantity } } */
const carts = new Map();

const MAX_BALANCE = 200;
/** token → solde */
const balances = new Map();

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
            unitPoints: null,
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
