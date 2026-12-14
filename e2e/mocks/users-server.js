const http = require("node:http");

const ID = "00000000-0000-0000-0000-000000000101";

const port = Number(process.env.PORT ?? 4101);
const takenEmail = "deja.inscrit@example.com";
const admin = { email: "admin@test.fr", password: "Motdepasse1!" };

const cities = [
    { id: ID, name: "Ville Imaginaire" },
    { id: "00000000-0000-0000-0000-000000000102", name: "Lille" },
];

// Mêmes ids que e2e/page-objects/profile.page.ts
const USER_MULTI_ROLES = "00000000-0000-0000-0000-0000000000a1";
const USER_COMMERCANT_SANS_NUMERO = "00000000-0000-0000-0000-0000000000a2";

const clientInfo = { cityId: ID, cityName: "Lille" };
const merchantInfo = {
    shopId: ID,
    employeeRole: "OWNER",
    addressPayload: { road: "rue Nationale", number: "12", city: "Lille" },
};
const adminInfo = { cityId: ID, cityName: "Ville Imaginaire" };

/** userId → profil complet ; sinon le profil est déduit du rôle du token. */
const profiles = new Map([
    [USER_MULTI_ROLES, { roles: ["CLIENT", "MERCHANT", "ADMIN"], clientInfo, merchantInfo, adminInfo }],
    [USER_COMMERCANT_SANS_NUMERO, {
        roles: ["MERCHANT"],
        merchantInfo: { ...merchantInfo, addressPayload: { road: "place du Théâtre", number: null, city: "Lille" } },
    }],
]);

function claimsFrom(req) {
    try {
        const token = req.headers.authorization.replace(/^Bearer /, "");
        return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    } catch {
        return undefined;
    }
}

function profileFor(claims) {
    const role = claims.role ?? "CLIENT";
    const specific = profiles.get(claims.userId) ?? {
        roles: [role],
        clientInfo: role === "CLIENT" ? clientInfo : null,
        merchantInfo: role === "MERCHANT" ? merchantInfo : null,
        adminInfo: role === "ADMIN" ? adminInfo : null,
    };
    return {
        userId: claims.userId ?? ID,
        userImageUrl: null,
        email: "julie.martin@example.com",
        firstName: "Julie",
        lastName: "Martin",
        clientInfo: null,
        merchantInfo: null,
        adminInfo: null,
        ...specific,
    };
}

function sendJson(res, status, payload) {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(payload));
}

function readBody(req) {
    return new Promise((resolve) => {
        let body = "";
        req.on("data", (chunk) => (body += chunk));
        req.on("end", () => resolve(JSON.parse(body || "{}")));
    });
}

function badRequest(field, message) {
    return { status: 400, problem: { detail: "Requête invalide.", errors: { [field]: message } } };
}

function checkRegistration(url, payload) {
    const account = payload.account ?? {};

    if (account.dataUsageConsent !== true) {
        return badRequest("account.dataUsageConsent", "Le consentement est obligatoire pour créer un compte.");
    }
    if (url.endsWith("/client/register") && !payload.cityId) {
        return badRequest("cityId", "La ville est obligatoire.");
    }
    if (url.endsWith("/shopkeeper/register") && (!payload.categoryId || !payload.address?.road || !payload.address?.cityId)) {
        return badRequest("address", "La catégorie, l'adresse et la ville sont obligatoires.");
    }
    if (account.email === takenEmail) {
        return { status: 409, problem: { detail: "Un compte existe déjà avec cet e-mail." } };
    }
    return null;
}

const server = http.createServer(async (req, res) => {
    if (req.url === "/" && req.method === "GET") return sendJson(res, 200, { status: "ok" });
    if (req.url === "/api/users/cities" && req.method === "GET") return sendJson(res, 200, cities);

    const isRegistration = req.url === "/api/users/client/register" || req.url === "/api/users/shopkeeper/register";
    if (isRegistration && req.method === "POST") {
        const error = checkRegistration(req.url, await readBody(req));
        if (error) return sendJson(res, error.status, error.problem);
        const payload = Buffer.from(JSON.stringify({ shopId: ID })).toString("base64url");
        return sendJson(res, 201, { type: "Bearer", token: `header.${payload}.signature` });
    }

    if (req.url === "/api/users/auth/login" && req.method === "POST") {
        const { email, password, role } = await readBody(req);
        if (email !== admin.email || password !== admin.password || role !== "ADMIN") {
            return sendJson(res, 401, { detail: "Identifiants invalides." });
        }
        const payload = Buffer.from(JSON.stringify({ role: "ADMIN" })).toString("base64url");
        return sendJson(res, 200, { type: "Bearer", token: `header.${payload}.signature` });
    }

    if (req.url === "/api/users/profile/me" && req.method === "GET") {
        const claims = claimsFrom(req);
        if (!claims) return sendJson(res, 401, { detail: "Token invalide." });
        return sendJson(res, 200, profileFor(claims));
    }

    sendJson(res, 404, { detail: "Not found" });
});

server.listen(port, () => {
    console.log(`Mock users API listening on http://localhost:${port}`);
});