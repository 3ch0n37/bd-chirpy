import * as bcrypt from "bcrypt";
import jwt, {type JwtPayload} from "jsonwebtoken";
import {Request} from "express";
import * as crypto from "node:crypto";

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
}

type MyJwtPayload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

export function makeJWT(userID: string, expiresIn: number, secret: string): string {
    const now = Math.floor(Date.now() / 1000);
    const payload: MyJwtPayload = {
        iss: "chirpy",
        sub: userID,
        iat: now,
        exp: now + expiresIn,
    }
    return jwt.sign(payload, secret);
}

export function validateJWT(token: string, secret: string): string {
    const decoded = jwt.verify(token, secret) as MyJwtPayload;
    if (!decoded.sub) {
        throw new Error("Invalid token");
    }
    return decoded.sub;
}

export function getBearerToken(req: Request) {
    const authHeader = req.get("Authorization");
    if (!authHeader) {
        throw new Error("Authorization header missing");
    }
    const [type, token] = authHeader.split(" ");
    if (type !== "Bearer" || !token || token.length < 2) {
        throw new Error("Invalid authorization header");
    }
    return token;
}

export function makeRefreshToken(): string {
    return crypto.randomBytes(32).toString("hex");
}
