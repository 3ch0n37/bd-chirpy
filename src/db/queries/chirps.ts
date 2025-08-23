import {chirps} from "../schema.js";
import type {NewChirp, Chirp} from '../schema.js';
import {db} from "../index.js";

export async function createChirp(newChirp: NewChirp) {
    const [result] = await db
        .insert(chirps)
        .values(newChirp)
        .onConflictDoNothing()
        .returning();

    return result;
}

export async function getAllChirps(): Promise<Chirp[]> {
    return db.select().from(chirps);
}

export const deleteAllChirps = async () => {
    await db.delete(chirps).execute();
}