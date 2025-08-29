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

export const handlerCreateChirp = async (req: Request) => {
    const chirp: Chirp = await req.json() as Chirp;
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
        const words: string[] = chirp.body.split(' ');
        for (let i = 0; i < words.length; i++) {
            if (profanity.includes(words[i]!.toLowerCase())) {
                words[i] = "****";
            }
        }
        clean = words.join(' ')
    }

    chirp.body = clean;

    const newChirp = await createChirp(chirp);

    return respondWithJSON(201, newChirp);
};

export async function handlerGetAllChirps(req: Request) {
    const url = new URL(req.url);
    const authorId = url.searchParams.get('authorId') ?? null;
    let sort: 'asc' | 'desc' = 'asc'
    if(url.searchParams.get('sort') === 'desc') {
        sort = 'desc';
    }
    const chirps = await getAllChirps(authorId, sort);
    return respondWithJSON(200, chirps);
}

export async function handlerGetChirpById(req: Request) {
    const {id} = req.params;
    const chirp = await getChirpById(id);
    if (!chirp) {
        throw new NotFoundError("Chirp not found");
    }
    return respondWithJSON(200, chirp);
}

export async function handlerDeleteChirpById(req: Request) {
    const {id} = req.params;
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
    return respondWithJSON(204, {});
}
