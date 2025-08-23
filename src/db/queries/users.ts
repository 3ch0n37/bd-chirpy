import { db } from '../index.js';
import {type NewUser, users} from "../schema.js";

export async function createUser(newUser: NewUser) {
    const [result] = await db
        .insert(users)
        .values(newUser)
        .onConflictDoNothing()
        .returning();
    return result;
}

export async function deleteAllUsers() {
    await db.delete(users).execute();
}
