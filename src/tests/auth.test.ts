import { describe, expect, it, beforeAll } from 'vitest';
import {makeJWT, validateJWT, hashPassword, verifyPassword} from '../auth';
import jwt from "jsonwebtoken";

describe("Password hashing", () => {
    const password1 = "correct horse battery staple";
    const password2 = "other password";
    let hash1 = "";
    let hash2 = "";
    let emptyHash = "";

    beforeAll(async () => {
        hash1 = await hashPassword(password1);
        hash2 = await hashPassword(password2);
        emptyHash = await hashPassword("");
    })

    it("should return true for the correct password", async () => {
        const result = await verifyPassword(password1, hash1);
        expect(result).toBe(true);
    })

    it("should return false for the incorrect password", async () => {
        const result = await verifyPassword(password2, hash1);
        expect(result).toBe(false);
    })

    it("should correctly handle empty passwords", async () => {
        // This is handled elsewhere, empty passwords are not allowed.
        const result = await verifyPassword("", emptyHash);
        expect(result).toBe(true);
    })
})

describe("JWT issuing and validation", () => {
    const userId = "1234567890";
    const secret = "my-secret";
    let now: number;
    const expiresIn = 60 * 60 * 24;
    let token = "";

    beforeAll(() => {
        now = Math.floor(Date.now() / 1000);
        token = makeJWT(userId, expiresIn, secret);
    })

    it("should validate a JWT", () => {
        const decoded = validateJWT(token, secret);
        expect(decoded).toBe(userId);
    });

    it("should reject an expired JWT", () => {
        const iat = Math.floor(Date.now() / 1000) - expiresIn - 1;
        const payload = {
            iss: "chirpy",
            sub: userId,
            iat: iat,
            exp: iat + expiresIn,
        }
        const expiredToken = jwt.sign(payload, secret);
        expect(() => validateJWT(expiredToken, secret)).toThrowError("jwt expired");
    });

    it("should reject a JWT with an invalid signature", () => {
        const token = makeJWT(userId, expiresIn, "wrong-secret");
        expect(() => validateJWT(token, secret)).toThrowError("invalid signature");
    })
})
