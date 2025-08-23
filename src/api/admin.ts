import type {Request, Response} from "express";
import {config} from "../config.js";
import {ForbiddenError} from "../middleware/error.js";
import {deleteAllUsers} from "../db/queries/users.js";
import {deleteAllChirps} from "../db/queries/chirps.js";
import {respondWithJSON} from "./json.js";


export const handlerGetMetrics = async (_: Request, res: Response) => {
    res.set("Content-Type", "text/html; charset=utf-8").send(
`<html lang="en">
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${config.api.fileServerHits} times!</p>
  </body>
</html>`
    );
}

export const handlerReset = async (_: Request, res: Response) => {
    if(config.platform !== 'dev') {
        throw new ForbiddenError("Forbidden");
    }
    config.api.fileServerHits = 0;
    await deleteAllUsers();
    await deleteAllChirps();
    respondWithJSON(res,200, {
        message: "Application successfully reset."
    });
}