import type {Request, Response, NextFunction} from "express";
import {config} from "../config.js";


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

export const handlerResetMetrics = (_: Request, res: Response) => {
    config.api.fileServerHits = 0;
    res.set("Content-Type", "text/plain; charset=utf8").send("Metric successfully reset.");
}