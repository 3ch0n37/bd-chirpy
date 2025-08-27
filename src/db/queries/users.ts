import { db } from '../index.js';
import {type NewUser, refresh_tokens, users} from "../schema.js";
import {eq} from "drizzle-orm";

export async function createUser(newUser: NewUser) {
    const [result] = await db
        .insert(users)
        .values(newUser)
        .onConflictDoNothing()
        .returning();
    return result;
}

export async function getUserByEmail(email: string) {
    return db
        .select()
        .from(users)
        .where(eq(users.email, email))
}

export async function deleteAllUsers() {
    await db.delete(users).execute();
}


