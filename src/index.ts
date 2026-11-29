import process from 'node:process';
import express from "express";
import path from 'node:path';
import { handlerNumRequest, handlerReadiness, handlerResetNumRequest } from './api/readiness.js';
import { middlewareLogResponses, middlewareMetricsInc, handleErrorMiddleware } from './api/middleware.js';
import { handlerValidateChirp } from './api/validate.js';

function main(): void{
    const PORT: string | number = process.env.PORT || 8080;
    const __dirname = import.meta.dirname;
    const app = express();

    console.log("principal path",path.join(__dirname, "..", "src/app"));
    
    app.use(express.json());
    app.use(middlewareLogResponses);
    app.use("/app", middlewareMetricsInc, express.static(path.join(__dirname, "..", "src/app")), );

    app.get("/api/healthz", handlerReadiness);
    app.get("/admin/metrics", handlerNumRequest);
    app.post("/admin/reset", handlerResetNumRequest);
    app.post("/api/validate_chirp", handlerValidateChirp);

    app.use(handleErrorMiddleware);

    app.listen(PORT, () => {console.log(`Server is running at http://localhost:${PORT}`)});
    
    
    
}

main();
