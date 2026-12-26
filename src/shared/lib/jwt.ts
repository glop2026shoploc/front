export function decodeJwtPayload(token: string): Record<string, unknown> | undefined {
    try {
        return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    } catch {
        return undefined;
    }
}