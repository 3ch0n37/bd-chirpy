import { db } from '../index.js';
import {type NewUser, User, users} from "../schema.js";
import {eq} from "drizzle-orm";
import {firstOrNull} from "../helpers.js";

export async function createUser(newUser: NewUser) {
    const result = await db
        .insert(users)
        .values(newUser)
        .onConflictDoNothing()
        .returning();
    return firstOrNull<User>(result);
}

export async function getUserByEmail(email: string) {
    return db
        .select()
        .from(users)
        .where(eq(users.email, email))
}

export async function getUserById(id: string) {
    const result = await db
        .select()
        .from(users)
        .where(eq(users.id, id))
    return firstOrNull<User>(result);
}

export async function updateUser(id: string, newUser: NewUser) {
    const result = await db
        .update(users)
        .set(newUser)
        .where(eq(users.id, id))
        .returning();
    return firstOrNull(result);
}

export async function deleteAllUsers() {
    await db.delete(users).execute();
}

export async function upgradeToRed(user_id: string) {
    const result = await db
        .update(users)
        .set({
            isChirpyRed: true
        })
        .where(eq(users.id, user_id))
        .returning();
    return firstOrNull(result);
}
