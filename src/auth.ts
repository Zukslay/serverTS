import {hash, verify} from "argon2";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { badRequest, unauthorized } from "./api/errors.js";
import { Request } from "express";
import crypto from "crypto";
import { config, checkConfig } from "./config.js"

type Payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;
type PayloadPick = {sub: string};

export async function getAPIKey(req: Request): Promise<string>{
    checkConfig(config)
    const authorization = req.get("Authorization");
    const key = extractAPIKey(authorization);
    if (!key){
        throw new badRequest("API key is missing");
    }

    if (key !== config.polkaKey){
        throw new unauthorized("wrong API key");
    }
    return key;
}

export async function hashPassword(password: string): Promise<string> {
    return await hash(password);
}

export async function checkPasswordHash(password: string, hash: string): Promise<boolean> {
    return await verify(hash, password);
}

export function extractBearerToken(authorization: string | undefined): string {
    if (!authorization) {
        throw new unauthorized("Authorization header is missing");
    }
    if (!authorization.startsWith("Bearer ")) {
        throw new unauthorized("Invalid authorization header");
    }
    return authorization.substring(7).trim();
}
export function extractAPIKey(authorization: string | undefined): string {
    if (!authorization) {
        throw new unauthorized("Authorization header API is missing");
    }
    if (!authorization.startsWith("ApiKey ")) {
        throw new unauthorized("Invalid authorization header API");
    }
    return authorization.substring(7).trim();
}

export function getBearerToken(req: Request): string {
    const authorization = req.get("Authorization");

    const token = extractBearerToken(authorization);
    if (!token) {
        throw new badRequest("Bearer token is missing");
    }
    return token;
}

export function makeRefreshToken(): string {
    const randomBytes = crypto.randomBytes(32);
    return randomBytes.toString("hex");
}


export function makeJWT(userID: string, expiresIn: number, secret: string): string {
    const iat = Math.floor(Date.now() / 1000);
    const payload: Payload = {
        iss: "chirp",
        sub: userID,
        iat: iat,
        exp: iat + expiresIn
    };
    return jwt.sign(payload, secret);
}
    
export function validateJWT(token: string, secret: string): PayloadPick {
    let tokenVerified: string | jwt.JwtPayload;
    try {
        tokenVerified = jwt.verify(token, secret, { algorithms: ["HS256"] });
    } catch (e) {
        // Cubre "jwt malformed", "jwt expired", "invalid signature", "jwt not active", etc.
        if (e instanceof jwt.JsonWebTokenError) {
            throw new unauthorized("invalid token");
        }
        // Cualquier cosa rara que no sea de jwt → relanzar
        throw e instanceof Error ? e : new Error(`${e}`);
    }
    
    if (typeof tokenVerified === "string") {
        console.log("Token verified is a string, which is unexpected");
        console.log("Token verified:", tokenVerified);
        throw new Error("Invalid token");
    }
    if ( typeof tokenVerified.sub !== "string" || tokenVerified.sub.trim() === "") {
        console.log("Token verified does not have a 'sub' property, which is unexpected");
        console.log("Token verified:", tokenVerified);
        throw new Error("Invalid token");
    }
    return {sub: tokenVerified.sub}
}

