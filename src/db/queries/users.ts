import { hashPassword } from "../../auth.js";
import { db } from "../index.js";
import { newUserSelect, users } from "../schema.js";
import { eq } from "drizzle-orm";

export type UserResponse = Omit<newUserSelect, "password">;

export async function createUserDb(mail: string, password: string): Promise<UserResponse | undefined> {
    const hashedPassword = await hashPassword(password);
    const [result] = await db
        .insert(users)
        .values({email: mail, password: hashedPassword})
        .onConflictDoNothing()
        .returning({
                id: users.id,
                createdAt: users.createdAt, 
                updatedAt: users.updatedAt, 
                email: users.email,
                isChirpyRed: users.isChirpyRed});
    return result;
}

export async function updateUserDb(id: string, mail: string, password: string): Promise<UserResponse | undefined> {
    const hashedPassword = await hashPassword(password);
    const [result] = await db
        .update(users)
        .set({email:mail, password: hashedPassword})
        .where(eq(users.id, id))
        .returning();
    return result;
}

export async function updateToChirpyRed(id: string): Promise<UserResponse | undefined> {
    const [result] = await db
        .update(users)
        .set({isChirpyRed: true})
        .where(eq(users.id, id))
        .returning();
    
    return result;
}

export async function getUserByEmailDb(mail: string): Promise<newUserSelect | undefined> {
    const [result] = await db.select().from(users).where(eq(users.email, mail));
    return result;
}

export async function deleteUsersDb(): Promise<void> {
    await db.delete(users);
}