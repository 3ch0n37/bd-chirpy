import * as process from "node:process";

process.loadEnvFile();

function envOrThrow(key: string): string {
    if(key in process.env && process.env[key]) {
        return process.env[key];
    }
    throw new Error(`Missing environment variable: ${key}`);
}

type APIConfig = {
    fileServerHits: number;
    dbUrl: string;
};

export const config: APIConfig = {
    fileServerHits: 0,
    dbUrl: envOrThrow("DB_URL"),
}
