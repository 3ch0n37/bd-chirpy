import {Request, Response} from "express";
import {UnauthorizedError, BadRequestError} from "../middleware/error.js";
import {createUser, getUserByEmail} from "../db/queries/users.js";
import type {NewUser, User, UserResponse} from "../db/schema.js";
import {isValidEmail} from "../validation.js";
import {hashPassword, verifyPassword} from "../auth.js";
import {respondWithJSON} from "./json.js";

type NewUserBody = {
    email: string;
    password: string;
}

const toUserResponse = (user: User): UserResponse => {
    const {passwordHash, ...rest} = user;
    return rest
};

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
    respondWithJSON(res, 201, toUserResponse(result));
}

export async function handlerLogin(req: Request, res: Response) {
    const credentials: NewUserBody = req.body;
    if (!credentials.email || !credentials.password) {
        throw new UnauthorizedError("Missing email or password");
    }
    if (!isValidEmail(credentials.email)) {
        throw new UnauthorizedError("Incorrect email or password");
    }
    const userList = await getUserByEmail(credentials.email);
    if (userList.length !== 1) {
        throw new UnauthorizedError("Incorrect email or password");
    }
    const user = userList[0];
    if (!(await verifyPassword(credentials.password, user.passwordHash))) {
        throw new UnauthorizedError("Incorrect email or password");
    }
    respondWithJSON(res, 200, toUserResponse(user));
}