import type {Request, Response} from "express";
import {respondWithJSON} from "./json.js";
import {BadRequestError} from "../middleware/error.js";
import {createChirp, getAllChirps} from "../db/queries/chirps.js";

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

    if (!('body' in chirp)) {
        throw new BadRequestError("Missing body");
    } else if (!('userId' in chirp)) {
        throw new BadRequestError("Missing userId");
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

export async function handlerGetAllChirps(_: Request, res: Response) {
    const chirps = await getAllChirps();
    respondWithJSON(res, 200, chirps);
}
