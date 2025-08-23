import {Request, Response} from "express";
import {BadRequestError} from "../middleware/error.js";
import {createUser} from "../db/queries/users.js";
import {type NewUser} from "../db/schema.js";
import {isValidEmail} from "../validation.js";

export async function handlerCreateUser(req: Request, res: Response) {
    const newUser: NewUser = req.body;

    if(!('email' in newUser)) {
        throw new BadRequestError("Missing email");
    }
    if(!newUser.email || newUser.email.length > 255 || !isValidEmail(newUser.email)) {
        throw new BadRequestError("Invalid email");
    }
    const result = await createUser(newUser);
    res.status(201).send(result);
}