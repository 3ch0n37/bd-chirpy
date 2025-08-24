import {Request, Response} from "express";
import {UnauthorizedError, BadRequestError} from "../middleware/error.js";
import {createUser, getUserByEmail} from "../db/queries/users.js";
import type {NewUser, User, UserResponse} from "../db/schema.js";
import {isValidEmail} from "../validation.js";
import {hashPassword, makeJWT, verifyPassword} from "../auth.js";
import {respondWithJSON} from "./json.js";
import {config} from "../config.js";

type NewUserBody = {
    email: string;
    password: string;
}

const toUserResponse = (user: User, token?: string): UserResponse => {
    const {passwordHash, ...rest} = user;
    if(!token) {
        return rest;
    }
    return {...rest, token: token};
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

type LoginBody = {
    email: string;
    password: string;
    expiresInSeconds?: number;
}

export async function handlerLogin(req: Request, res: Response) {
    const credentials: LoginBody = req.body;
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
    const expiresInSeconds = credentials.expiresInSeconds ?? config.jwt.expiresInSeconds;
    const token = makeJWT(user.id, expiresInSeconds, config.jwt.secret);
    respondWithJSON(res, 200, toUserResponse(user, token));
}