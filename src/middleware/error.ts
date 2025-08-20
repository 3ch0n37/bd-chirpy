import { Request, Response, NextFunction} from 'express';
import {respondWithError} from '../api/json.js';

export class NotFoundError extends Error {
    constructor(message: string = "Not found") {
        super(message);
    }
}

export class BadRequestError extends Error {
    constructor(message: string = "Bad request") {
        super(message);
    }
}

export class UnauthorizedError extends Error {
    constructor(message: string = "Unauthorized") {
        super(message);
    }
}

export class ForbiddenError extends Error {
    constructor(message: string = "Forbidden") {
        super(message);
    }
}

export function errorMiddleware(
    err: Error,
    _: Request,
    res: Response,
    __: NextFunction
) {
    if(err instanceof BadRequestError) {
        respondWithError(res, 400, err.message);
    } else if (err instanceof UnauthorizedError) {
        respondWithError(res, 401, err.message);
    } else if (err instanceof ForbiddenError) {
        respondWithError(res, 403, err.message);
    } else if (err instanceof NotFoundError) {
        respondWithError(res, 404, err.message);
    } else {
        respondWithError(res, 500, "Internal Server Error");
        console.error(err);
    }
}