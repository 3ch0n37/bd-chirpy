import {BadRequestError, UnauthorizedError} from "../middleware/error.js";
import {createUser, getUserById, updateUser, upgradeToRed} from "../db/queries/users.js";
import type {NewUser, User, UserResponse} from "../db/schema.js";
import {isValidEmail} from "../validation.js";
import {getApiKey, getBearerToken, hashPassword, validateJWT} from "../auth.js";
import {respondWithJSON} from "./json.js";
import {config} from "../config.js";

type NewUserBody = {
    email: string;
    password: string;
}

export async function handlerCreateUser(req: Request) {
    const newUser: NewUserBody = await req.json() as NewUserBody;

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
    const result: User | null = await createUser(userRecord);
    if(!result) {
        throw new Error("Failed to create user");
    }
    return respondWithJSON(201, {
        id: result.id,
        email: result.email,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
        isChirpyRed: result.isChirpyRed,
    } satisfies UserResponse);
}

export async function handlerUpdateUser(req: Request) {
    const token = getBearerToken(req);
    const userId = validateJWT(token, config.jwt.secret);
    if(!userId) {
        throw new UnauthorizedError("Invalid token");
    }
    const user: User | null = await getUserById(userId);
    if(!user) {
        throw new UnauthorizedError("Could not find user");
    }

    const newBody: NewUserBody = await req.json() as NewUserBody;
    const userRecord: NewUser = {
        email: newBody.email,
        passwordHash: await hashPassword(newBody.password),
    }
    const result = await updateUser(userId, userRecord);
    if(!result) {
        throw new UnauthorizedError("Could not update user");
    }
    return respondWithJSON(200, {
        id: result.id,
        email: result.email,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
        isChirpyRed: result.isChirpyRed,
    } satisfies UserResponse)
}

export async function handlerPolkaWebhook(req: Request) {
    const token = getApiKey(req);
    if(token !== config.api.polkaKey) {
        return new Response(null, {
            status: 401,
        });
    }
    type request = {
        event: string;
        data: {
            userId: string;
        }
    }
    const body: request = await req.json() as request;
    if(!body.event || body.event !== 'user.upgraded') {
        return new Response(null, {
            status: 204,
        });
    }
    const user: User | null = await getUserById(body.data.userId);
    if(!user) {
        return new Response(null, {
            status: 404,
        })
    }
    await upgradeToRed(user.id);
    return new Response(null, {
        status: 204,
    })
}
