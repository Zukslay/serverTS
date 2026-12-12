import { NextFunction, Request, Response} from "express";
import { config } from "../config.js"; 
import { badRequest, forbidden, notFound, unauthorized } from "./errors.js";

export function middlewareLogResponses(req: Request, res: Response, next: NextFunction ): void {
    res.on("finish",() => {
        if (res.statusCode < 200 || res.statusCode > 299 ){
            console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${res.statusCode}`)
        }
    })
    next();
}

export function middlewareMetricsInc(req: Request, res: Response, next: NextFunction): void {
    config.api.fileserverHits += 1;
    next();
}

export function handlerErrorMiddleware(err: Error, req: Request, res: Response, next: NextFunction): void {
    if (err instanceof badRequest){
        res.status(400).json({error: err.message});
        return;
    } else if (err instanceof unauthorized){
        res.status(401).json({error: err.message});
        return;
    } else if (err instanceof forbidden){
        res.status(403).json({error: err.message});
        return;
    } else if (err instanceof notFound){
        res.status(404).json({error: err.message});
        return;
    }
    res.status(500).json({error: err.message});
    return;
}
