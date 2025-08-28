import {chirps} from "../schema.js";
import type {NewChirp, Chirp} from '../schema.js';
import {db} from "../index.js";
import {eq} from "drizzle-orm";
import {firstOrNull, firstOrThrow} from "../helpers.js";

export async function createChirp(newChirp: NewChirp) {
    const result = await db
        .insert(chirps)
        .values(newChirp)
        .onConflictDoNothing()
        .returning();

    return firstOrThrow<Chirp>(result, "Could not create chirp.");
}

export async function getAllChirps(authorId: string | undefined = undefined): Promise<Chirp[]> {
    if(authorId) {
        return db
            .select()
            .from(chirps)
            .where(eq(chirps.userId, authorId))
    }
    return db.select().from(chirps);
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
