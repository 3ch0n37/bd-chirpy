import type {Request, Response, NextFunction} from "express";
import {config} from "../config.js";
import {ForbiddenError} from "../middleware/error.js";
import {deleteAllUsers} from "../db/queries/users.js";
import {respondWithJSON} from "./json.js";


export const handlerGetMetrics = (_: Request, res: Response) => {
    res.set("Content-Type", "text/html; charset=utf-8").send(
`<html>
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
    respondWithJSON(res,200, {
        message: "Metric successfully reset."
    });
}