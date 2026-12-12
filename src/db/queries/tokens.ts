import { unauthorized } from "../../api/errors.js";
import { db } from "../index.js";
import { refreshTokens, refreshToken } from "../schema.js";
import { eq } from "drizzle-orm";

const REFRESH_TOKEN_EXPIRATION_TIME = 60*24*60*60*1000;

export async function insertRefreshToken(
    token: string,
    userId: string,
    expiresAt: Date = new Date(Date.now() + REFRESH_TOKEN_EXPIRATION_TIME)
): Promise<void> {
    await db.insert(refreshTokens).values({
        token: token,
        userId: userId,
        expiresAt: expiresAt,
    });
}

export async function lookUpRefreshTokenDb(token: string): Promise<refreshToken> {
    const [tok] = await db.select().from(refreshTokens).where(eq(refreshTokens.token, token));
    if (!tok){
        throw new unauthorized("refresh token doesn't exists")
    }
    if (tok.revoked !== null && tok.revoked < new Date()){
        throw new unauthorized("refresh token revoked")
    }
    return tok
}

export async function deleteRefreshToken(token: string): Promise<refreshToken> {
    const [tok] = await db.update(refreshTokens).set({revoked: new Date()}).where(eq(refreshTokens.token, token)).returning();
    return tok;
}