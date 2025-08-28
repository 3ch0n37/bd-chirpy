import type {Request, Response} from "express";
import {respondWithJSON} from "./json.js";
import {BadRequestError, ForbiddenError, NotFoundError, UnauthorizedError} from "../middleware/error.js";
import {createChirp, deleteChirpById, getAllChirps, getChirpById} from "../db/queries/chirps.js";
import {getBearerToken, validateJWT} from "../auth.js";
import {config} from "../config.js";

type Chirp = {
    body: string;
    userId: string;
};

const profanity = [
    'kerfuffle',
    'sharbert',
    'fornax'
]

export const handlerCreateChirp = async (req: Request, res: Response) => {
    const chirp: Chirp = req.body;
    let clean: string;

    const token = getBearerToken(req);
    if (!token) {
        throw new UnauthorizedError("Missing token");
    }
    try {
        chirp.userId = validateJWT(token, config.jwt.secret);
    } catch (e) {
        throw new UnauthorizedError("Invalid token");
    }

    if (!('body' in chirp)) {
        throw new BadRequestError("Missing body");
    } else if (chirp.body.length > 140) {
        throw new BadRequestError("Chirp is too long. Max length is 140");
    } else {
        const words = chirp.body.split(' ');
        for (let i = 0; i < words.length; i++) {
            if (profanity.includes(words[i].toLowerCase())) {
                words[i] = "****";
            }
        }
        clean = words.join(' ')
    }

    chirp.body = clean;

    const newChirp = await createChirp(chirp);

    respondWithJSON(res, 201, newChirp);
};

export async function handlerGetAllChirps(req: Request, res: Response) {
    const authorId = req.query.authorId && typeof req.query.authorId === 'string' ? req.query.authorId : null;
    let sort: 'asc' | 'desc' = 'asc'
    if(req.query.sort && typeof req.query.sort === 'string' && req.query.sort === 'desc') {
        sort = 'desc';
    }
    const chirps = await getAllChirps(authorId, sort);
    respondWithJSON(res, 200, chirps);
}

export async function handlerGetChirpById(req: Request, res: Response) {
    const id = req.params.id;
    const chirp = await getChirpById(id);
    if (!chirp) {
        throw new NotFoundError("Chirp not found");
    }
    respondWithJSON(res, 200, chirp);
}

export async function handlerDeleteChirpById(req: Request, res: Response) {
    const id = req.params.id;
    const chirp = await getChirpById(id);
    if (!chirp) {
        throw new NotFoundError("Chirp not found");
    }
    const token = getBearerToken(req);
    if (!token) {
        throw new UnauthorizedError("Missing token");
    }
    const userId = validateJWT(token, config.jwt.secret);
    if (userId !== chirp.userId) {
        throw new ForbiddenError("Can't delete chirp that doesn't belong to you");
    }
    await deleteChirpById(chirp.id)
    respondWithJSON(res, 204, {});
}
