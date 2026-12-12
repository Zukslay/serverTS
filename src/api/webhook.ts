import { NextFunction, Request, Response} from "express";
import { badRequest, notFound } from "./errors.js";
import { assertObj } from "../helpers.js";
import { getAPIKey, getBearerToken, validateJWT } from "../auth.js";
import { config, checkConfig } from "../config.js"
import { updateToChirpyRed } from "../db/queries/users.js";

type Body = {
    event: "user.upgraded" | any;
    data: {
        userId: string
    }
}

export async function handlerWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try{
        await getAPIKey(req);
        const body = validateBody(req.body);
        if (body.event !== "user.upgraded"){
            res.status(204).send();
            return;
        }
        const user = await updateToChirpyRed(body.data.userId);
        if (!user) {
            throw new notFound("user not found");
        }
    }
    catch(err){
        return next(err);
    }
    res.status(204).send()
}

function validateBody(body: unknown): Body {
  assertObj(body);
  const obj = body as Record<string, unknown>;

  if (obj.data === undefined) {
    throw new badRequest("data field required");
  }
  assertObj(obj.data);

  if (typeof obj.data.userId !== "string") {
    throw new badRequest("data.userId must be a string");
  }

  return { event: obj.event, data: { userId: obj.data.userId } };
}