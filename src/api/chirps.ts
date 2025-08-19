import type {Request, Response} from "express";

type Chirp = {
    body: string;
};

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
            responseBody = {valid: true};
        }

        res.header("Content-Type", "application/json");
        res.status(error ? 400 : 200).send(JSON.stringify(responseBody));
     } catch (e) {
        res.status(400).send(JSON.stringify({error: "Something went wrong"}));
     }
};