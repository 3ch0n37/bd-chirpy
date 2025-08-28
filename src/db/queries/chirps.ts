import {chirps} from "../schema.js";
import type {NewChirp, Chirp} from '../schema.js';
import {db} from "../index.js";
import {desc, eq} from "drizzle-orm";
import {firstOrNull, firstOrThrow} from "../helpers.js";

export async function createChirp(newChirp: NewChirp) {
    const result = await db
        .insert(chirps)
        .values(newChirp)
        .onConflictDoNothing()
        .returning();

    return firstOrThrow<Chirp>(result, "Could not create chirp.");
}

export async function getAllChirps(authorId: string | null = null, sort: 'asc' | 'desc' = 'asc'): Promise<Chirp[]> {
    let query: any = db
        .select()
        .from(chirps)
    if(authorId) {
        query = query.where(eq(chirps.userId, authorId))
    }
    if(sort === 'desc') {
        return query.orderBy(desc(chirps.createdAt))
    }
    return query.orderBy(chirps.createdAt);
}

export async function getChirpById(id: string): Promise<Chirp | null> {
    const result = await db
        .select()
        .from(chirps)
        .where(eq(chirps.id, id))
    return firstOrNull<Chirp>(result);
}

export const deleteAllChirps = async () => {
    await db.delete(chirps).execute();
}

export const deleteChirpById = async (id: string) => {
    await db.delete(chirps).where(eq(chirps.id, id)).execute();
}
