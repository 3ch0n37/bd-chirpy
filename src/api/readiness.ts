import type {Request, Response} from "express";

export const handlerReadiness = async (_: Request, res: Response) => {
    res.set("Content-Type", "text/plain; charset=utf8");
    res.status(200).send("OK");
}
