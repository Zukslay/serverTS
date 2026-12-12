import { drizzle } from "drizzle-orm/postgres-js";
import  postgres  from "postgres";
import * as schema from "./schema.js";
import { config, checkConfig } from "../config.js";

checkConfig(config)
const conn = postgres(config.db.dbURL)
export const db = drizzle(conn, { schema });