import {config} from '../config.js'
import {NextFunction, Request, Response} from "express";

export function middlewareMetricsInc(_: Request, __: Response, next: NextFunction) {
    config.api.fileServerHits++;
    next();
}