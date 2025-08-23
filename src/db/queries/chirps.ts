import {NewChirp, chirps} from "../schema.js";
import {db} from "../index.js";

export async function createChirp(newChirp: NewChirp) {
    const [result] = await db
        .insert(chirps)
        .values(newChirp)
        .onConflictDoNothing()
        .returning();

    return result;
}


export const deleteAllChirps = async () => {
    await db.delete(chirps).execute();
}