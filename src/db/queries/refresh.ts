import {db} from "../index.js";
import {refresh_tokens, users} from "../schema.js";
import {config} from "../../config.js";
import {and, eq, gt, isNull} from "drizzle-orm";
import {firstOrNull} from "../helpers.js";

export async function saveRefreshToken(userId: string, refreshToken: string) {
    const rows = await db.insert(refresh_tokens).values({
        token: refreshToken,
        userId: userId,
        expiresAt: new Date(Date.now() + config.jwt.refreshDuration),
        revokedAt: null,
    }).returning();
    return rows.length > 0;
}

export async function revokeRefreshToken(refreshToken: string) {
    const rows = await db
        .update(refresh_tokens)
        .set({
            revokedAt: new Date(),
        })
        .where(eq(refresh_tokens.token, refreshToken))
        .returning();
    if(rows.length === 0) {
        throw new Error("Could not revoke refresh token.");
    }
    return rows.length > 0;
}

export async function userForRefreshToken(refreshToken: string) {
    const result = await db
        .select({user: users})
        .from(users)
        .innerJoin(refresh_tokens, eq(users.id, refresh_tokens.userId))
        .where(and(
            eq(refresh_tokens.token, refreshToken),
            isNull(refresh_tokens.revokedAt),
            gt(refresh_tokens.expiresAt, new Date())
        ))

    return firstOrNull(result)
}
