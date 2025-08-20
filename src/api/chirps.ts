import type {Request, Response} from "express";
import {respondWithJSON} from "./json.js";
import {BadRequestError} from "../middleware/error.js";

type Chirp = {
    body: string;
};

const profanity = [
    'kerfuffle',
    'sharbert',
    'fornax'
]

export const handlerValidateChirp = (req: Request, res: Response) => {
    const chirp: Chirp = req.body;
    let clean: string;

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

    respondWithJSON(res, 200, {
        cleanedBody: clean,
    });
};