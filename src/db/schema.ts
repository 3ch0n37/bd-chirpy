import {boolean, pgTable, timestamp, uuid, varchar} from "drizzle-orm/pg-core";

export const users = pgTable('users', {
    id: uuid('id').primaryKey().defaultRandom(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
    email: varchar("email", {length: 255}).notNull().unique(),
    passwordHash: varchar("password_hash", {length: 255}).default('unset').notNull(),
    isChirpyRed: boolean("is_chirpy_red").default(false),
})

export type NewUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type UserResponse = Omit<User, 'passwordHash'> & {token?: string};

export const chirps = pgTable('chirps', {
    id: uuid('id').primaryKey().defaultRandom(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
    userId: uuid('user_id')
        .notNull()
        .references(() => users.id, {onDelete: "cascade"}),
    body: varchar("text", {length: 255}).notNull(),
})

export type NewChirp = typeof chirps.$inferInsert;
export type Chirp = typeof chirps.$inferSelect;

export const refresh_tokens = pgTable('refresh_tokens', {
    token: varchar('token', {length: 255}).primaryKey(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
    userId: uuid('user_id')
        .notNull()
        .references(() => users.id, {onDelete: "cascade"}),
    expiresAt: timestamp('expires_at').notNull(),
    revokedAt: timestamp('revoked_at'),
})
