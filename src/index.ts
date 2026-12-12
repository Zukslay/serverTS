import process from 'node:process';
import express from "express";
import path from 'node:path';
import { handlerNumRequest, handlerReadiness, handlerResetNumRequest } from './api/readiness.js';
import { middlewareLogResponses, middlewareMetricsInc, handlerErrorMiddleware } from './api/middleware.js';
import postgres from "postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";
import { config, checkConfig } from "./config.js"
import { handlerCreateUser, handlerDeleteData, handlerLogin, handlerRefresh, handlerRevoke, handlerUpdateUser } from './api/users.js';
import { handlerGetChirp, handlerGetChirps, handlerPostChirp, handlerDeleteChirp } from './api/chirp.js';
import { handlerWebhook } from './api/webhook.js';
import { getAPIKey } from './auth.js';

process.loadEnvFile();



async function main(): Promise<void>{
    checkConfig(config);
    const migrationClient = postgres(config.db.dbURL, { max: 1 });
    await migrate(drizzle(migrationClient), config.db.migrationConfig);
    
    const __dirname = import.meta.dirname;
    const app = express();

    console.log("principal path",path.join(__dirname, "..", "src/app"));
    
    app.use(express.json());
    app.use(middlewareLogResponses);
    app.use("/app", middlewareMetricsInc, express.static(path.join(__dirname, "..", "src/app")), );

    app.get("/api/healthz", handlerReadiness);
    app.get("/admin/metrics", handlerNumRequest);
    app.get("/api/chirps", handlerGetChirps);
    app.get("/api/chirps/:id", handlerGetChirp);

    app.put("/api/users", handlerUpdateUser)

    app.delete("/api/chirps/:id", handlerDeleteChirp)

    app.post("/admin/resetNum", handlerResetNumRequest);
    app.post("/api/chirps", handlerPostChirp);
    app.post("/api/users", handlerCreateUser);
    app.post("/admin/reset", handlerDeleteData);
    app.post("/api/login", handlerLogin);
    app.post("/api/refresh", handlerRefresh)
    app.post("/api/revoke", handlerRevoke)
    app.post("/api/polka/webhooks" ,handlerWebhook)

    app.use(handlerErrorMiddleware);

    app.listen(config.api.port, () => {console.log(`Server is running at http://localhost:${config.api.port}`)});
    
    
    
}

main();
