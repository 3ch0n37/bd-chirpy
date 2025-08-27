import * as process from "node:process";
import {MigrationConfig} from "drizzle-orm/migrator";

process.loadEnvFile();

function envOrThrow(key: string): string {
    if(key in process.env && process.env[key]) {
        return process.env[key];
    }
    throw new Error(`Missing environment variable: ${key}`);
}

function platformFromEnv(): 'dev' | 'prod' {
    const platform = envOrThrow("PLATFORM");
    if(platform === 'dev' || platform === 'prod') {
        return platform;
    }
    throw new Error(`Invalid platform: ${platform}`);
}

type APIConfig = {
    fileServerHits: number;
    polkaKey: string;
};

type DBConfig = {
    url: string;
    migrationConfig: MigrationConfig;
};

type JWTConfig = {
    secret: string;
    defaultDuration: number;
    refreshDuration: number;
};

type Config = {
    api: APIConfig;
    db: DBConfig;
    jwt: JWTConfig;
    platform: 'dev' | 'prod';
}

const migrationConfig: MigrationConfig = {
    migrationsFolder: envOrThrow("DB_MIGRATIONS_FOLDER"),
}

export const config: Config = {
    api: {
        fileServerHits: 0,
        polkaKey: envOrThrow("POLKA_KEY"),
    },
    db: {
        url: envOrThrow("DB_URL"),
        migrationConfig: migrationConfig,
    },
    platform: platformFromEnv(),
    jwt: {
        secret: envOrThrow("JWT_SECRET"),
        defaultDuration: parseInt(envOrThrow("JWT_EXP")), // default: 1 hour in seconds
        refreshDuration: parseInt(envOrThrow("REFRESH_EXP")) * 1000 // default: 60 days in milliseconds,
    },
}
