const http = require("node:http");

const port = Number(process.env.PORT ?? 4103);

// Mêmes ids que e2e/page-objects/cart.page.ts et profile.page.ts
const CLIENT_150_POINTS = "00000000-0000-0000-0000-0000000000f1";
const CLIENT_FIDELITY_EN_ERREUR = "00000000-0000-0000-0000-0000000000f3";
const CLIENT_VFP = "00000000-0000-0000-0000-0000000000f4";

/** clientId → compte fidélité ; un client absent n'a pas de compte fidélité (404) */
const accounts = new Map([
    [CLIENT_150_POINTS, { pointsBalance: 150, VFP: false }],
    [CLIENT_VFP, { pointsBalance: 1200, VFP: true }],
]);

/** Client identifié par le claim `clientId` du JWT, comme dans le vrai service. */
function clientIdFrom(req) {
    try {
        const token = req.headers.authorization.replace(/^Bearer /, "");
        return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")).clientId;
    } catch {
        return undefined;
    }
}

function send(res, status, body) {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(body === undefined ? undefined : JSON.stringify(body));
}

const server = http.createServer((req, res) => {
    if (req.url === "/") return send(res, 200, { status: "ok" });
    if (!req.headers.authorization) return send(res, 401);

    if (req.url === "/api/fidelity/loyalty-account/account" && req.method === "GET") {
        const clientId = clientIdFrom(req);
        if (!clientId) return send(res, 403);
        if (clientId === CLIENT_FIDELITY_EN_ERREUR) return send(res, 500);
        if (!accounts.has(clientId)) return send(res, 404);
        return send(res, 200, accounts.get(clientId));
    }

    send(res, 404, { error: "Not found" });
});

server.listen(port, () => console.log(`Mock fidelity API listening on http://localhost:${port}`));
