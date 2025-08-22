import * as process from "node:process";
import {MigrationConfig} from "drizzle-orm/migrator";

process.loadEnvFile();

function envOrThrow(key: string): string {
    if(key in process.env && process.env[key]) {
        return process.env[key];
    }
    throw new Error(`Missing environment variable: ${key}`);
}

type APIConfig = {
    fileServerHits: number;
};

type DBConfig = {
    url: string;
    migrationConfig: MigrationConfig;
};

type Config = {
    api: APIConfig;
    db: DBConfig;
}

const migrationConfig: MigrationConfig = {
    migrationsFolder: envOrThrow("DB_MIGRATIONS_FOLDER"),
}

export const config: Config = {
    api: {
        fileServerHits: 0
    },
    db: {
        url: envOrThrow("DB_URL"),
        migrationConfig: migrationConfig,
    }
}
