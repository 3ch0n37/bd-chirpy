import type {Request, Response, NextFunction} from "express";
import {config} from "../config.js";


export const handlerGetMetrics = (_: Request, res: Response) => {
    res.set("Content-Type", "text/plain; charset=utf8").send(`Hits: ${config.fileServerHits}`);
}

export const handlerResetMetrics = (_: Request, res: Response) => {
    config.fileServerHits = 0;
    res.set("Content-Type", "text/plain; charset=utf8").send("OK");
}