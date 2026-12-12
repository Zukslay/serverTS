import { forbidden, notFound } from "../../api/errors.js";
import { db } from "../index.js";
import { chirps, newChirpSelect } from "../schema.js";
import { asc, eq, desc } from "drizzle-orm";

type ChirpsQuery = {
  authorID?: string;
  sort?: string;
};

export async function createChirpDb(body: string, userId: string): Promise<newChirpSelect>{
    const [result] = await db.insert(chirps).values({body: body, userId: userId}).returning();
    return result;
}

export async function deleteChirpDb(chirpId: string, userId: string): Promise<void>{
    const [result] = await db.select().from(chirps).where(eq(chirps.id, chirpId));
    if (!result){
        throw new notFound("chirp not found");
    }
    if (result.userId !== userId){
        throw new forbidden("you are not the author of this chirp");
    }
    await db.delete(chirps).where(eq(chirps.id, chirpId));
}

export async function getChirpsDb(query: ChirpsQuery = {}): Promise<newChirpSelect[]>{
    const { authorID, sort} = query;
    const isDesc = sort === "desc";

    const result = await db
        .select()
        .from(chirps)
        .where(authorID ? eq(chirps.userId, authorID) : undefined)
        .orderBy(isDesc ? desc(chirps.createdAt) : asc(chirps.createdAt))

    return result;
}

export async function getChirpDb(id: string): Promise<newChirpSelect>{
    const [result] = await db.select().from(chirps).where(eq(chirps.id, id));
    return result;
}