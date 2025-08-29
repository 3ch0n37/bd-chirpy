import type {UserResponse} from "../db/schema.js";
import {UnauthorizedError} from "../middleware/error.js";
import {isValidEmail} from "../validation.js";
import {getUserByEmail} from "../db/queries/users.js";
import {getBearerToken, makeJWT, makeRefreshToken, verifyPassword} from "../auth.js";
import {config} from "../config.js";
import {revokeRefreshToken, saveRefreshToken, userForRefreshToken} from "../db/queries/refresh.js";
import {respondWithJSON} from "./json.js";

type LoginBody = {
    email: string;
    password: string;
}

type LoginResponse = UserResponse & {
    token: string;
    refreshToken: string;
}

export async function handlerLogin(req: Request) {
    const credentials: LoginBody = await req.json() as LoginBody;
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
    if (!user) {
        throw new UnauthorizedError("Incorrect email or password");
    }
    if (!(await verifyPassword(credentials.password, user.passwordHash))) {
        throw new UnauthorizedError("Incorrect email or password");
    }
    const expiresInSeconds = config.jwt.defaultDuration;
    const token = makeJWT(user.id, expiresInSeconds, config.jwt.secret);
    const refreshToken = makeRefreshToken();
    const saved = await saveRefreshToken(user.id, refreshToken);

    if(!saved) {
        throw new UnauthorizedError("Failed to save refresh token");
    }

    return respondWithJSON(200, {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        token: token,
        refreshToken: refreshToken,
        isChirpyRed: user.isChirpyRed,
    } satisfies LoginResponse);
}

export async function handlerRefresh(req: Request) {
    const token = getBearerToken(req);

    const result = await userForRefreshToken(token);
    if(!result) {
        throw new UnauthorizedError("Invalid refresh token");
    }
    const user = result.user;
    const accessToken = makeJWT(user.id, config.jwt.defaultDuration, config.jwt.secret);
    type response = {
        token: string;
    }
    return respondWithJSON(200, {
        token: accessToken,
    } satisfies response);
}

export async function handlerRevoke(req: Request) {
    const token = getBearerToken(req);
    await revokeRefreshToken(token)
    return new Response(null, {
        status: 204,
    });
}
