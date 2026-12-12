import { db } from "../index.js";
import { refreshTokens, users } from "../schema.js";
import { chirps } from "../schema.js";

export async function deleteDb(): Promise<void> {
    await db.delete(chirps);
    await db.delete(users); 
    await db.delete(refreshTokens);
}