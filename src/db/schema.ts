import { pgTable, timestamp, varchar, uuid, boolean, PgBoolean } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
  email: varchar("email", { length: 256 }).unique().notNull(),
  password: varchar("password", { length: 256 }).notNull().default('unset'),
  isChirpyRed: boolean("is_chirpy_red").notNull().default(false)
});

export const chirps = pgTable("chirps",{
    id: uuid("id").primaryKey().defaultRandom(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
    body: varchar("body", {length: 140}).notNull(),
    userId: uuid("user_id").references(() => users.id, {onDelete: "cascade"}).notNull()
});

export const refreshTokens = pgTable("refresh_tokens",{
    id: uuid("id").primaryKey().defaultRandom(),
    token: varchar("token", {length: 256}).notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
    userId: uuid("user_id").references(() => users.id, {onDelete: "cascade"}).notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    revoked: timestamp("revoked").default(sql`NULL`),
});



export type newUserInsert = typeof users.$inferInsert;
export type newUserSelect = typeof users.$inferSelect;
export type newChirpInsert = typeof chirps.$inferInsert;
export type newChirpSelect = typeof chirps.$inferSelect
export type refreshToken = typeof refreshTokens.$inferSelect