import { Request, Response} from "express";
import { read } from "node:fs";
import { validateHeaderName } from "node:http";
type Body = {
    body: string
}
class lengthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "lengthError";
  }
}

type responseData = {
    "cleanedBody": string;
}
type responseError = {
    "error": string;
}

export function handlerValidateChirp(req: Request, res: Response): void{
    try {
      const validatedBody = validateBody(req.body);
      res.header("Content-type", "application/json");
      const resBody: responseData = {
        cleanedBody: validatedBody.body
      }
      res.status(200).send(JSON.stringify(resBody))

    } catch (error) {
        if (error instanceof lengthError){
            const errorBody: responseError = {
                error: "Chirp is too long"
            }
            res.status(400).send(JSON.stringify(errorBody))
        } else {
      res.status(400).send(JSON.stringify({error: "Something went wrong"}));
    }
    }
  } 

function validateBody(body: unknown): Body{
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        throw new TypeError("error serverTS/src/api/validate.ts validateBody function(line 21): body needs to be a js object");
    }

    const obj = body as Record<string, unknown>;

    if (typeof obj.body !== "string"){
        throw new TypeError("error serverTS/src/api/validate.ts validateBody function(line 21): body.body field needs to be a string")
    }

    if (obj.body.length > 140){
        throw new lengthError("error serverTS/src/api/validate.ts validateBody function(line 21): body length longer than 140 chars")
    }

    return {body: filterWords(obj.body)};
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
