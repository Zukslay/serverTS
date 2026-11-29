import { NextFunction, Request, Response} from "express";
import { configurationApi } from "../config.js"; 

export function middlewareLogResponses(req: Request, res: Response, next: NextFunction ): void {
    res.on("finish",() => {
        if (res.statusCode < 200 || res.statusCode > 299 ){
            console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${res.statusCode}`)
        }
    })
    next();
}

export function middlewareMetricsInc(req: Request, res: Response, next: NextFunction): void {
    configurationApi.fileserverHits += 1;
    next();
}

export function handleErrorMiddleware(err: Error, req: Request, res: Response, next: NextFunction): void {
    console.log(err);
    res.status(500).json({"error": "Something went wrong on our end"});
}
