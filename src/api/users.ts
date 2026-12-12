import { NextFunction, Request, Response} from "express";
import { assertObj, line } from "../helpers.js";
import { badRequest, forbidden, unauthorized } from "./errors.js";
import { createUserDb, getUserByEmailDb, UserResponse, updateUserDb } from "../db/queries/users.js";
import { config, checkConfig } from "../config.js"
import { deleteDb } from "../db/queries/deleteAll.js";
import { checkPasswordHash, getBearerToken, makeJWT, makeRefreshToken, validateJWT } from "../auth.js";
import { newUserSelect, refreshToken } from "../db/schema.js";
import { deleteRefreshToken, insertRefreshToken, lookUpRefreshTokenDb } from "../db/queries/tokens.js";

type BodyUser = {
    email: string,
    password: string,
}
type BodyLogin = {
    email: string,
    password: string,
}


export async function handlerCreateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    let userResponse: UserResponse | undefined;
    try{
        const body = validateBodyUser(req.body);
        userResponse = await createUserDb(body.email, body.password);
        if (!userResponse) {
            throw new badRequest("User already exists");
        }
    }
    catch (err) {
        return next(err);
    }
    res.status(201).send(JSON.stringify(userResponse));
}

export async function handlerLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
    let userData: newUserSelect | undefined;
    let userResponse: UserResponse & {token: string, refreshToken: string};
    checkConfig(config);
    try{
        const validatedReq = validateBodyLogin(req.body);
        userData = await getUserByEmailDb(validatedReq.email);
        if (!userData) {
            throw new unauthorized("incorrect email or password");
        }
        if(!(await checkPasswordHash(validatedReq.password, userData.password))) {
            throw new unauthorized("incorrect email or password");
        }
        
        const refreshToken = makeRefreshToken();
        await insertRefreshToken(refreshToken, userData.id);
        userResponse = {
            id: userData.id,
            createdAt: userData.createdAt,
            updatedAt: userData.updatedAt,
            email: userData.email,
            isChirpyRed: userData.isChirpyRed,
            token: makeJWT(userData.id, 3600, config.secret),
            refreshToken: refreshToken
        };
    }
    catch (err) {
        return next(err);
    }
    res.status(200).send(JSON.stringify(userResponse));
}

export async function handlerDeleteData(req: Request, res: Response, next: NextFunction): Promise<void>{
    try{
        if (config.api.platform !== "dev") {
            throw new forbidden("Deleting data is only allowed in dev mode");
        }
        await deleteDb();
        res.status(200).send();
    }
    catch (err) {
        next(err)
    }
}

export async function handlerRefresh(req: Request, res: Response, next: NextFunction): Promise<void>{
    let token: string;
    let response: {token: string};
    let tokenData: refreshToken;
    checkConfig(config);
    try{
        token = getBearerToken(req);
        tokenData = await lookUpRefreshTokenDb(token);
        response = {
            token: makeJWT(tokenData.userId, 3600, config.secret) //access token
        };
    }
    catch(err){
        return next(err)
    }
    res.status(200).json(response)
}

export async function handlerRevoke(req: Request, res: Response, next: NextFunction): Promise<void>{
    let token: string;
    try{
        token = getBearerToken(req);
        await deleteRefreshToken(token);
    }
    catch(err){
        return next(err);
    }
    res.status(204).send();
}

export async function handlerUpdateUser(req: Request, res: Response, next: NextFunction): Promise<void>{
    let token: string
    let response: UserResponse
    checkConfig(config)
    try{
        token = getBearerToken(req);
        const body = validateBodyUser(req.body);
        const {sub} = validateJWT(token, config.secret);
        const userData = await updateUserDb(sub, body.email, body.password);
        if (!userData){
            throw new Error("something gone wrong with the database")
        }
        response = {
            id: userData.id,
            createdAt: userData.createdAt,
            updatedAt: userData.updatedAt,
            email: userData.email,
            isChirpyRed: userData.isChirpyRed
        }

    }
    catch(err){
        return next(err);
    }
    res.status(200).json(response)
}

function validateBodyUser(obj: unknown): BodyUser {
    assertObj(obj);

    const objx = obj as Record<string, unknown>;

    if (typeof objx.email !== "string"){
        throw new badRequest("email must be a string");
    };

    const password = validatePassword(objx.password);

    return {email: objx.email, password: password};
}

function validateBodyLogin(obj: unknown): BodyLogin {
    assertObj(obj);

    const objx = obj as Record<string, unknown>;

    if (typeof objx.email !== "string"){
        throw new badRequest("email must be a string");
    };

    const password = validatePassword(objx.password);

    //let expiresInSeconds: number | undefined;

    //if (objx.expiresInSeconds === undefined) {
    //    expiresInSeconds = 3600; // default to 1 hour if not provided
    //}else if (typeof objx.expiresInSeconds !== "number" || !Number.isInteger(objx.expiresInSeconds)) {
    //    throw new badRequest("expiresInSeconds must be an integer");
    //}else if ( objx.expiresInSeconds <= 0 || objx.expiresInSeconds > 3600) {
    //    expiresInSeconds = 3600; // default to 1 hour if not provided or invalid
    //}else {
    //    expiresInSeconds = objx.expiresInSeconds;
    //}

    return {email: objx.email, password: password};
}

function validatePassword(password: unknown): string {
    if (typeof password !== "string"){
        throw new badRequest("password must be a string");
    }

    // functionality to check password length is commented out for now, but can be re-enabled if needed
    //if (password.length < 8){
    //    throw new badRequest("password must be at least 8 characters long");
    //}

    return password;
}