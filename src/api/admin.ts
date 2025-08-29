import type {Request, Response} from "express";
import {config} from "../config.js";
import {ForbiddenError} from "../middleware/error.js";
import {deleteAllUsers} from "../db/queries/users.js";
import {deleteAllChirps} from "../db/queries/chirps.js";
import {respondWithJSON} from "./json.js";


export const handlerGetMetrics = async () => {
    return new Response(`<html lang="en">
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${config.api.fileServerHits} times!</p>
  </body>
</html>`, {
        status: 200,
        headers: {
            "Content-Type": "text/html; charset=utf-8"
        }
    });
}

export const handlerReset = async () => {
    if(config.platform !== 'dev') {
        throw new ForbiddenError("Forbidden");
    }
    config.api.fileServerHits = 0;
    await deleteAllUsers();
    await deleteAllChirps();
    return Response.json({
        message: "Application successfully reset."
    }, {
        status: 200,
        headers: {
            "Content-Type": "application/json; charset=utf-8"
        }
    });
}