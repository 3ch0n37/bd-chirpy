import {Request, Response} from "express";
import {BadRequestError} from "../middleware/error.js";
import {createUser} from "../db/queries/users.js";
import type {NewUser, User, UserResponse} from "../db/schema.js";
import {isValidEmail} from "../validation.js";
import {hashPassword} from "../auth.js";
import {respondWithJSON} from "./json.js";

type NewUserBody = {
    email: string;
    password: string;
}

export async function handlerCreateUser(req: Request, res: Response) {
    const newUser: NewUserBody = req.body;

    if (!('email' in newUser)) {
        throw new BadRequestError("Missing email");
    }
    if (!('password' in newUser)) {
        throw new BadRequestError("Missing password");
    }
    if (!newUser.email || newUser.email.length > 255 || !isValidEmail(newUser.email)) {
        throw new BadRequestError("Invalid email");
    }
    const userRecord: NewUser = {
        email: newUser.email,
        passwordHash: await hashPassword(newUser.password),
    }
    const result: User = await createUser(userRecord);
    respondWithJSON(res, 201, {
        id: result.id,
        email: result.email,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
    } satisfies UserResponse);
}

