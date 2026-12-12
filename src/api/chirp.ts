import { NextFunction, Request, Response} from "express";
import { badRequest, notFound } from "./errors.js";
import { assertObj } from "../helpers.js";
import { createChirpDb, getChirpsDb, getChirpDb, deleteChirpDb } from "../db/queries/chirps.js";
import { newChirpSelect } from "../db/schema.js";
import { getBearerToken, validateJWT } from "../auth.js";
import { config, checkConfig } from "../config.js"

type Body = {
    body: string,
}

export async function handlerPostChirp(req: Request, res: Response, next: NextFunction): Promise<void>{
    let validatedBody: Body;
    let resBody: newChirpSelect;
    let token: string;
    checkConfig(config);
    try{
      validatedBody = validateBody(req.body);
      token = getBearerToken(req);
      const {sub} = validateJWT(token, config.secret); // userID is in the sub field of the JWT payload
      resBody = await createChirpDb(validatedBody.body, sub);
      
  } catch (err) {
    return next(err);
  }
  res.header("Content-type", "application/json");
  res.status(201).json(resBody);
}

export async function handlerDeleteChirp(req: Request, res: Response, next: NextFunction): Promise<void>{
    let token: string;
    checkConfig(config);
    try{
        token = getBearerToken(req);
        const {sub} = validateJWT(token, config.secret); // sub is user id
        const chirpId = validateChirpId(req.params.id);
        await deleteChirpDb(chirpId, sub);
    }
    catch (err) {
        return next(err);
    }
    res.header("Content-type", "application/json");
    res.status(204).send()
    
}

export async function handlerGetChirps(req: Request, res: Response, next: NextFunction): Promise<void>{
    let chirps: newChirpSelect[];
    const queryParameters = req.query;
    try{
        chirps = await getChirpsDb(queryParameters);
    } catch (err) {
        return next(err);
    }
    res.header("Content-type", "application/json");
    res.status(200).json(chirps);
}

export async function handlerGetChirp(req: Request, res: Response, next: NextFunction): Promise<void>{
    let chirp: newChirpSelect;
    try{
        const chirpId = validateChirpId(req.params.id);
        chirp = await getChirpDb(chirpId);
        if (!chirp){
            throw new notFound("Chirp not found");
        }
    } catch (err) {
        return next(err);
    }
    res.header("Content-type", "application/json");
    res.status(200).json(chirp);
}

function validateChirpId(id: unknown): string{
    if (Array.isArray(id)){
        id = id[0];
    }
    if (typeof id !== "string"){
        throw new badRequest("Chirp ID must be a string");
    }
    
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!UUID_RE.test(id)) {
        throw new badRequest("Chirp ID must be a valid UUID");
    }
    return id;
}

function validateBody(body: unknown): Body{
    assertObj(body);

    const obj = body as Record<string, unknown>;

    if (typeof obj.body !== "string"){
        throw new badRequest("body.body field needs to be a string")
    }

    const text: string = obj.body.trim();
    if (text.length > 140){
	throw new badRequest("Chirp is too long. Max length is 140")
    }
    if (text.length < 1){
    throw new badRequest("Chirp is too short. Min length is 1")
    }

    //if (typeof obj.userId !== "string"){
    //    throw new badRequest("body.userId field needs to be a string")
    //}
    //const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    //if (!UUID_RE.test(obj.userId)) {
    //    throw new badRequest("userID must be a valid UUID");
    //}

    return {body: filterWords(text)};
}

function filterWords(text: string): string {
    const words: string[] = text.split(" ");
    const badWords: string[] = ["kerfuffle", "sharbert" ,"fornax"];
    const filteredWords: string[] = [];

    for (let word of words){
        if (badWords.includes(word.toLowerCase())){
            filteredWords.push("****")
        } else {
            filteredWords.push(word);
        }
    }
    return filteredWords.join(" ");
}
