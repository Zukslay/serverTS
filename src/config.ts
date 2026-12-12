import type { MigrationConfig } from "drizzle-orm/migrator";

type DBConfig = {
  dbURL: string;
  migrationConfig: MigrationConfig
}

type APIConfig = {
  fileserverHits: number; 
  port: number;
  platform: string;
};

type Config = {
  db: DBConfig;
  api: APIConfig;
  secret: string;
  polkaKey: string;
}

const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};

export const config = {
  db: {
    dbURL: process.env["DB_URL"] ,
    migrationConfig: migrationConfig
  },
  api: {
    fileserverHits: 0,
    port: Number(process.env["PORT"]),
    platform: process.env["PLATFORM"]
  },
  secret: process.env["SECRET"],
  polkaKey: process.env["POLKA_KEY"]
};

export function checkConfig(obj: unknown): asserts obj is Config {
  assertObject(obj, "config");
  if (!("db" in obj)){
     throw new TypeError("config.db is required");
    }
  if (!("api" in obj)){
     throw new TypeError("config.api is required");
    }
  if (!("secret" in obj)){
     throw new TypeError("config.secret is required");
    }
  if (!("polkaKey" in obj)){
     throw new TypeError("config.polkaKey is required")
  }
  if (typeof obj.secret !== "string"){
     throw new TypeError("config.secret must be a string");
    }
  if (typeof obj.polkaKey !== "string"){
     throw new TypeError("config.polkaKey must be a string");
    }

  assertDb(obj.db);
  assertApi(obj.api);

}

function assertApi(v: unknown): asserts v is APIConfig {
  assertObject(v, "api");
  if (typeof v.fileserverHits !== "number")
    throw new TypeError("api.fileserverHits must be a number");
  if (typeof v.port !== "number" || !Number.isInteger(v.port) || v.port <= 0)
    throw new TypeError("api.port must be a positive integer");
  if (typeof v.platform !== "string"){
    throw new TypeError("v.platform must be a string")
  }
}

function assertDb(v: unknown): asserts v is DBConfig {
  assertObject(v, "db");
  if (typeof v.dbURL !== "string")
    throw new TypeError("db.dbURL must be a string");
  assertMigrationConfig(v.migrationConfig)
}

function assertMigrationConfig(v: unknown): asserts v is MigrationConfig {
  assertObject(v, "migrationConfiguration")
  const o = v as Record<string, unknown>;

  if (typeof o.migrationsFolder !== "string")
    throw new TypeError("db.migrationConfig.migrationFolder must be a string");
  

}

function assertObject(v: unknown, name: string): asserts v is Record<string, unknown> {
  if (typeof v !== "object" || v === null || Array.isArray(v)) {
    throw new TypeError(`${name} must be an object`);
  }
}
 
