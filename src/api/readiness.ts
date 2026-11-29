import { Request, Response} from "express";
import { configurationApi } from "../config.js";

export function handlerReadiness(req: Request, res: Response): void {
    res.set({
  'Content-Type': "text/plain; charset=utf-8",
});
    res.send("OK")
}

export function handlerNumRequest(req:Request, res: Response): void {
  res.set({
  'Content-Type': "text/html; charset=utf-8",
});
  res.send(`<html>
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${configurationApi.fileserverHits} times!</p>
  </body>
</html>`)
}

export function handlerResetNumRequest(req:Request, res: Response): void {
  configurationApi.fileserverHits = 0;
  res.sendStatus(200);
}