import type {Request, Response} from "express";

type Chirp = {
    body: string;
};

const profanity = [
    'kerfuffle',
    'sharbert',
    'fornax'
]

export const handlerValidateChirp = (req: Request, res: Response) => {
    try {
        const chirp: Chirp = req.body;
        let responseBody = {}
        let error = false;

        if (!('body' in chirp)) {
            error = true;
            responseBody = {error: "Missing body"};
        } else if (chirp.body.length > 140) {
            error = true;
            responseBody = {error: "Chirp is too long"};
        } else {
            const words = chirp.body.split(' ');
            for (let i = 0; i < words.length; i++) {
                if (profanity.includes(words[i].toLowerCase())) {
                    words[i] = "****";
                }
            }
            responseBody = {
                cleanedBody: words.join(' '),
            };
        }

        res.header("Content-Type", "application/json");
        res.status(error ? 400 : 200).send(JSON.stringify(responseBody));
     } catch (e) {
        res.status(400).send(JSON.stringify({error: "Something went wrong"}));
     }
};