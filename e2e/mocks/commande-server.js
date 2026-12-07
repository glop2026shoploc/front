const http = require("node:http");

const port = Number(process.env.PORT ?? 4102);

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

/** Client identifié par le claim `sub` du JWT, comme dans le vrai service. */
function clientIdFrom(req) {
    try {
        const token = req.headers.authorization.replace(/^Bearer /, "");
        return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")).sub;
    } catch {
        return undefined;
    }
}

function sendJson(res, status, payload) {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
    if (req.url === "/" && req.method === "GET") return sendJson(res, 200, { status: "ok" });

    if (req.url === "/orders" && req.method === "GET") {
        const clientId = clientIdFrom(req);
        if (!clientId) return sendJson(res, 401, { detail: "Token manquant." });
        if (clientId === CLIENT_EN_ERREUR) return sendJson(res, 500, { detail: "Erreur interne." });
        return sendJson(res, 200, clientId === CLIENT_AVEC_COMMANDES ? orders : []);
    }

    const orderMatch = req.url.match(/^\/orders\/([^/]+)$/);
    if (orderMatch && req.method === "GET") {
        const clientId = clientIdFrom(req);
        if (!clientId) return sendJson(res, 401, { detail: "Token manquant." });
        if (clientId === CLIENT_EN_ERREUR) return sendJson(res, 500, { detail: "Erreur interne." });
        const found = clientId === CLIENT_AVEC_COMMANDES ? orders.find((o) => o.orderId === orderMatch[1]) : undefined;
        if (!found) return sendJson(res, 404, { detail: "Commande introuvable." });
        return sendJson(res, 200, found);
    }

    sendJson(res, 404, { detail: "Not found" });
});

server.listen(port, () => {
    console.log(`Mock commande API listening on http://localhost:${port}`);
});
