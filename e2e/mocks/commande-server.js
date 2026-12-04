const http = require("node:http");

// Mock du service commande pour les tests e2e : un portefeuille par token.
const port = Number(process.env.PORT ?? 4102);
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

const server = http.createServer(async (req, res) => {
    if (req.url === "/") return send(res, 200, { status: "ok" });

    const token = req.headers.authorization;
    if (!token) return send(res, 401);
    const balance = balances.get(token) ?? 0;

    if (req.url === "/api/commande/wallet" && req.method === "GET") {
        return send(res, 200, { balance });
    }

    if (req.url === "/api/commande/wallet/recharge" && req.method === "POST") {
        const { amount } = await readBody(req);
        if (!(amount > 0) || balance + amount > MAX_BALANCE) return send(res, 400);
        balances.set(token, balance + amount);
        return send(res, 200, { balance: balance + amount });
    }

    send(res, 404);
});

server.listen(port, () => console.log(`Mock commande sur http://localhost:${port}`));
